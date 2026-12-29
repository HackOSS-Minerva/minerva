"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { EmailType } from "@/types/email";

interface EmailTemplate {
  type: EmailType;
  subject: string;
  html: string;
}

interface EmailTemplatePreviewProps {
  templates: EmailTemplate[];
}

const templateLabels: Record<EmailType, string> = {
  CONFIRMATION: "Confirmation",
  ACCEPTANCE: "Acceptance",
  REJECTION: "Rejection",
};

export const EmailTemplatePreview = ({ templates }: EmailTemplatePreviewProps) => {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Email templates</h1>
        <p className="text-sm text-muted-foreground">
          Preview the emails sent to applicants using sample participant and event details.
        </p>
      </div>

      <Tabs defaultValue="ACCEPTANCE">
        <TabsList className="h-auto flex-wrap">
          {templates.map(({ type }) => (
            <TabsTrigger key={type} value={type}>
              {templateLabels[type]}
            </TabsTrigger>
          ))}
        </TabsList>

        {templates.map(({ type, subject, html }) => (
          <TabsContent key={type} value={type} className="mt-4">
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-4 border-b">
                <div className="min-w-0">
                  <CardTitle className="text-base">{subject}</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    To: Jordan Lee &lt;jordan.lee@example.com&gt;
                  </p>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <iframe
                  title={`${templateLabels[type]} email preview`}
                  srcDoc={html}
                  sandbox=""
                  className="h-240 w-full bg-white"
                />
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};
