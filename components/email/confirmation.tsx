import Template from "./template";
import { Text } from "@react-email/components";
import type { EmailTenant } from "./types";

interface ConfirmationProps {
  name: string;
  position: string;
  preview: string;
  tenant: EmailTenant;
}

const Confirmation = ({ name, position, preview, tenant }: ConfirmationProps) => {
  return (
    <Template name={name} preview={preview} tenant={tenant}>
      <Text>
        Thank you for applying as a <strong>{position ?? "Insert Position"}</strong>!
      </Text>
      <Text>
        We appreciate your support towards {tenant.name}. Please keep an eye out for future{" "}
        {tenant.name} emails regarding updates and announcements.
      </Text>
    </Template>
  );
};

Confirmation.PreviewProps = {
  name: "Jane Doe",
  position: "participant",
  preview: "Thank you for applying.",
  tenant: {
    name: "Cutie Hack",
    domain: "https://www.cutiehack.com",
    email: "cutiehack@gmail.com",
    instagram: "https://www.instagram.com/cutiehack_ucr",
    linkedin: "https://www.linkedin.com/company/cutiehack-ucr",
    discord: "https://discord.gg/33JTAhGHuu",
    logo: {
      src: "https://firebasestorage.googleapis.com/v0/b/minerva-615e2.firebasestorage.app/o/cutiehack%2Flogo.png?alt=media&token=01d530f1-afe5-4c98-9c4f-0bd5e196b8bf",
      width: 100,
      height: 100,
    },
  },
} satisfies ConfirmationProps;

export default Confirmation;
