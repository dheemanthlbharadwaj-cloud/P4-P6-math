import React from "react";
import { Pressable, Text, View } from "react-native";
import type { Grade } from "@p6/shared";
import { colors, fonts } from "../theme/colors";

/** P3 | P4 | P5 | P6 as big buttons. Only picks: what a pick does is up to the screen (sign-up, Profile). */
export function GradeButtons({ grades, value, onPick }: { grades: readonly Grade[]; value: Grade | null; onPick: (g: Grade) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Grade" style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {grades.map((g) => {
        const on = g === value;
        return (
          <Pressable key={g} onPress={() => onPick(g)} accessibilityRole="radio" accessibilityState={{ selected: on, checked: on }} accessibilityLabel={`Primary ${g.slice(1)}`} testID={`grade-${g}`}
            style={({ pressed }) => ({
              minWidth: 64, flexGrow: 1, minHeight: 56, paddingHorizontal: 14, alignItems: "center", justifyContent: "center",
              borderRadius: 14, borderWidth: 3, borderColor: colors.border, backgroundColor: on ? colors.primary : colors.card, transform: [{ scale: pressed ? 0.96 : 1 }],
            })}>
            <Text style={{ fontSize: 22, fontFamily: fonts.display, color: on ? "#fff" : colors.ink }}>{g}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
