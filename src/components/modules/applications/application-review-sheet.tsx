"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { ApplicationStatusBadge } from "@/components/modules/applications/application-status-badge";
import { ApproveApplicationDialog } from "@/components/modules/applications/approve-application-dialog";
import { RejectApplicationDialog } from "@/components/modules/applications/reject-application-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { formatDateTime } from "@/lib/format";
import type { TechnicianApplication } from "@/types";

export function ApplicationReviewSheet({
  application,
  open,
  onOpenChange,
}: {
  application: TechnicianApplication | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);

  if (!application) return null;

  const applicant = application.user;
  const skills = Array.isArray(application.skills) ? application.skills : [];
  const areas = Array.isArray(application.serviceAreas)
    ? application.serviceAreas
    : [];

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={onOpenChange}
        title={`Review ${applicant?.name ?? "application"}`}
        description="Technician application details and review actions"
        className="w-[min(34rem,94vw)] overflow-y-auto"
      >
        <div className="border-b border-border px-5 py-5 pr-14">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Applicant</p>
              <h2 className="mt-1 text-lg font-semibold text-foreground">
                {applicant?.name ?? "Applicant"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {applicant?.email ?? "Email unavailable"}
              </p>
            </div>
            <ApplicationStatusBadge status={application.status} />
          </div>
        </div>

        <div className="space-y-6 px-5 py-5">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Professional title
              </dt>
              <dd className="mt-1 text-sm text-foreground">
                {application.professionalTitle}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Experience
              </dt>
              <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                {application.yearsOfExperience} years
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Submitted
              </dt>
              <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                {formatDateTime(application.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Preferred hours
              </dt>
              <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                {application.preferredHours ?? "Not specified"}
              </dd>
            </div>
          </dl>

          {application.bio ? (
            <section>
              <h3 className="text-sm font-semibold text-foreground">Bio</h3>
              <p className="mt-2 max-w-[68ch] text-sm text-muted-foreground">
                {application.bio}
              </p>
            </section>
          ) : null}

          <section>
            <h3 className="text-sm font-semibold text-foreground">Skills</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {skills.length ? (
                skills.map((skill) => (
                  <li key={skill}>
                    <Badge variant="outline">{skill}</Badge>
                  </li>
                ))
              ) : (
                <li className="text-sm text-muted-foreground">
                  No skills listed.
                </li>
              )}
            </ul>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-foreground">
              Service areas
            </h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {areas.length ? (
                areas.map((area) => (
                  <li key={area}>
                    <Badge variant="outline">{area}</Badge>
                  </li>
                ))
              ) : (
                <li className="text-sm text-muted-foreground">
                  No areas listed.
                </li>
              )}
            </ul>
          </section>

          {application.workingDays ? (
            <section>
              <h3 className="text-sm font-semibold text-foreground">
                Working days
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {Object.entries(application.workingDays)
                  .filter(([, enabled]) => enabled)
                  .map(([day]) => day.charAt(0).toUpperCase() + day.slice(1))
                  .join(", ") || "No working days specified"}
              </p>
            </section>
          ) : null}

          {application.reviewNote ? (
            <section className="rounded-md border border-border bg-surface-muted p-3">
              <h3 className="text-sm font-semibold text-foreground">
                Review note
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {application.reviewNote}
              </p>
            </section>
          ) : null}

          <section>
            <h3 className="text-sm font-semibold text-foreground">Documents</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {application.resume ? (
                <a
                  href={application.resume}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-accent"
                >
                  <Download aria-hidden="true" className="size-4" /> Resume
                </a>
              ) : null}
              {(application.additionalFiles ?? []).map((file) => (
                <a
                  key={file.publicId}
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-accent"
                >
                  <Download aria-hidden="true" className="size-4" /> Additional
                  file
                </a>
              ))}
            </div>
          </section>

          {application.status === "PENDING" ? (
            <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="destructive"
                onClick={() => setRejectOpen(true)}
              >
                Reject
              </Button>
              <Button type="button" onClick={() => setApproveOpen(true)}>
                Approve application
              </Button>
            </div>
          ) : null}
        </div>
      </Sheet>

      <ApproveApplicationDialog
        applicationId={application.id}
        applicantName={applicant?.name ?? "applicant"}
        open={approveOpen}
        onOpenChange={setApproveOpen}
        onSuccess={() => onOpenChange(false)}
      />
      <RejectApplicationDialog
        applicationId={application.id}
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        onSuccess={() => onOpenChange(false)}
      />
    </>
  );
}
