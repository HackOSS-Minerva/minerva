"use client";

import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { RiUserLine } from "@remixicon/react";
import { StatusBadge, normalizeApplicantStatus } from "./status-icon";
import DetailRow from "./row";
import { useCopyWithTimeout } from "@/hooks/use-copy";
import { useDrawerDirection } from "./profile-drawer";

export type MemberFieldConfig = {
  key: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  format?: (value: unknown) => string | ReactNode;
  render?: (
    item: Record<string, unknown>,
    copyText?: (text: string) => void,
    copied?: boolean,
  ) => ReactNode;
  copyable?: boolean;
};

export type MemberSectionConfig = {
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  fields: MemberFieldConfig[];
};

export type MemberSheetProps = {
  item: Record<string, unknown>;
  sections: MemberSectionConfig[];
  header?: ReactNode;
  footer?: ReactNode;
};

export const MemberSheet = ({ item, sections, header, footer }: MemberSheetProps) => {
  const direction = useDrawerDirection();
  const { copied, copy: copyText } = useCopyWithTimeout();

  const normalizedStatus =
    item.status && typeof item.status === "string"
      ? normalizeApplicantStatus(item.status)
      : "PENDING";

  return (
    <Drawer direction={direction}>
      <DrawerTrigger asChild>
        <Button variant="link" className="w-fit px-0 text-left text-foreground">
          {String(item.firstname)} {String(item.lastname)}
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="flex h-full flex-col gap-5 px-4 py-5">
          <div className="flex items-start justify-between">
            <DrawerHeader className="w-full items-center gap-1 p-0 text-center">
              <DrawerTitle className="text-center">
                {String(item.firstname)} {String(item.lastname)}
              </DrawerTitle>
              <div className="flex items-center justify-center gap-2">
                <StatusBadge status={normalizedStatus} />
              </div>
            </DrawerHeader>
          </div>

          {header}

          <div className="flex flex-col gap-4 overflow-y-auto text-sm">
            {sections.map((section, idx) => (
              <div key={idx}>
                <div className="mb-2 flex items-center gap-2">
                  {section.icon && (
                    <section.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <p className="text-sm font-semibold text-foreground">{section.title}</p>
                </div>
                <div className="space-y-3">
                  {section.fields.map((field, fIdx) => {
                    const rawValue = item[field.key];
                    const formattedValue = field.format ? field.format(rawValue) : rawValue;
                    const displayValue = field.render
                      ? field.render(item, copyText, copied)
                      : formattedValue;
                    return (
                      <DetailRow
                        key={fIdx}
                        icon={field.icon || RiUserLine}
                        label={field.label}
                        value={displayValue as ReactNode}
                        copyable={field.copyable}
                        onCopy={() => {
                          if (field.copyable && String(item[field.key]) === item[field.key]) {
                            copyText(item[field.key] as string);
                          }
                        }}
                        copied={copied}
                      />
                    );
                  })}
                </div>
                {idx < sections.length - 1 && <hr className="mt-4" />}
              </div>
            ))}
          </div>

          {footer}
        </div>
      </DrawerContent>
    </Drawer>
  );
};
