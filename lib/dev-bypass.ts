// Local development bypasses auth; production always enforces it.
export const BYPASS_AUTH_IN_DEV = process.env.NODE_ENV !== "production";
