import React from "react";
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { Button, H1, Screen } from "./ui";
import { catHead } from "../theme/cats";
import { colors, space } from "../theme/colors";
import { useLayout } from "../theme/layout";
import { signupSteps, type SignupStep } from "../logic/grades";
import { useProfile } from "../store/profile";
import { HeroSplit, formColumn } from "./HeroSplit";

/** Progress as a row of cat heads: done and current are solid, the current one is bigger, the rest are faint. */
function CatHeads({ step, total }: { step: number; total: number }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "flex-end", gap: 10 }} accessibilityRole="progressbar"
      accessibilityLabel={`Step ${step} of ${total}`} accessibilityValue={{ min: 1, max: total, now: step }}>
      {Array.from({ length: total }, (_, i) => {
        const n = i + 1;
        const size = n === step ? 40 : 28;
        return <Image key={n} source={catHead} style={{ width: size, height: size, opacity: n <= step ? 1 : 0.18 }} resizeMode="contain" />;
      })}
    </View>
  );
}

export function OnboardingFrame({
  step: stepName, title, subtitle, children, onNext, nextLabel = "Next", nextDisabled, onBack, cat,
}: {
  step: SignupStep; title: string; subtitle?: string; children: React.ReactNode; cat?: number;
  onNext: () => void; nextLabel?: string; nextDisabled?: boolean; onBack?: () => void;
}) {
  const { wide, splitScreen } = useLayout();
  const steps = signupSteps(useProfile((s) => s.grade));
  const step = steps.indexOf(stepName) + 1;
  const total = steps.length;
  if (splitScreen) {
    return (
      <Screen edges={["top", "bottom"]}>
        <HeroSplit
          hero={
            <View style={{ alignItems: "center", gap: space.l, maxWidth: 520 }}>
              <CatHeads step={step} total={total} />
              {cat ? <Image source={cat} style={{ width: 260, height: 240 }} resizeMode="contain" /> : null}
              {title ? <H1 style={{ fontSize: 36, lineHeight: 44, textAlign: "center" }}>{title}</H1> : null}
              {subtitle ? <Text style={{ fontSize: 19, color: colors.inkSoft, textAlign: "center" }}>{subtitle}</Text> : null}
            </View>
          }
        >
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <ScrollView contentContainerStyle={{ padding: space.xl, flexGrow: 1, justifyContent: "center" }} keyboardShouldPersistTaps="handled">
              <View style={formColumn}>{children}</View>
            </ScrollView>
            <View style={[formColumn, { flexDirection: "row", gap: 12, padding: space.xl }]}>
              {onBack ? <Button title="Back" variant="ghost" onPress={onBack} style={{ flex: 1 }} /> : null}
              <Button title={nextLabel} onPress={onNext} disabled={nextDisabled} style={{ flex: 2 }} />
            </View>
          </KeyboardAvoidingView>
        </HeroSplit>
      </Screen>
    );
  }
  return (
    <Screen edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={{ paddingHorizontal: space.l, paddingTop: wide ? space.xl : space.s }}>
          <CatHeads step={step} total={total} />
        </View>
        <ScrollView contentContainerStyle={[{ padding: space.l, flexGrow: 1 }, wide && formColumn]} keyboardShouldPersistTaps="handled">
          {cat ? <Image source={cat} style={{ width: 120, height: 110, alignSelf: "center", marginBottom: 6 }} resizeMode="contain" /> : null}
          {title ? <H1>{title}</H1> : null}
          {subtitle ? <Text style={{ fontSize: 17, color: colors.inkSoft, marginTop: 6, marginBottom: space.l }}>{subtitle}</Text> : <View style={{ height: space.l }} />}
          {children}
        </ScrollView>
        <View style={[{ flexDirection: "row", gap: 12, padding: space.l }, wide && formColumn]}>
          {onBack ? <Button title="Back" variant="ghost" onPress={onBack} style={{ flex: 1 }} /> : null}
          <Button title={nextLabel} onPress={onNext} disabled={nextDisabled} style={{ flex: 2 }} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
