import { CardHeader } from "@/components/ui/card";
import { getFormDef, type FormSlug } from "@/lib/form-defs";
import type { TenantSlug } from "@/hooks/get-tenant";

interface HeaderProps {
  form: FormSlug;
  tenant: TenantSlug;
}

const Header = ({ form, tenant }: HeaderProps) => {
  const {
    metadata: { Header: FormHeader },
  } = getFormDef(form, tenant);

  return (
    <CardHeader>
      <div className="px-4">
        <FormHeader />
      </div>
    </CardHeader>
  );
};

export default Header;
