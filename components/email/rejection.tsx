import Template from "./template";
import { Text } from "@react-email/components";
import type { EmailTenant } from "./types";

interface RejectionProps {
  name: string;
  position: string;
  preview: string;
  tenant: EmailTenant;
}

const Rejection = ({ name, position, preview, tenant }: RejectionProps) => {
  return (
    <Template name={name} preview={preview} tenant={tenant}>
      <Text className="mx-auto mt-0 mb-6 text-left text-base leading-7 text-zinc-600">
        Thank you for applying to {tenant.name} as a {position ?? "Insert Position"}. Unfortunately,
        due to particular circumstances we are unable to provide you a spot at {tenant.name}.
      </Text>
      <Text className="mx-auto mt-0 mb-0 text-left text-base leading-7 text-zinc-600">
        However, we loved getting to know you and hope that you apply next year. If you have any
        questions, please reach out at {tenant.email}
      </Text>
    </Template>
  );
};

Rejection.PreviewProps = {
  name: "Jane Doe",
  position: "participant",
  preview: "Application update",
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
} satisfies RejectionProps;

export default Rejection;
