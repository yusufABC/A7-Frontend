"use client";

import { AuditActionBadge } from "@/components/modules/audit/audit-action-badge";
import {
  auditActionLabel,
  prettyMetadata,
} from "@/components/modules/audit/audit-format";
import { CopyButton } from "@/components/modules/audit/copy-button";
import { Sheet } from "@/components/ui/sheet";
import { formatDateTime, formatRelativeTime } from "@/lib/format";
import { type AuditLog, ROLE_LABELS } from "@/types";

/** Slide-over with the full audit event and pretty-printed JSON metadata. */
export function AuditDetailSheet({
  log,
  open,
  onOpenChange,
}: {
  log: AuditLog | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const metadataText = log ? prettyMetadata(log.metadata) : null;

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Audit log details"
      description="Full event details and metadata."
      className="w-[min(34rem,94vw)] overflow-y-auto"
    >
      {log ? (
        <>
          <div className="border-b border-border px-5 py-5 pr-14">
            <AuditActionBadge action={log.action} />
            <h2 className="mt-3 text-lg font-semibold text-foreground">
              {auditActionLabel(log.action)}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Recorded {formatDateTime(log.createdAt)}
            </p>
          </div>

          <div className="space-y-6 px-5 py-5">
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">When</dt>
                <dd className="mt-1 font-mono text-sm tabular-nums text-foreground">
                  {formatDateTime(log.createdAt)}
                </dd>
                <dd className="mt-0.5 text-xs text-muted-foreground">
                  {formatRelativeTime(log.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Actor</dt>
                {log.user ? (
                  <>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {log.user.name}
                    </dd>
                    <dd className="text-xs text-muted-foreground">
                      {ROLE_LABELS[log.user.role]} · {log.user.email}
                    </dd>
                  </>
                ) : (
                  <dd className="mt-1 text-sm text-muted-foreground">System</dd>
                )}
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Entity</dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {log.entityType}
                </dd>
                <dd className="mt-0.5 flex items-start gap-1">
                  <span className="min-w-0 pt-1.5 font-mono text-xs break-all text-muted-foreground">
                    {log.entityId}
                  </span>
                  <CopyButton
                    value={log.entityId}
                    label="Copy entity ID"
                    className="-my-1 shrink-0"
                  />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Log ID</dt>
                <dd className="mt-0.5 flex items-start gap-1">
                  <span className="min-w-0 pt-1.5 font-mono text-xs break-all text-muted-foreground">
                    {log.id}
                  </span>
                  <CopyButton
                    value={log.id}
                    label="Copy log ID"
                    className="-my-1 shrink-0"
                  />
                </dd>
              </div>
            </dl>

            <div>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Metadata
                </h3>
                {metadataText ? (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    JSON
                    <CopyButton value={metadataText} label="Copy metadata" />
                  </span>
                ) : null}
              </div>
              {metadataText ? (
                <pre className="mt-2 max-h-[50vh] overflow-auto rounded-md border border-border bg-surface-muted p-3 font-mono text-xs leading-5 text-foreground">
                  {metadataText}
                </pre>
              ) : (
                <p className="mt-2 rounded-md border border-dashed border-border-strong px-4 py-6 text-center text-sm text-muted-foreground">
                  No extra details
                </p>
              )}
            </div>
          </div>
        </>
      ) : null}
    </Sheet>
  );
}
