"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Field, FieldLabel, FieldDescription, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RiLoaderLine } from "@remixicon/react";
import { useStore } from "@tanstack/react-form";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  RiAddLine,
  RiDeleteBinLine,
  RiGithubLine,
  RiFigmaLine,
  RiExternalLinkLine,
  RiMailLine,
  RiFileTextLine,
} from "@remixicon/react";
import { Separator } from "@/components/ui/separator";
import { useSubmissions } from "@/hooks/use-submissions";
import {
  MAX_LINKS_PER_TYPE,
  MAX_SUBMISSION_DESCRIPTION_LENGTH,
  MAX_SUBMISSION_NAME_LENGTH,
  MAX_SUBMISSION_URL_LENGTH,
} from "@/lib/vetting/rules";
import type { TenantSlug } from "@/hooks/get-tenant";

interface SubmissionFormPageProps {
  tenant: TenantSlug;
}

export const SubmissionFormPage = ({ tenant }: SubmissionFormPageProps) => {
  const { form, existingSubmission, isLoadingSubmission } = useSubmissions({ tenant });
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting);
  const isEditing = Boolean(existingSubmission);

  return (
    <div className="space-y-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href={`/${tenant}/live/dashboard`}>Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>Participate</BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{isEditing ? "Edit Project" : "Submit Project"}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">
          {isEditing ? "Edit Project Submission" : "Submit Project"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {isEditing
            ? "Update your hackathon project details below."
            : "Submit your hackathon project details below."}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
          <CardDescription>Provide your team and project information.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingSubmission && (
            <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
              <RiLoaderLine className="size-4 animate-spin" />
              Loading your submission...
            </div>
          )}
          <form
            id="submission-form"
            hidden={isLoadingSubmission}
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
            className="flex flex-col gap-6"
          >
            <form.Field name="teamName">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <div className="flex items-center justify-between">
                      <FieldLabel htmlFor={field.name} className="text-primary">
                        Team Name<span className="text-destructive">*</span>
                      </FieldLabel>
                      <span
                        className={`shrink-0 text-xs ${
                          field.state.value.length >= MAX_SUBMISSION_NAME_LENGTH
                            ? "text-destructive font-medium"
                            : "text-muted-foreground"
                        }`}
                      >
                        {field.state.value.length}/{MAX_SUBMISSION_NAME_LENGTH}
                      </span>
                    </div>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onChange={(e) =>
                        field.handleChange(e.target.value.slice(0, MAX_SUBMISSION_NAME_LENGTH))
                      }
                      onBlur={field.handleBlur}
                      maxLength={MAX_SUBMISSION_NAME_LENGTH}
                      placeholder="Enter your team name"
                      disabled={isSubmitting}
                      autoComplete="off"
                      aria-invalid={isInvalid}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="projectName">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <div className="flex items-center justify-between">
                      <FieldLabel htmlFor={field.name} className="text-primary">
                        Project Name<span className="text-destructive">*</span>
                      </FieldLabel>
                      <span
                        className={`shrink-0 text-xs ${
                          field.state.value.length >= MAX_SUBMISSION_NAME_LENGTH
                            ? "text-destructive font-medium"
                            : "text-muted-foreground"
                        }`}
                      >
                        {field.state.value.length}/{MAX_SUBMISSION_NAME_LENGTH}
                      </span>
                    </div>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onChange={(e) =>
                        field.handleChange(e.target.value.slice(0, MAX_SUBMISSION_NAME_LENGTH))
                      }
                      onBlur={field.handleBlur}
                      maxLength={MAX_SUBMISSION_NAME_LENGTH}
                      placeholder="Enter your project name"
                      disabled={isSubmitting}
                      autoComplete="off"
                      aria-invalid={isInvalid}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="description">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name} className="text-primary">
                      Project Description
                      <span className="text-destructive">*</span>
                    </FieldLabel>
                    <div className="flex items-end justify-between gap-4">
                      <FieldDescription>
                        Briefly describe what your project does and what problem it solves.
                      </FieldDescription>
                      <span
                        className={`shrink-0 text-xs ${
                          field.state.value.length >= MAX_SUBMISSION_DESCRIPTION_LENGTH
                            ? "text-destructive font-medium"
                            : "text-muted-foreground"
                        }`}
                      >
                        {field.state.value.length}/{MAX_SUBMISSION_DESCRIPTION_LENGTH}
                      </span>
                    </div>
                    <Textarea
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onChange={(e) =>
                        field.handleChange(
                          e.target.value.slice(0, MAX_SUBMISSION_DESCRIPTION_LENGTH),
                        )
                      }
                      onBlur={field.handleBlur}
                      placeholder="Describe your project..."
                      rows={4}
                      maxLength={300}
                      disabled={isSubmitting}
                      className="w-full"
                      aria-invalid={isInvalid}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="devpost">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <div className="flex items-center justify-between">
                      <FieldLabel htmlFor={field.name} className="text-primary">
                        Devpost URL<span className="text-destructive">*</span>
                      </FieldLabel>
                      <span
                        className={`shrink-0 text-xs ${
                          field.state.value.length >= MAX_SUBMISSION_URL_LENGTH
                            ? "text-destructive font-medium"
                            : "text-muted-foreground"
                        }`}
                      >
                        {field.state.value.length}/{MAX_SUBMISSION_URL_LENGTH}
                      </span>
                    </div>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onChange={(e) =>
                        field.handleChange(e.target.value.slice(0, MAX_SUBMISSION_URL_LENGTH))
                      }
                      onBlur={field.handleBlur}
                      maxLength={MAX_SUBMISSION_URL_LENGTH}
                      placeholder="https://devpost.com/..."
                      disabled={isSubmitting}
                      autoComplete="off"
                      aria-invalid={isInvalid}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                );
              }}
            </form.Field>

            <Separator />

            <form.Field name="github">
              {(field) => {
                const links = field.state.value;
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                const canAddMore = links.length < MAX_LINKS_PER_TYPE;
                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <FieldLabel className="flex items-center gap-1 font-medium text-primary">
                          <RiGithubLine className="h-4 w-4" />
                          GitHub Repositories
                        </FieldLabel>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Add at least one repository link (up to {MAX_LINKS_PER_TYPE}, max{" "}
                          {MAX_SUBMISSION_URL_LENGTH} characters each).
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {links.length}/{MAX_LINKS_PER_TYPE}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => field.handleChange([...links, ""])}
                          disabled={!canAddMore || isSubmitting}
                          title={
                            canAddMore
                              ? "Add repository link"
                              : `Maximum ${MAX_LINKS_PER_TYPE} links`
                          }
                        >
                          <RiAddLine className="mr-1 h-3 w-3" /> Add Repo
                        </Button>
                      </div>
                    </div>
                    {links.map((link, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          type="url"
                          value={link}
                          onChange={(e) => {
                            const newLinks = [...links];
                            newLinks[idx] = e.target.value.slice(0, MAX_SUBMISSION_URL_LENGTH);
                            field.handleChange(newLinks);
                          }}
                          onBlur={field.handleBlur}
                          placeholder="https://github.com/..."
                          className="text-sm text-primary"
                          disabled={isSubmitting}
                          autoComplete="off"
                          maxLength={MAX_SUBMISSION_URL_LENGTH}
                        />
                        <span
                          className={`w-14 shrink-0 text-right text-xs ${
                            link.length >= MAX_SUBMISSION_URL_LENGTH
                              ? "text-destructive font-medium"
                              : "text-muted-foreground"
                          }`}
                        >
                          {link.length}/{MAX_SUBMISSION_URL_LENGTH}
                        </span>
                        {links.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 shrink-0 text-muted-foreground hover:text-destructive"
                            onClick={() => {
                              field.handleChange(links.filter((_, i) => i !== idx));
                            }}
                            disabled={isSubmitting}
                          >
                            <RiDeleteBinLine className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </div>
                );
              }}
            </form.Field>

            <Separator />

            <form.Field name="figma">
              {(field) => {
                const links = field.state.value;
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                const canAddMore = links.length < MAX_LINKS_PER_TYPE;
                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <FieldLabel className="flex items-center gap-1 font-medium text-primary">
                          <RiFigmaLine className="h-4 w-4" />
                          Figma Designs
                        </FieldLabel>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Include links to your Figma design files or prototypes (up to{" "}
                          {MAX_LINKS_PER_TYPE}, max {MAX_SUBMISSION_URL_LENGTH} characters each).
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {links.length}/{MAX_LINKS_PER_TYPE}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => field.handleChange([...links, ""])}
                          disabled={!canAddMore || isSubmitting}
                          title={
                            canAddMore ? "Add design link" : `Maximum ${MAX_LINKS_PER_TYPE} links`
                          }
                        >
                          <RiAddLine className="mr-1 h-3 w-3" /> Add Design
                        </Button>
                      </div>
                    </div>
                    {links.map((link, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          type="url"
                          value={link}
                          onChange={(e) => {
                            const newLinks = [...links];
                            newLinks[idx] = e.target.value.slice(0, MAX_SUBMISSION_URL_LENGTH);
                            field.handleChange(newLinks);
                          }}
                          onBlur={field.handleBlur}
                          placeholder="https://figma.com/..."
                          className="text-sm text-primary"
                          disabled={isSubmitting}
                          autoComplete="off"
                          maxLength={MAX_SUBMISSION_URL_LENGTH}
                        />
                        <span
                          className={`w-14 shrink-0 text-right text-xs ${
                            link.length >= MAX_SUBMISSION_URL_LENGTH
                              ? "text-destructive font-medium"
                              : "text-muted-foreground"
                          }`}
                        >
                          {link.length}/{MAX_SUBMISSION_URL_LENGTH}
                        </span>
                        {links.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 shrink-0 text-muted-foreground hover:text-destructive"
                            onClick={() => {
                              field.handleChange(links.filter((_, i) => i !== idx));
                            }}
                            disabled={isSubmitting}
                          >
                            <RiDeleteBinLine className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </div>
                );
              }}
            </form.Field>

            <Separator />

            <form.Field name="canva">
              {(field) => {
                const links = field.state.value;
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                const canAddMore = links.length < MAX_LINKS_PER_TYPE;
                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <FieldLabel className="flex items-center gap-1 font-medium text-primary">
                          <RiFileTextLine className="h-4 w-4" />
                          Canva Designs
                        </FieldLabel>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Include links to your Canva presentations or designs (up to{" "}
                          {MAX_LINKS_PER_TYPE}, max {MAX_SUBMISSION_URL_LENGTH} characters each).
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {links.length}/{MAX_LINKS_PER_TYPE}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => field.handleChange([...links, ""])}
                          disabled={!canAddMore || isSubmitting}
                          title={
                            canAddMore ? "Add design link" : `Maximum ${MAX_LINKS_PER_TYPE} links`
                          }
                        >
                          <RiAddLine className="mr-1 h-3 w-3" /> Add Design
                        </Button>
                      </div>
                    </div>
                    {links.map((link, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          type="url"
                          value={link}
                          onChange={(e) => {
                            const newLinks = [...links];
                            newLinks[idx] = e.target.value.slice(0, MAX_SUBMISSION_URL_LENGTH);
                            field.handleChange(newLinks);
                          }}
                          onBlur={field.handleBlur}
                          placeholder="https://canva.com/..."
                          className="text-sm text-primary"
                          disabled={isSubmitting}
                          autoComplete="off"
                          maxLength={MAX_SUBMISSION_URL_LENGTH}
                        />
                        <span
                          className={`w-14 shrink-0 text-right text-xs ${
                            link.length >= MAX_SUBMISSION_URL_LENGTH
                              ? "text-destructive font-medium"
                              : "text-muted-foreground"
                          }`}
                        >
                          {link.length}/{MAX_SUBMISSION_URL_LENGTH}
                        </span>
                        {links.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 shrink-0 text-muted-foreground hover:text-destructive"
                            onClick={() => {
                              field.handleChange(links.filter((_, i) => i !== idx));
                            }}
                            disabled={isSubmitting}
                          >
                            <RiDeleteBinLine className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </div>
                );
              }}
            </form.Field>

            <Separator />

            <form.Field name="presentation">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <div className="flex items-center justify-between">
                      <FieldLabel
                        htmlFor={field.name}
                        className="flex items-center gap-1 text-primary"
                      >
                        <RiExternalLinkLine className="h-4 w-4" />
                        Presentation / Demo Video
                      </FieldLabel>
                      <span
                        className={`shrink-0 text-xs ${
                          field.state.value.length >= MAX_SUBMISSION_URL_LENGTH
                            ? "text-destructive font-medium"
                            : "text-muted-foreground"
                        }`}
                      >
                        {field.state.value.length}/{MAX_SUBMISSION_URL_LENGTH}
                      </span>
                    </div>
                    <FieldDescription>Optional link to slides or demo video.</FieldDescription>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onChange={(e) =>
                        field.handleChange(e.target.value.slice(0, MAX_SUBMISSION_URL_LENGTH))
                      }
                      onBlur={field.handleBlur}
                      maxLength={MAX_SUBMISSION_URL_LENGTH}
                      placeholder="https://slides.com/..."
                      className="mt-1 text-primary"
                      disabled={isSubmitting}
                      autoComplete="off"
                      aria-invalid={isInvalid}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                );
              }}
            </form.Field>

            <Separator />

            <form.Field name="invites">
              {(field) => {
                const emails = field.state.value;
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <FieldLabel className="flex items-center gap-1 font-medium text-primary">
                          <RiMailLine className="h-4 w-4" />
                          Invite Teammates by Email
                        </FieldLabel>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Invited members will be linked to this submission.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => field.handleChange([...emails, ""])}
                        disabled={isSubmitting}
                      >
                        <RiAddLine className="mr-1 h-3 w-3" /> Add Member
                      </Button>
                    </div>
                    {emails.map((email, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          type="email"
                          value={email}
                          onChange={(e) => {
                            const newEmails = [...emails];
                            newEmails[idx] = e.target.value;
                            field.handleChange(newEmails);
                          }}
                          onBlur={field.handleBlur}
                          placeholder={`member${idx + 2}@email.com`}
                          className="text-sm text-primary"
                          disabled={isSubmitting}
                          autoComplete="off"
                        />
                        {emails.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 shrink-0 text-muted-foreground hover:text-destructive"
                            onClick={() => {
                              field.handleChange(emails.filter((_, i) => i !== idx));
                            }}
                            disabled={isSubmitting}
                          >
                            <RiDeleteBinLine className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </div>
                );
              }}
            </form.Field>

            <div className="flex justify-end gap-3">
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <>
                    <Button asChild variant="outline">
                      <Link
                        href={`/${tenant}/live/dashboard`}
                        aria-disabled={isSubmitting}
                        tabIndex={isSubmitting ? -1 : undefined}
                        className={isSubmitting ? "pointer-events-none opacity-50" : undefined}
                      >
                        Cancel
                      </Link>
                    </Button>
                    <Button type="submit" disabled={isSubmitting} aria-disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <RiLoaderLine className="size-4 animate-spin" />
                          {isEditing ? "Saving..." : "Submitting..."}
                        </>
                      ) : isEditing ? (
                        "Save Changes"
                      ) : (
                        "Submit Project"
                      )}
                    </Button>
                  </>
                )}
              </form.Subscribe>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
