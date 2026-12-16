import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, Text, View, type NativeScrollEvent, type NativeSyntheticEvent, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import type { LevelNo } from "@p6/shared";
import { Body, Button, CenterModal, H2, Screen } from "../../src/components/ui";
import { GradeToggle } from "../../src/components/GradeToggle";
import { TopBar } from "../../src/components/TopBar";
import { TopicMapPage } from "../../src/components/TopicMapPage";
import { TopicPicker } from "../../src/components/TopicPicker";
import { KeyModal } from "../../src/components/KeyModal";
import { ResourceModal } from "../../src/components/ResourceModal";
import { getLevelQuestions, getSubtopic, getTopics } from "../../src/content";
import { useProfile } from "../../src/store/profile";
import { useReferral } from "../../src/store/referral";
import { REFERRAL_WELCOME_STARS } from "@p6/shared";
import { useProgress } from "../../src/store/progress";
import { useFriends } from "../../src/store/friends";
import { usePlayer, computeMeters } from "../../src/store/player";
import { isTopicUnlocked } from "../../src/logic/unlock";
import { colors, fonts } from "../../src/theme/colors";
import { useOpenAll } from "../../src/dev/devTools";
import { useLayout } from "../../src/theme/layout";

/** Narrowest map page on big screens (the maps are drawn for phone widths). */
const MAP_MIN_WIDTH = 380;
const DIVIDER = 3;

/** One map screen per grade: switching grade remounts it, so the page index, key popup and scroll start fresh. */
export default function MapTab() {
  const grade = useProfile((s) => s.grade);
  return <MapScreen key={grade} />;
}

