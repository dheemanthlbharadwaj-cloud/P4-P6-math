// Leaderboard: the race track (you + friends, spaced by this month's stars), then the ranking for Friends / School /
// Global, then Quests (lifetime stars unlock special cat looks).
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Image, RefreshControl, ScrollView, Text, View } from "react-native";
import { useIsFocused, useRouter } from "expo-router";
import type { GetLeaderboardResponse, LeaderboardEntry, LeaderboardScope } from "@p6/shared";
import { useProfile } from "../../src/store/profile";
import { useCosmetics } from "../../src/store/cosmetics";
import { useFriends } from "../../src/store/friends";
import { useOfflineQueue } from "../../src/store/queue";
import { catPoses } from "../../src/theme/cats";
import { uiAssets } from "../../src/theme/assets";
import { Body, Button, Chip, H1, H2, Screen } from "../../src/components/ui";
import { CatAvatar } from "../../src/components/CatAvatar";
import { RaceTrack } from "../../src/components/RaceTrack";
import { QuestsCard } from "../../src/components/QuestsCard";
import { DailyQuestsCard } from "../../src/components/DailyQuestsCard";
import { AdBanner } from "../../src/components/AdBanner";
import { api } from "../../src/services/api";
import { colors, fonts, space } from "../../src/theme/colors";
import { useLayout } from "../../src/theme/layout";

const medalColor = { gold: colors.gold, silver: colors.silver, bronze: colors.bronze } as const;
const topColor = [colors.gold, colors.silver, colors.bronze];
const SCOPES: { id: LeaderboardScope; label: string }[] = [{ id: "friends", label: "Friends" }, { id: "school", label: "School" }, { id: "global", label: "Global" }];
const firstName = (n: string) => n.split(" ")[0];

function Medal({ medal }: { medal?: LeaderboardEntry["medal"] }) {
  if (!medal) return null;
  return (
    <View accessibilityLabel={`${medal} medal last month`} style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: medalColor[medal], borderWidth: 2, borderColor: colors.border, alignItems: "center", justifyContent: "center", marginLeft: 6 }}>
      <Text style={{ fontSize: 12, fontFamily: fonts.display, color: colors.ink }}>★</Text>
    </View>
  );
}

/** The leaderboard from the backend, or null when it cannot be loaded. */
async function loadBoard(scope: LeaderboardScope): Promise<GetLeaderboardResponse | null> {
  try {
    return await api.getLeaderboard({ scope });
  } catch {
    return null;
  }
}

