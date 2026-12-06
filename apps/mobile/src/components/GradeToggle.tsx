import React from "react";
import { Pressable, Text, View } from "react-native";
import { useProfile } from "../store/profile";
import { getAvailableGrades, switchGrade } from "../services/grade";
import { showGradeToggle } from "../logic/grades";
import { colors, fonts } from "../theme/colors";

/**
 * P3 | P4 | P5 | P6 switch. Offers only the grades that have a bundle and renders nothing when there is just one.
 * Switching sets profile.grade; the map, levels, practice and mini games then show that grade (services/grade.ts).
 */
export function GradeToggle({ compact = false }: { compact?: boolean }) {
  const grade = useProfile((s) => s.grade);
  const grades = getAvailableGrades();
  if (!showGradeToggle(grades)) return null;
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Grade" style={{ flexDirection: "row", gap: compact ? 4 : 8 }}>
      {grades.map((g) => {
        const on = g === grade;
        return (
          <Pressable
            key={g}
            onPress={() => switchGrade(g)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, checked: on }}
            accessibilityLabel={`Grade ${g.slice(1)}`}
            testID={`grade-${g}`}
            style={{
              minWidth: compact ? 44 : 64, minHeight: compact ? 44 : 52, paddingHorizontal: compact ? 8 : 14, alignItems: "center", justifyContent: "center",
              borderRadius: 14, borderWidth: compact ? 2 : 3, borderColor: colors.border, backgroundColor: on ? colors.primary : colors.card,
            }}
          >
            <Text style={{ fontSize: compact ? 16 : 20, fontFamily: fonts.display, color: on ? "#fff" : colors.ink }}>{g}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
