import { createAuthClient } from "better-auth/react";
import { convexClient } from "@convex-dev/better-auth/client/plugins";
import type { AuthClient } from "@convex-dev/better-auth/react";

export const authClient = createAuthClient({
  // This plugin supplies the token used by ConvexBetterAuthProvider.
  plugins: [convexClient()],
});

// The provider's generic type is narrower than the inferred client type.
export const asAuthClient = authClient as unknown as AuthClient;
