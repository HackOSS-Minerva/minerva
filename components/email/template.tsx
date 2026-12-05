import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Preview,
  Section,
  Text,
  Tailwind,
  Link,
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
        <Body className="mx-auto my-auto bg-white px-2 font-sans">
          <Container className="mx-auto my-4 max-w-116.25 rounded border border-solid border-border p-5">
            <Section className="">
              <Img
                src={tenant.logo.src}
                width={tenant.logo.width}
                height={tenant.logo.height}
                alt={tenant.name}
                className="mx-auto my-0"
              />
            </Section>
            <Heading className="mx-0 my-2 p-0 text-center text-xl font-normal text-black">
              Thank you for applying!
            </Heading>
            <Text className="leading-6 text-black">
              Hello <strong>{name ?? "Insert Name"}</strong>,
            </Text>
            {children}
            <Text>- {tenant.name} Team</Text>
            <Hr className="mx-0 my-6.5 w-full border border-solid border-border" />
            <Text>
              Visit{" "}
              <Link href={tenant.domain} className="text-blue-600">
                {tenant.domain.replace("https://www.", "")}
              </Link>{" "}
              for more information about {tenant.name} and follow us on{" "}
              <Link href={tenant.instagram} className="text-blue-600">
                Instagram
              </Link>{" "}
              and{" "}
              <Link href={tenant.linkedin} className="text-blue-600">
                LinkedIn
              </Link>{" "}
              for up to date information and announcements.
            </Text>
            <Text className="text-xs leading-6 text-muted-foreground">
              This invitation was intended for{" "}
              <span className="text-black">{name ?? "Insert Name"}</span>. If you were not expecting
              this email, you can ignore this email. If you are concerned about your account&apos;s
              safety, please contact{" "}
              <Link href={`mailto:${tenant.email}`} className="text-blue-600">
                {tenant.email}
              </Link>{" "}
              to get in touch with us.
            </Text>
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
    logo: {
      src: "https://firebasestorage.googleapis.com/v0/b/minerva-615e2.firebasestorage.app/o/cutiehack%2Flogo.png?alt=media&token=01d530f1-afe5-4c98-9c4f-0bd5e196b8bf",
      width: 100,
      height: 100,
    },
  },
} satisfies TemplateProps;

export default Template;
