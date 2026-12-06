"use client";

import { getFeatureFlag, type FeatureFlagKey } from "@/lib/feature-flags";

export type { FeatureFlagKey } from "@/lib/feature-flags";

export interface UseFeatureFlagResult<K extends FeatureFlagKey> {
  flag: K;
  isEnabled: boolean;
}

export const useFeatureFlag = <K extends FeatureFlagKey>(flag: K): UseFeatureFlagResult<K> => {
  return { flag, isEnabled: getFeatureFlag(flag) };
};
