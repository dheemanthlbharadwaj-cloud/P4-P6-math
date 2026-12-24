import React, { useState } from "react";
import { useRouter } from "expo-router";
import type { Grade } from "@p6/shared";
import { OnboardingFrame } from "../../src/components/OnboardingFrame";
import { GradeButtons } from "../../src/components/GradeButtons";
import { getAvailableGrades } from "../../src/content";
import { useProfile } from "../../src/store/profile";
import { catPoses } from "../../src/theme/cats";

export default function GradeStep() {
  const router = useRouter();
  const [grade, setGrade] = useState<Grade | null>(null); // no default: the student has to choose
  return (
    <OnboardingFrame cat={catPoses.cute} step="grade" title="Which level are you in?" subtitle="Your maps and questions are made for this level." nextDisabled={!grade} onBack={() => router.back()}
      onNext={() => {
        const p = useProfile.getState();
        if (grade && grade !== p.grade) p.set({ grade, topicsLearnt: [] }); // the learnt topics belong to one grade
        router.push("/(onboarding)/school");
      }}>
      <GradeButtons grades={getAvailableGrades()} value={grade} onPick={setGrade} />
    </OnboardingFrame>
  );
}
