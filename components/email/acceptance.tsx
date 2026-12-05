import Template from "./template";
import { Button, Section, Text } from "@react-email/components";
import type { EmailTenant } from "./types";

interface AcceptanceProps {
  name: string;
  position: string;
  preview: string;
  tenant: EmailTenant;
}

const Acceptance = ({ name, position, preview, tenant }: AcceptanceProps) => {
  return (
    <Template name={name} preview={preview} tenant={tenant}>
      <Text>
        🎉 Congratulations 🎉 You have been accepted into {tenant.name} as a{" "}
        <strong>{position ?? "Insert Position"}</strong>
      </Text>
      <Text>
        We will be using Discord as our primary communication platform regarding announcements,
        events, workshops, activities, and more!
      </Text>
      <Section className="text-center">
        <Button
          href={tenant.discord}
          className="rounded bg-discord px-5 py-3 text-center text-xs font-semibold text-white no-underline"
        >
          Join Discord
        </Button>
      </Section>
      <Text>We look forward to seeing you there!</Text>
    </Template>
  );
};

Acceptance.PreviewProps = {
  name: "Jane Doe",
  position: "participant",
  preview: "You have been accepted!",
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
} satisfies AcceptanceProps;

export default Acceptance;
