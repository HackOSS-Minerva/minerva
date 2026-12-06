export interface FeatureFlagDefinition {
  description: string;
  value: boolean;
  production?: boolean;
}

export type FeatureFlagRegistry = Record<string, FeatureFlagDefinition>;

export const IS_PRODUCTION = process.env.NODE_ENV === "production";

export const FEATURE_FLAGS = {
  analytics: {
    description:
      "Event analytics dashboards (admin, judge) and the analytics API backed by PostHog.",
    value: true,
  },
  assignments: {
    description:
      "Judge assignment viewing in the judge portal and assignment management in the admin portal.",
    value: true,
  },
} satisfies FeatureFlagRegistry;

export type FeatureFlagKey = keyof typeof FEATURE_FLAGS;

const REGISTRY: FeatureFlagRegistry = FEATURE_FLAGS;

export const getFeatureFlag = (flag: FeatureFlagKey): boolean => {
  if (process.env.NODE_ENV !== "production") return true;
  const { value, production } = REGISTRY[flag] as FeatureFlagDefinition;
  return IS_PRODUCTION ? (production ?? value) : value;
};
