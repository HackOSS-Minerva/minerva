import {
  Body,
  Column,
  Container,
  Head,
  Hr,
  Html,
  Img,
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
            {tenant.images.header && (
              <Section>
                <Img
                  src={tenant.images.header}
                  alt={`${tenant.name} banner`}
                  width={1600}
                  height={420}
                  className="block h-auto w-full"
                />
              </Section>
            )}
            <Section>
              <Row>
                <Column className="px-4">
                  <Section className="px-6 py-12">
                    {children}
                    <Text className="mt-8 mb-0 text-left text-base text-zinc-600">
                      - {tenant.name} Team
                    </Text>
                  </Section>
                </Column>
              </Row>
            </Section>
            <Section className="px-6 pb-10 text-center">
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
} satisfies TemplateProps;

export default Template;
