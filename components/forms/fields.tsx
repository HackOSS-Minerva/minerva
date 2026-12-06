"use client";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { useFields, type FormValues } from "@/hooks/use-fields";
import { useForm, type DeepKeys } from "@tanstack/react-form";
import { RiLoaderLine } from "@remixicon/react";
import { toast } from "sonner";
import { useEffect, useMemo, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useTriggerConfetti } from "@/components/confetti/confetti-overlay";
import type { TenantSlug } from "@/hooks/get-tenant";
import type { FormSlug } from "@/lib/form-defs";

const useSessionIdentity = () => {
  const { data: session } = authClient.useSession();
  const user = session?.user;

  return useMemo(() => {
    const email = user?.email ?? "";
    const fullName = user?.name?.trim() ?? "";
    const parts = fullName ? fullName.split(/\s+/) : [];
    const firstname = parts.length > 0 ? parts[0] : "";
    const lastname = parts.length > 1 ? parts.slice(1).join(" ") : "";
    return { firstname, lastname, email };
  }, [user?.name, user?.email]);
};

const Fields = () => {
  const {
    form: { fields, metadata, schema, defaultValues },
    onSubmit,
  } = useFields();

  const router = useRouter();
  const { form: slug, tenant } = useParams<{
    form: FormSlug;
    tenant: TenantSlug;
  }>();

  const { triggerConfetti } = useTriggerConfetti();

  const identity = useSessionIdentity();

  const initialValues = useMemo(() => {
    if (!identity.firstname && !identity.lastname && !identity.email) {
      return defaultValues;
    }
    return {
      ...defaultValues,
      firstname: identity.firstname || defaultValues.firstname,
      lastname: identity.lastname || defaultValues.lastname,
      email: identity.email || defaultValues.email,
    };
  }, [defaultValues, identity]);

  const formInstance = useForm({
    defaultValues: initialValues,
    validators: {
      onSubmitAsync: schema,
    },
    onSubmit: async ({ value }) => {
      toast.success(`Thank you for applying. We will send you an application update shortly!`);
      triggerConfetti();
      await onSubmit(value as FormValues);
      // Refresh server-rendered status after submission.
      router.push(`/${tenant}/forms/${slug}`);
    },
  });

  // Apply the session identity after mount without overwriting user edits.
  const didPrefill = useRef(false);
  useEffect(() => {
    if (didPrefill.current) return;
    if (!identity.firstname && !identity.lastname && !identity.email) return;

    const current = formInstance.state.values;
    const needsPrefill = !current.firstname && !current.lastname && !current.email;

    if (needsPrefill) {
      formInstance.reset(initialValues);
      didPrefill.current = true;
    }
  }, [identity]);

  return (
    <>
      <CardContent>
        <form
          id={metadata.id}
          onSubmit={(e) => {
            e.preventDefault();
            formInstance.handleSubmit();
          }}
        >
          <FieldGroup>
            <FieldGroup>
              {fields.map(({ name, children }, key) => (
                <formInstance.Field key={key} name={name as DeepKeys<typeof initialValues>}>
                  {(fieldApi) => children(fieldApi)}
                </formInstance.Field>
              ))}
            </FieldGroup>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="border-0 bg-transparent">
        <Field orientation="horizontal" className="justify-center">
          <formInstance.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button
                className="px-6"
                size="lg"
                type="submit"
                form={metadata.id}
                disabled={isSubmitting}
                aria-disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <RiLoaderLine className="size-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit"
                )}
              </Button>
            )}
          </formInstance.Subscribe>
        </Field>
      </CardFooter>
    </>
  );
};

export default Fields;
