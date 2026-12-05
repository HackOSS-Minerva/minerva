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
    name: "Cutie Hack",
    domain: "https://www.cutiehack.com",
    email: "cutiehack@gmail.com",
    instagram: "https://www.instagram.com/cutiehack_ucr",
    linkedin: "https://www.linkedin.com/company/cutiehack-ucr",
    discord: "https://discord.gg/33JTAhGHuu",
  },
} satisfies RejectionProps;

export default Rejection;
