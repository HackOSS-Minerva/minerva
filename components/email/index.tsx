import Acceptance from "./acceptance";
import { AppError } from "@/lib/app-error";
import Confirmation from "./confirmation";
import Rejection from "./rejection";
import type { EmailRole, EmailType } from "@/types/email";
import type { EmailTenant } from "./types";

interface EmailProps {
  type: EmailType;
  role: EmailRole;
  name: string;
  tenant: EmailTenant & { discord: string };
}

const copy: Record<EmailType, { preview: string; subject: string }> = {
  CONFIRMATION: {
    preview: "Thank you for applying.",
    subject: "Thank you for applying",
  },
  ACCEPTANCE: {
    preview: "You have been accepted!",
    subject: "You have been accepted!",
  },
  REJECTION: {
    preview: "Application update",
    subject: "Application update",
  },
};

const Email = ({ type, role, name, tenant }: EmailProps) => {
  const position = role === "superadmin" ? "super admin" : role;

  switch (type) {
    case "CONFIRMATION":
      return <Confirmation name={name} preview={copy.CONFIRMATION.preview} tenant={tenant} />;
    case "ACCEPTANCE":
      return (
        <Acceptance
          name={name}
          position={position}
          preview={copy.ACCEPTANCE.preview}
          tenant={tenant}
        />
      );
    case "REJECTION":
      return (
        <Rejection
          name={name}
          position={position}
          preview={copy.REJECTION.preview}
          tenant={tenant}
        />
      );
    default: {
      const unsupportedType: never = type;
      throw new AppError("VALIDATION_FAILED", {
        details: `Unsupported email type: ${unsupportedType}`,
      });
    }
  }
};

Email.PreviewProps = {
  type: "ACCEPTANCE",
  role: "participant",
  name: "Jane Doe",
  tenant: {
    name: "RoseHack",
    domain: "https://rosehackucr.com",
    discord: "https://discord.gg/zD73VRb2W",
    email: "ucr.rosehack@gmail.com",
    instagram: "https://www.instagram.com/rosehackucr",
    linkedin: "https://www.linkedin.com/company/rosehack/",
    images: {
      logo: "https://firebasestorage.googleapis.com/v0/b/minerva-615e2.firebasestorage.app/o/rosehack%2Frosehack-logo.png?alt=media&token=493fe3f0-762d-4c6d-a92a-f04edc422338",
      header:
        "https://firebasestorage.googleapis.com/v0/b/minerva-615e2.firebasestorage.app/o/rosehack%2Frosehack-header.png?alt=media&token=c99a7ebd-0011-4b12-895f-e86b74da3d52",
    },
  },
} satisfies EmailProps;

export const getEmailSubject = (type: EmailType) => copy[type].subject;

export default Email;
