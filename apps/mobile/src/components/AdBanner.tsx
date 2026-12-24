// One small banner at the bottom of non-game screens (client decision, Dec 2026: only the Leaderboard; never the map, questions,
// mini games or practice). Child-directed and non-personalised. Subscribers never see it; no ad loaded = no empty box.
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { adUnit, initAds } from "../services/ads";
import { usePlayer } from "../store/player";
import { colors } from "../theme/colors";

export function AdBanner() {
  const subscribed = usePlayer((s) => s.subscribed);
  const unit = subscribed ? null : adUnit("banner");
  const [ready, setReady] = useState(false); // child-directed settings applied
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!unit) return;
    let on = true;
    void initAds().then(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, [unit]);
  if (!unit || !ready) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { BannerAd, BannerAdSize } = require("react-native-google-mobile-ads") as typeof import("react-native-google-mobile-ads");
  return (
    <View style={{ alignItems: "center", backgroundColor: colors.bg, ...(loaded ? null : { height: 0, overflow: "hidden" as const }) }}>
      <BannerAd unitId={unit} size={BannerAdSize.BANNER} requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdLoaded={() => setLoaded(true)} onAdFailedToLoad={() => setLoaded(false)} />
    </View>
  );
}
