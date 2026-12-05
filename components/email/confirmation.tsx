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
      <Text className="text-base text-zinc-600 text-left">
        Thank you for applying, {name}! We appreciate your support towards {tenant.name}. Please keep an eye out for future{" "}
        {tenant.name} emails regarding updates and announcements.
      </Text>
    </Template>
  );
};

Confirmation.PreviewProps = {
  name: "Jane Doe",
  preview: "Thank you for applying.",
  tenant: {
    name: "Cutie Hack",
    domain: "https://www.cutiehack.com",
    email: "cutiehack@gmail.com",
    instagram: "https://www.instagram.com/cutiehack_ucr",
    linkedin: "https://www.linkedin.com/company/cutiehack-ucr",
    discord: "https://discord.gg/33JTAhGHuu",
  },
} satisfies ConfirmationProps;

export default Confirmation;
