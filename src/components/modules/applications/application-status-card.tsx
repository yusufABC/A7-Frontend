"use client";

import { CircleAlert, Download, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { ApplicationStatusBadge } from "@/components/modules/applications/application-status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useTechnicianApplicationActions } from "@/hooks/technician-application.hook";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatDateTime } from "@/lib/format";
import type { TechnicianApplication } from "@/types";

export function ApplicationStatusCard({
  application,
}: {
  application: TechnicianApplication;
}) {
  const actions = useTechnicianApplicationActions();
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const pending = application.status === "PENDING";

  return (
    <section className="rounded-lg border border-border bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            Application status
          </p>
          <div className="mt-2">
            <ApplicationStatusBadge status={application.status} />
          </div>
        </div>
        <p className="font-mono text-xs tabular-nums text-muted-foreground">
          Submitted {formatDateTime(application.createdAt)}
        </p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            Professional title
          </p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {application.professionalTitle}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            Experience
          </p>
          <p className="mt-1 font-mono text-sm tabular-nums text-foreground">
            {application.yearsOfExperience} years
          </p>
        </div>
      </div>

      {application.reviewNote ? (
        <div className="mt-5 rounded-md border border-border bg-surface-muted px-3 py-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <CircleAlert aria-hidden="true" className="size-4" />
            Review note
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {application.reviewNote}
          </p>
        </div>
      ) : null}

      {application.resume ? (
        <a
          href={application.resume}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-accent"
        >
          <Download aria-hidden="true" className="size-4" />
          Download resume
        </a>
      ) : null}

      {pending ? (
        <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
          <DialogTrigger
            render={<Button variant="destructive" size="sm" className="mt-5" />}
          >
            <Trash2 aria-hidden="true" />
            Withdraw application
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Withdraw this application?</DialogTitle>
              <DialogDescription>
                This removes the pending application. You can submit a new one
                afterward.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setWithdrawOpen(false)}
                className="min-h-11"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={actions.withdraw.isPending}
                onClick={() =>
                  actions.withdraw.mutate(application.id, {
                    onSuccess: () => {
                      setWithdrawOpen(false);
                      toast.add({
                        type: "success",
                        title: "Application withdrawn",
                        description: "You can submit a new application now.",
                      });
                    },
                    onError: (error) =>
                      toast.add({
                        type: "error",
                        title: "Can't withdraw the application",
                        description: getApiErrorMessage(error),
                      }),
                  })
                }
                className="min-h-11"
              >
                {actions.withdraw.isPending ? (
                  <>
                    <Loader2 aria-hidden="true" className="animate-spin" />
                    Withdrawing
                  </>
                ) : (
                  "Withdraw application"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </section>
  );
}
