"use client";

import { useEffect, useState } from "react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

// Separate client module keeps large option lists out of the server form graph.
export const LazySelectFieldBody = ({
  field,
  label,
  loadOptions,
}: {
  field: AnyFieldApi;
  label: string;
  loadOptions: () => Promise<readonly string[]>;
}) => {
  const [options, setOptions] = useState<readonly string[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadOptions().then((loaded) => {
      if (!cancelled) setOptions(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={field.name} className="text-primary">
        {label}
        <span className="text-destructive">*</span>
      </FieldLabel>
      <NativeSelect
        aria-invalid={isInvalid}
        className="min-w-30"
        name={field.name}
        value={field.state.value}
        onChange={(e) => field.handleChange(e.target.value)}
        disabled={options === null}
      >
        <NativeSelectOption value="">
          {options === null ? "Loading..." : "Select"}
        </NativeSelectOption>
        {options?.map((option) => (
          <NativeSelectOption key={option} value={option}>
            {option}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
};