function MapScreen() {
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const { wide } = useLayout();
  // The list's own width (the window minus the side navigation on big screens), measured.
  const [listWidth, setListWidth] = useState(0);
  const areaWidth = listWidth || windowWidth;
  // Big screens show several maps side by side, each at a phone-like width, so no map is blown up.
  const perView = wide ? Math.max(1, Math.min(4, Math.floor(areaWidth / MAP_MIN_WIDTH))) : 1;
  const width = areaWidth / perView;
  const grade = useProfile((s) => s.grade);
  const openAll = useOpenAll();
  const topics = useMemo(() => getTopics(grade), [grade]);
  const progress = useProgress((s) => s.grades[grade]);
  const friends = useFriends((s) => s.friends);
  const friendSpots = useFriends((s) => s.spots);
  const referralNotice = useReferral((s) => s.notice);
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);
  // Pages must be exactly as tall as the list viewport; a horizontal list does not stretch its items, and an
  // unstretched page grows to its map image so the map can no longer scroll and the bottom is hidden.
  const [pageHeight, setPageHeight] = useState(0);
  const [picking, setPicking] = useState(false);
  const [keyTopic, setKeyTopic] = useState<string | null>(null);
  const [gate, setGate] = useState<null | "hearts">(null);
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2500);
    return () => clearTimeout(t);
  }, [notice]);

  // Open on the first unlocked topic.
  const initial = useRef(false);
  useEffect(() => {
    if (initial.current || !progress) return;
    initial.current = true;
    const i = topics.findIndex((t) => isTopicUnlocked(progress, t.id));
    if (i > 0) { setIndex(i); setTimeout(() => listRef.current?.scrollToIndex({ index: i, animated: false }), 0); }
  }, [progress, topics]);

  const lastStart = Math.max(0, topics.length - perView);
  const go = useCallback((i: number, animated = true) => {
    const clamped = Math.max(0, Math.min(lastStart, i));
    setIndex(clamped);
    listRef.current?.scrollToIndex({ index: clamped, animated });
  }, [lastStart]);

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  const topic = topics[index];
  const shown = topics.slice(index, index + perView);

  // A level button opens that level straight away (no level picker).
  const start = (subtopicId: string, level: LevelNo, locked: boolean) => {
    if (locked) { setNotice(`Finish every Level ${level - 1} on this map first.`); return; }
    const found = getSubtopic(grade, subtopicId);
    if (!found) return;
    if (getLevelQuestions(grade, found.subtopic.id, level).length === 0) { setNotice("This level has no questions yet."); return; }
    const p = usePlayer.getState();
    const m = computeMeters(p, Date.now());
    if (!m.subscribed && m.hearts <= 0) { setGate("hearts"); return; }
    router.push({ pathname: "/level/[grade]/[nodeId]/[level]", params: { grade, nodeId: found.subtopic.id, level: String(level) } });
  };

  return (
    <Screen>
      <TopBar right={<View style={{ marginLeft: "auto" }}><GradeToggle compact /></View>} />
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 4, backgroundColor: colors.bg, borderBottomWidth: 3, borderBottomColor: colors.border }}>
        <Pressable onPress={() => go(index - 1)} disabled={index === 0} accessibilityLabel="Previous topic" style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center", opacity: index === 0 ? 0.3 : 1 }}>
          <Text style={{ fontSize: 30, fontFamily: fonts.display, color: colors.ink }}>‹</Text>
        </Pressable>
        <View style={{ flex: 1, alignItems: "center" }}>
          {perView === 1 ? (
            <>
              <Text style={{ fontSize: 20, lineHeight: 24, fontFamily: fonts.display, color: colors.ink, textAlign: "center" }} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8} accessibilityRole="header">{topic?.name ?? ""}</Text>
              <Text style={{ fontSize: 12, color: colors.inkSoft, fontWeight: "700" }}>{index + 1} / {topics.length} · swipe for more topics</Text>
            </>
          ) : (
            // Several maps on screen: one title per map, aligned over it; the arrows step one topic at a time.
            <View style={{ flexDirection: "row", alignSelf: "stretch" }}>
              {shown.map((t, k) => (
                <View key={t.id} style={{ flex: 1, alignItems: "center", paddingHorizontal: 6 }}>
                  <Text style={{ fontSize: 20, lineHeight: 24, fontFamily: fonts.display, color: colors.ink, textAlign: "center" }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} accessibilityRole="header">{t.name}</Text>
                  <Text style={{ fontSize: 12, color: colors.inkSoft, fontWeight: "700" }}>{index + k + 1} / {topics.length}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
        <Pressable onPress={() => setPicking(true)} accessibilityRole="button" accessibilityLabel="Choose a topic" style={{ height: 40, paddingHorizontal: 10, marginRight: 4, borderRadius: 20, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 15, fontFamily: fonts.displayMedium, color: colors.ink }}>Topics</Text>
        </Pressable>
        <Pressable onPress={() => go(index + 1)} disabled={index >= lastStart} accessibilityLabel="Next topic" style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center", opacity: index >= lastStart ? 0.3 : 1 }}>
          <Text style={{ fontSize: 30, fontFamily: fonts.display, color: colors.ink }}>›</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        style={{ flex: 1 }}
        onLayout={(e) => { setPageHeight(e.nativeEvent.layout.height); setListWidth(e.nativeEvent.layout.width); }}
        data={topics}
        keyExtractor={(t) => t.id}
        horizontal
        pagingEnabled={perView === 1}
        snapToInterval={perView === 1 ? undefined : width}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={onEnd}
        windowSize={perView === 1 ? 3 : 2}
        initialNumToRender={perView}
        extraData={`${width}${openAll}`}
        renderItem={({ item }) => (
          // Side by side, a line between the maps keeps neighbouring topics apart.
          <View style={{ width, borderRightWidth: perView > 1 ? DIVIDER : 0, borderColor: colors.border }}>
            <TopicMapPage
              topic={item}
              width={width - (perView > 1 ? DIVIDER : 0)}
              height={pageHeight}
              grade={grade}
              unlocked={isTopicUnlocked(progress, item.id, openAll)}
              progress={progress}
              openAll={openAll}
              friends={friends}
              friendSpots={friendSpots}
              onNodePress={start}
              onLockPress={() => setKeyTopic(item.id)}
            />
          </View>
        )}
      />

      <TopicPicker
        visible={picking}
        onClose={() => setPicking(false)}
        // A long animated scroll leaves the pages it passes unrendered (blank map on the web), so only neighbours animate.
        onPick={(i) => { setPicking(false); go(i, Math.abs(i - index) <= 1); }}
        topics={topics}
        grade={grade}
        progress={progress}
        openAll={openAll}
        index={index}
        perView={perView}
      />
      <KeyModal grade={grade} topic={topics.find((t) => t.id === keyTopic) ?? null} visible={!!keyTopic} onClose={() => setKeyTopic(null)} />
      <ResourceModal visible={gate === "hearts"} onRewarded={() => setGate(null)} onGiveUp={() => setGate(null)} giveUpLabel="Not now" />
      <CenterModal visible={!!referralNotice} onClose={() => useReferral.getState().set({ notice: null })}>
        <H2 style={{ textAlign: "center" }}>{referralNotice?.kind === "welcome" ? "Welcome!" : "Friend code"}</H2>
        <Body style={{ textAlign: "center", marginVertical: 10 }}>
          {referralNotice?.kind === "welcome"
            ? `Welcome! You and your friend both got stars: +${referralNotice.stars || REFERRAL_WELCOME_STARS} for you.`
            : "That friend code didn't work. You can enter it later in Profile."}
        </Body>
        <Button title="OK" variant="gold" onPress={() => useReferral.getState().set({ notice: null })} />
      </CenterModal>
      {notice ? (
        <Pressable onPress={() => setNotice(null)} style={{ position: "absolute", bottom: 16, alignSelf: "center", backgroundColor: colors.ink, padding: 12, borderRadius: 12 }}>
          <Text style={{ color: "#fff", fontWeight: "800" }}>{notice}</Text>
        </Pressable>
      ) : null}
    </Screen>
  );
}
