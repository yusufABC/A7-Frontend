"use client";

import { useForm } from "@tanstack/react-form";
import { FileText, Loader2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { FormField, fieldErrorMessage } from "@/components/form/field";
import { ChipInput } from "@/components/modules/technicians/chip-input";
import {
  joinPreferredHours,
  splitPreferredHours,
} from "@/components/modules/technicians/preferred-hours";
import { WorkingDaysPicker } from "@/components/modules/technicians/working-days-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useTechnicianApplicationActions } from "@/hooks/technician-application.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import type { TechnicianWorkingDays } from "@/types";
import {
  APPLICATION_FILE_ACCEPT,
  APPLICATION_FILE_MIME_TYPES,
  MAX_APPLICATION_FILE_BYTES,
  MAX_APPLICATION_FILES,
  technicianApplicationSchema,
} from "@/validation/technician-application.validation";

export function ApplicationForm() {
  const actions = useTechnicianApplicationActions();
  const resumeInput = useRef<HTMLInputElement>(null);
  const extrasInput = useRef<HTMLInputElement>(null);
  const [resume, setResume] = useState<File>();
  const [additionalFiles, setAdditionalFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string>();

  const validateFile = (file: File) => {
    if (
      !(APPLICATION_FILE_MIME_TYPES as readonly string[]).includes(file.type)
    ) {
      return `${file.name}: use a JPEG, PNG, or PDF file.`;
    }
    if (file.size > MAX_APPLICATION_FILE_BYTES) {
      return `${file.name}: keep each file at 5 MB or less.`;
    }
    return undefined;
  };

  const form = useForm({
    defaultValues: {
      professionalTitle: "",
      yearsOfExperience: 0,
      bio: "",
      skills: [] as string[],
      serviceAreas: [] as string[],
      workingDays: {} as TechnicianWorkingDays,
      preferredHours: "",
    },
    validators: {
      onSubmit: ({ value }) => {
        const parsed = technicianApplicationSchema.safeParse(value);
        return parsed.success ? undefined : parsed.error.issues;
      },
    },
    onSubmit: ({ value }) => {
      setFileError(undefined);
      if (!resume) {
        setFileError("Resume is required. Add a JPEG, PNG, or PDF file.");
        resumeInput.current?.focus();
        return;
      }

      actions.create.mutate(
        {
          payload: {
            professionalTitle: value.professionalTitle,
            yearsOfExperience: value.yearsOfExperience,
            bio: value.bio || null,
            skills: value.skills,
            serviceAreas: value.serviceAreas,
            workingDays:
              Object.keys(value.workingDays).length > 0
                ? value.workingDays
                : null,
            preferredHours: value.preferredHours || null,
          },
          resume,
          additionalFiles,
        },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Application submitted",
              description: "An administrator will review your application.",
            });
            form.reset();
            setResume(undefined);
            setAdditionalFiles([]);
            setFileError(undefined);
          },
          onError: (error) => {
            toast.add({
              type: "error",
              title: "Can't submit the application",
              description: getApiErrorMessage(error),
            });
          },
        },
      );
    },
  });

  const addResume = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const error = validateFile(file);
    if (error) {
      setFileError(error);
      setResume(undefined);
    } else {
      setFileError(undefined);
      setResume(file);
    }
    if (resumeInput.current) resumeInput.current.value = "";
  };

  const addAdditionalFiles = (files: FileList | null) => {
    if (!files) return;
    const incoming = Array.from(files);
    const remaining = MAX_APPLICATION_FILES - additionalFiles.length;
    if (remaining <= 0) {
      setFileError(
        `Add no more than ${MAX_APPLICATION_FILES} additional files.`,
      );
      return;
    }

    const accepted: File[] = [];
    const errors: string[] = [];
    for (const file of incoming.slice(0, remaining)) {
      const error = validateFile(file);
      if (error) errors.push(error);
      else accepted.push(file);
    }
    setAdditionalFiles((current) => [...current, ...accepted]);
    setFileError(errors[0] ?? undefined);
    if (incoming.length > remaining) {
      setFileError(
        `Add no more than ${MAX_APPLICATION_FILES} additional files.`,
      );
    }
    if (extrasInput.current) extrasInput.current.value = "";
  };

  return (
    <form
      noValidate
      aria-busy={actions.create.isPending}
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
    >
      <div className="space-y-5 rounded-lg border border-border bg-surface p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="professionalTitle">
            {(field) => {
              const error = field.state.meta.isTouched
                ? fieldErrorMessage(field.state.meta.errors)
                : undefined;
              return (
                <FormField
                  id="application-title"
                  label="Professional title"
                  error={error}
                >
                  {(aria) => (
                    <Input
                      id="application-title"
                      value={field.state.value}
                      placeholder="Refrigeration technician"
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      {...aria}
                    />
                  )}
                </FormField>
              );
            }}
          </form.Field>

          <form.Field name="yearsOfExperience">
            {(field) => {
              const error = field.state.meta.isTouched
                ? fieldErrorMessage(field.state.meta.errors)
                : undefined;
              return (
                <FormField
                  id="application-experience"
                  label="Years of experience"
                  error={error}
                >
                  {(aria) => (
                    <Input
                      id="application-experience"
                      type="number"
                      min="0"
                      step="1"
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(Number(event.target.value))
                      }
                      onBlur={field.handleBlur}
                      {...aria}
                    />
                  )}
                </FormField>
              );
            }}
          </form.Field>
        </div>

        <form.Field name="bio">
          {(field) => (
            <FormField
              id="application-bio"
              label="Bio (optional)"
              hint="Up to 2,000 characters"
            >
              {() => (
                <Textarea
                  id="application-bio"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  rows={5}
                  maxLength={2000}
                />
              )}
            </FormField>
          )}
        </form.Field>

        <form.Field name="skills">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <ChipInput
                id="application-skills"
                label="Skills"
                values={field.state.value}
                onChange={field.handleChange}
                error={error}
                placeholder="Add a skill, then press Enter"
              />
            );
          }}
        </form.Field>

        <form.Field name="serviceAreas">
          {(field) => {
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <ChipInput
                id="application-areas"
                label="Service areas"
                values={field.state.value}
                onChange={field.handleChange}
                error={error}
                placeholder="Add an area, then press Enter"
              />
            );
          }}
        </form.Field>

        <form.Field name="workingDays">
          {(field) => (
            <WorkingDaysPicker
              value={field.state.value}
              onChange={field.handleChange}
            />
          )}
        </form.Field>

        <form.Field name="preferredHours">
          {(field) => {
            const [start, end] = splitPreferredHours(field.state.value);
            const error = field.state.meta.isTouched
              ? fieldErrorMessage(field.state.meta.errors)
              : undefined;
            return (
              <div className="grid gap-3 sm:grid-cols-[1fr_1fr]">
                <FormField
                  id="application-hours-start"
                  label="Start time"
                  error={error}
                >
                  {() => (
                    <Input
                      id="application-hours-start"
                      type="time"
                      value={start}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(
                          joinPreferredHours(event.target.value, end),
                        )
                      }
                    />
                  )}
                </FormField>
                <FormField id="application-hours-end" label="End time">
                  {() => (
                    <Input
                      id="application-hours-end"
                      type="time"
                      value={end}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(
                          joinPreferredHours(start, event.target.value),
                        )
                      }
                    />
                  )}
                </FormField>
              </div>
            );
          }}
        </form.Field>
      </div>

      <aside className="h-fit rounded-lg border border-border bg-surface p-5 lg:sticky lg:top-20">
        <h2 className="text-sm font-semibold text-foreground">
          Professional documents
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          JPEG, PNG, or PDF. 5 MB per file.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="application-resume"
              className="text-sm font-medium text-foreground"
            >
              Resume <span className="text-signal-danger">*</span>
            </label>
            <Input
              ref={resumeInput}
              id="application-resume"
              type="file"
              accept={APPLICATION_FILE_ACCEPT}
              onChange={(event) => addResume(event.target.files)}
              className="mt-2 h-auto min-h-11 py-2"
            />
            {resume ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-foreground">
                <FileText
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
                <span className="truncate">{resume.name}</span>
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="application-extra-files"
              className="text-sm font-medium text-foreground"
            >
              Additional files
            </label>
            <Input
              ref={extrasInput}
              id="application-extra-files"
              type="file"
              accept={APPLICATION_FILE_ACCEPT}
              multiple
              onChange={(event) => addAdditionalFiles(event.target.files)}
              className="mt-2 h-auto min-h-11 py-2"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {additionalFiles.length}/{MAX_APPLICATION_FILES} selected
            </p>
            {additionalFiles.map((file) => (
              <p
                key={`${file.name}-${file.lastModified}`}
                className="mt-1 truncate text-xs text-foreground"
              >
                {file.name}
              </p>
            ))}
          </div>

          {fileError ? (
            <p role="alert" className="text-sm font-medium text-signal-danger">
              {fileError}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={actions.create.isPending}
            className="w-full min-h-11"
          >
            {actions.create.isPending ? (
              <>
                <Loader2 aria-hidden="true" className="animate-spin" />
                Submitting application
              </>
            ) : (
              <>
                <Upload aria-hidden="true" />
                Submit application
              </>
            )}
          </Button>
        </div>
      </aside>
    </form>
  );
}
