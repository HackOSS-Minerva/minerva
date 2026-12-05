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
      return (
        <Confirmation
          name={name}
          position={position}
          preview={copy.CONFIRMATION.preview}
          tenant={tenant}
        />
      );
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
    name: "Cutie Hack",
    domain: "https://www.cutiehack.com",
    discord: "https://discord.gg/33JTAhGHuu",
    email: "cutiehack@gmail.com",
    instagram: "https://www.instagram.com/cutiehack_ucr",
    linkedin: "https://www.linkedin.com/company/cutiehack-ucr",
    logo: {
      src: "https://firebasestorage.googleapis.com/v0/b/minerva-615e2.firebasestorage.app/o/cutiehack%2Flogo.png?alt=media&token=01d530f1-afe5-4c98-9c4f-0bd5e196b8bf",
      width: 100,
      height: 100,
    },
  },
} satisfies EmailProps;

export const getEmailSubject = (type: EmailType) => copy[type].subject;

export default Email;
