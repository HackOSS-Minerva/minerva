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
      <Text>
        Thank you for applying to {tenant.name} as a {position ?? "Insert Position"}. Unfortunately,
        due to particular circumstances we are unable to provide you a spot at {tenant.name}.
      </Text>
      <Text>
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
    heart: "",
    discord: "https://discord.gg/33JTAhGHuu",
    logo: "https://firebasestorage.googleapis.com/v0/b/minerva-615e2.firebasestorage.app/o/cutiehack%2Flogo.png?alt=media&token=01d530f1-afe5-4c98-9c4f-0bd5e196b8bf",
  },
} satisfies RejectionProps;

export default Rejection;
