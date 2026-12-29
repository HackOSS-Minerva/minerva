import Template from "./template";
import { Text } from "@react-email/components";
import type { EmailTenant } from "./types";

interface ConfirmationProps {
  name: string;
  preview: string;
  tenant: EmailTenant;
}

const Confirmation = ({ name, preview, tenant }: ConfirmationProps) => {
  return (
    <Template name={name} preview={preview} tenant={tenant}>
      <Text className="text-left text-base text-zinc-600">
        Thank you for applying, {name}! We appreciate your support towards {tenant.name}. Please
        keep an eye out for future {tenant.name} emails regarding updates and announcements.
      </Text>
    </Template>
  );
};

Confirmation.PreviewProps = {
  name: "Jane Doe",
  preview: "Thank you for applying.",
  tenant: {
    name: "RoseHack",
    domain: "https://rosehackucr.com",
    email: "ucr.rosehack@gmail.com",
    instagram: "https://www.instagram.com/rosehackucr",
    linkedin: "https://www.linkedin.com/company/rosehack/",
    discord: "https://discord.gg/zD73VRb2W",
    images: {
      logo: "https://firebasestorage.googleapis.com/v0/b/minerva-615e2.firebasestorage.app/o/rosehack%2Frosehack-logo.png?alt=media&token=493fe3f0-762d-4c6d-a92a-f04edc422338",
      header:
        "https://firebasestorage.googleapis.com/v0/b/minerva-615e2.firebasestorage.app/o/rosehack%2Frosehack-header.png?alt=media&token=c99a7ebd-0011-4b12-895f-e86b74da3d52",
    },
  },
} satisfies ConfirmationProps;

export default Confirmation;
