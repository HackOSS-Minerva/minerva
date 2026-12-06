// Display placeholders are never valid check-in QR identities.
export const PLACEHOLDER_DISPLAY_NAME = "Guest User";
export const PLACEHOLDER_DISPLAY_EMAIL = "guest@example.com";

export interface CheckinQrPayload {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
}

export interface CheckinQrIdentity {
  id?: string | null;
  name?: string | null;
  email?: string | null;
}

export type ParseCheckinQrResult =
  | { ok: true; payload: CheckinQrPayload }
  | { ok: false; reason: "invalid" };

export const splitName = (
  name: string,
): {
  firstname: string;
  lastname: string;
} => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return {
    firstname: parts[0] ?? "",
    lastname: parts.slice(1).join(" "),
  };
};

export const buildCheckinQrPayload = (input: CheckinQrIdentity): string | null => {
  const id = input.id?.trim();
  const email = input.email?.trim();
  if (!id || !email) return null;

  const { firstname, lastname } = splitName(input.name ?? "");
  const resolvedFirstname = firstname || email.split("@")[0];
  if (!resolvedFirstname) return null;

  return JSON.stringify({
    id,
    firstname: resolvedFirstname,
    lastname,
    email,
  } satisfies CheckinQrPayload);
};

export const parseCheckinQr = (raw: string): ParseCheckinQrResult => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, reason: "invalid" };
  }

  if (typeof parsed !== "object" || parsed === null) {
    return { ok: false, reason: "invalid" };
  }

  const { id, firstname, lastname, email } = parsed as Partial<CheckinQrPayload>;

  if (typeof id !== "string" || !id) {
    return { ok: false, reason: "invalid" };
  }
  if (typeof firstname !== "string" || !firstname) {
    return { ok: false, reason: "invalid" };
  }
  if (typeof email !== "string" || !email) {
    return { ok: false, reason: "invalid" };
  }

  return {
    ok: true,
    payload: {
      id,
      firstname,
      lastname: typeof lastname === "string" ? lastname : "",
      email,
    },
  };
};

export const newUploadId = (): string => {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
};
