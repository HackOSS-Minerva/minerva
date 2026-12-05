import Template from "./template";
import { Button, Heading, Section, Text } from "@react-email/components";
import type { EmailTenant } from "./types";

interface AcceptanceProps {
  name: string;
  position: string;
  preview: string;
  tenant: EmailTenant;
}

const Acceptance = ({ name, preview, tenant }: AcceptanceProps) => {
  return (
    <Template name={name} preview={preview} tenant={tenant}>
      <Heading className="m-0 text-left text-xl font-semibold text-zinc-900">
        Congratulations, {name}!
      </Heading>
      <Text className="mx-auto mt-4 mb-8 text-left text-base leading-7 text-zinc-600">
        We are pleased to to offer you a spot at {tenant.name}! We will be using Discord as our
        primary communication platform regarding announcements, events, workshops, activities, and
        more!
      </Text>
      <Section className="mb-6 text-center">
        <Button
          href={tenant.discord}
          className="inline-block rounded-lg bg-zinc-900 px-7 py-4 text-center text-base leading-6 font-semibold text-white no-underline"
        >
          Join Discord
        </Button>
      </Section>
      <Text className="mx-auto mt-0 mb-0 text-left text-base leading-7 text-zinc-600">
        We look forward to seeing you there!
      </Text>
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
  },
} satisfies AcceptanceProps;

export default Acceptance;
