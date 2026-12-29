import { Card } from "@/components/ui/card";
import Header from "@/components/forms/header";
import Fields from "./fields";
import { isFormSlug, type FormSlug } from "@/lib/form-defs";
import { getTenant, type TenantSlug } from "@/hooks/get-tenant";
import { notFound } from "next/navigation";
import Image from "next/image";
import Status from "./status";

interface WrapperProps {
  form: string;
  tenant: TenantSlug;
  userStatus?: "ACCEPTANCE" | "PENDING" | "REJECTION" | null;
}

const Wrapper = ({ form, tenant, userStatus }: WrapperProps) => {
  const {
    config: { images, email: tenantEmail },
  } = getTenant(tenant);

  if (!isFormSlug(form)) notFound();
  const slug: FormSlug = form;

  // The status UI uses "CONFIRMATION" for a pending application.
  const statusForUI = userStatus === "PENDING" ? "CONFIRMATION" : userStatus;

  return (
    <>
      {images.logo && <Image src={images.logo} alt="logo" width={100} height={100} />}
      <Card className="w-full border-none sm:max-w-md">
        {statusForUI && statusForUI !== null ? (
          <Status status={statusForUI} form={slug} tenant={tenant} tenantEmail={tenantEmail} />
        ) : (
          <>
            <Header form={slug} tenant={tenant} />
            <Fields />
          </>
        )}
      </Card>
    </>
  );
};

export default Wrapper;
