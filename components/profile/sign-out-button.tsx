"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

interface SignOutButtonProps {
  redirectTo: string;
  className?: string;
}

// Clear the session before redirecting so another Google account can sign in.
export const SignOutButton = ({ redirectTo, className }: SignOutButtonProps) => {
  const router = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push(redirectTo);
    router.refresh();
  };

  return (
    <Button
      onClick={handleSignOut}
      className={`mt-2 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground ${className ?? ""}`}
    >
      Sign out
    </Button>
  );
};
