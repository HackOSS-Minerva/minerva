import {
  Body,
  Column,
  Container,
  Head,
  Hr,
  Html,
  Link,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
} from "@react-email/components";
import type { EmailTenant } from "./types";

interface TemplateProps {
  children: React.ReactNode;
  name: string;
  preview: string;
  tenant: EmailTenant;
}

const Template = ({ children, name, preview, tenant }: TemplateProps) => {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Tailwind>
        <Body className="m-0 bg-zinc-100 px-2 text-center font-sans">
          <Container className="mx-auto mt-8 w-full max-w-160 bg-white">
            <Section className="px-6 py-4">{/* EMAIL BANNER */}</Section>
            <Section>
              <Row>
                <Column className="px-4">
                  <Section className="rounded-lg bg-zinc-50 px-6 py-12">
                    {children}
                    <Text className="mt-8 mb-0 text-left text-base text-zinc-600">
                      - {tenant.name} Team
                    </Text>
                  </Section>
                </Column>
              </Row>
            </Section>
            <Section className="px-6 py-10 text-center">
              <Text className="mx-auto mt-0 mb-8 max-w-110 text-sm leading-6 text-zinc-500">
                Visit{" "}
                <Link href={tenant.domain} className="text-zinc-700 underline">
                  {tenant.domain.replace("https://www.", "")}
                </Link>{" "}
                for more information about {tenant.name} and follow us on{" "}
                <Link href={tenant.instagram} className="text-zinc-700 underline">
                  Instagram
                </Link>{" "}
                and{" "}
                <Link href={tenant.linkedin} className="text-zinc-700 underline">
                  LinkedIn
                </Link>{" "}
                for up to date information and announcements.
              </Text>
              <Hr className="mx-auto my-6 w-full border border-solid border-zinc-200" />
              <Text className="m-0 text-xs leading-5 text-zinc-500">
                This invitation was intended for{" "}
                <span className="text-zinc-700">{name ?? "Insert Name"}</span>. If you were not
                expecting this email, you can ignore this email. If you are concerned about your
                account&apos;s safety, please contact{" "}
                <Link href={`mailto:${tenant.email}`} className="text-zinc-700 underline">
                  {tenant.email}
                </Link>{" "}
                to get in touch with us.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

Template.PreviewProps = {
  children: "<Email preview content>",
  name: "Jane Doe",
  preview: "Email template preview",
  tenant: {
    name: "Cutie Hack",
    domain: "https://www.cutiehack.com",
    email: "cutiehack@gmail.com",
    instagram: "https://www.instagram.com/cutiehack_ucr",
    linkedin: "https://www.linkedin.com/company/cutiehack-ucr",
    discord: "https://discord.gg/33JTAhGHuu",
  },
} satisfies TemplateProps;

export default Template;