export default function LeaderboardTab() {
  const router = useRouter();
  const { wide, split } = useLayout();
  const [scope, setScope] = useState<LeaderboardScope>("friends");
  const [data, setData] = useState<GetLeaderboardResponse | null>(null);
  const [track, setTrack] = useState<GetLeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Reload when the server has new stars (a queued level / mini-game result was accepted: the queue shrinks), or the
  // look, school or friends change. Only while the tab is on screen.
  const focused = useIsFocused();
  const pending = useOfflineQueue((s) => s.items.length);
  const school = useProfile((s) => s.school);
  const look = useCosmetics((s) => `${s.colorId}|${s.hatId}`);
  const friendCount = useFriends((s) => s.friends.length);

  const loadSeq = useRef(0);
  const load = useCallback(async () => {
    const seq = ++loadSeq.current; // a quick tab change: only the latest request may fill the table
    setLoading(true); setError(null);
    const [board, friends] = await Promise.all([loadBoard(scope), scope === "friends" ? null : loadBoard("friends")]);
    if (seq !== loadSeq.current) return;
    setData(board);
    setTrack(scope === "friends" ? board : friends);
    if (!board) setError("Can't load the leaderboard. Check your internet connection.");
    setLoading(false);
  }, [scope, school, look, friendCount, pending]); // eslint-disable-line react-hooks/exhaustive-deps
  // Debounced: right after sign-in, stars / look / school / friends arrive one by one and would each reload the board.
  useEffect(() => {
    if (!focused) return;
    const t = setTimeout(() => void load(), 400);
    return () => clearTimeout(t);
  }, [load, focused]);

  const entries = [...(data?.entries ?? [])].sort((a, b) => a.rank - b.rank);
  const friends = new Set(data?.friendUids ?? []);
  const self = data?.selfUid ?? "";
  const racers = (track?.entries ?? []).map((e) => ({ uid: e.uid, name: firstName(e.displayName), stars: e.stars, cat: e.cat, self: e.uid === track?.selfUid }));

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: wide ? space.xl : space.l, gap: space.m }} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
        <H1 style={{ textAlign: "center" }}>Catapult Mathletes</H1>
        {racers.length ? (
          <View style={{ gap: 6 }}>
            <RaceTrack racers={racers} />
            <Text style={{ color: colors.inkSoft, fontSize: 12, textAlign: "center" }}>
              {racers.length > 1 ? "You and your friends, spaced by stars this month. Most stars on the right. Swipe to see everyone." : "Add friends in Profile to race them here."}
            </Text>
          </View>
        ) : null}

        {/* Wide screens: the ranking on the left, quests beside it. */}
        <View style={split ? { flexDirection: "row", alignItems: "flex-start", gap: space.xl } : { gap: space.m }}>
        <View style={{ gap: space.m, ...(split ? { flex: 3, minWidth: 0 } : null) }}>
        <View style={{ flexDirection: "row" }} accessibilityRole="tablist">
          {SCOPES.map((s) => <Chip key={s.id} label={s.label} selected={scope === s.id} onPress={() => setScope(s.id)} />)}
        </View>

        {loading && !data ? <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} /> : null}
        {error ? (
          <View style={{ alignItems: "center", gap: 8, marginVertical: 12 }}>
            <Image source={catPoses.scared} style={{ width: 120, height: 110 }} resizeMode="contain" />
            <Body style={{ color: colors.bad, fontWeight: "800", textAlign: "center" }}>{error}</Body>
          </View>
        ) : null}

        {scope === "school" && !school.trim() ? (
          <View style={{ gap: 8, alignItems: "center" }}>
            <Body style={{ color: colors.inkSoft, textAlign: "center" }}>Add your school in Profile to see everyone from your school.</Body>
            <Button title="Go to Profile" small variant="ghost" onPress={() => router.push("/(tabs)/profile")} />
          </View>
        ) : data && entries.length <= 1 && scope === "friends" ? (
          <Body style={{ color: colors.inkSoft }}>Add friends from the Profile tab to race them!</Body>
        ) : null}

        {entries.length && !(scope === "school" && !school.trim()) ? (
          <View style={{ borderWidth: 3, borderColor: colors.border, borderRadius: 16, overflow: "hidden", backgroundColor: colors.card }}>
            <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: 10, paddingHorizontal: 10, backgroundColor: colors.ink }}>
              <Text style={{ width: 40, color: "#fff", fontFamily: fonts.display, textAlign: "center" }}>#</Text>
              <Text style={{ flex: 1, color: "#fff", fontFamily: fonts.display, marginLeft: 46 }}>{scope === "school" ? school : scope === "friends" ? "Friends" : "Everyone"}</Text>
              <Text style={{ width: 64, color: "#fff", fontFamily: fonts.display, textAlign: "right" }}>Stars</Text>
            </View>
            {entries.map((e, idx) => {
              const isSelf = e.uid === self;
              const isFriend = friends.has(e.uid);
              return (
                <View key={e.uid} accessible accessibilityLabel={`Rank ${e.rank}, ${e.displayName}, ${e.stars} stars${isSelf ? ", you" : isFriend ? ", friend" : ""}`}
                  style={{ flexDirection: "row", alignItems: "center", minHeight: 58, paddingHorizontal: 10, borderTopWidth: idx ? 1 : 0, borderTopColor: "#e3e6f0", borderLeftWidth: 6, borderLeftColor: isSelf ? colors.primary : "transparent", backgroundColor: isSelf ? colors.highlight : isFriend && scope !== "friends" ? colors.friend : colors.card }}>
                  <View style={{ width: 40, alignItems: "center" }}>
                    <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: e.rank <= 3 ? topColor[e.rank - 1] : "#eef0f5", borderWidth: 2, borderColor: e.rank <= 3 ? colors.border : "#d5d9e6" }}>
                      <Text style={{ fontFamily: fonts.display, fontSize: 15, color: colors.ink }}>{e.rank}</Text>
                    </View>
                  </View>
                  <View style={{ width: 40, alignItems: "center", marginLeft: 6 }}><CatAvatar source={catPoses.cute} colorId={e.cat.colorId} hatId={e.cat.hatId} size={34} /></View>
                  <View style={{ flex: 1, marginLeft: 6 }}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <Text style={{ fontWeight: isSelf || e.rank <= 3 ? "900" : "700", fontSize: 16, color: colors.ink, flexShrink: 1 }} numberOfLines={1}>{e.displayName}</Text>
                      {isSelf ? <View style={{ marginLeft: 6, backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 }}><Text style={{ color: "#fff", fontSize: 11, fontFamily: fonts.display }}>(you)</Text></View> : null}
                      <Medal medal={e.medal} />
                    </View>
                    {scope === "global" && e.school ? <Text style={{ fontSize: 12, color: colors.inkSoft }} numberOfLines={1}>{e.school}</Text> : null}
                  </View>
                  <View style={{ width: 64, flexDirection: "row", alignItems: "center", justifyContent: "flex-end" }}>
                    <Text style={{ fontFamily: fonts.display, fontSize: 16, color: colors.ink }}>{e.stars}</Text>
                    <Image source={uiAssets.icons.star} style={{ width: 18, height: 18, marginLeft: 3 }} />
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}
        <Text style={{ color: colors.inkSoft, fontSize: 12 }}>
          Ranking = stars earned this month. The leaderboard updates once a day, at 11:55 pm Singapore time. A new month starts on the 1st. Medals show last month's top 3.
        </Text>
        </View>

        <View style={{ gap: space.m, ...(split ? { flex: 2, minWidth: 0 } : null) }}>
        <DailyQuestsCard focused={focused} pending={pending} />
        <QuestsCard />
        <View style={{ gap: 4 }}>
          <H2>How to earn stars</H2>
          <Body style={{ color: colors.inkSoft }}>• Map levels: 1 star for every question you get right on your first try.</Body>
          <Body style={{ color: colors.inkSoft }}>• Playing a level again after earning its stars: 1 star when you finish it.</Body>
          <Body style={{ color: colors.inkSoft }}>• Mini games: 1 star for every new question you get right (none for questions you tried before).</Body>
        </View>
        </View>
        </View>
      </ScrollView>
      {focused ? <AdBanner /> : null}
    </Screen>
  );
}
