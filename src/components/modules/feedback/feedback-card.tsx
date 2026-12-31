import { CircleCheck } from "lucide-react";
import { FeedbackForm } from "@/components/modules/feedback/feedback-form";
import { RatingStars } from "@/components/modules/public/rating-stars";
import { formatDateTime } from "@/lib/format";
import type {
  InvoiceStatus,
  WorkOrderFeedback,
  WorkOrderStatus,
} from "@/types";

/**
 * Customer feedback card. Shows the saved review once submitted; otherwise
 * offers the form only after the work order is complete and its invoice paid.
 */
export function FeedbackCard({
  workOrderId,
  status,
  invoiceStatus,
  feedback,
  onRefetch,
}: {
  workOrderId: string;
  status: WorkOrderStatus;
  invoiceStatus: InvoiceStatus | null;
  feedback: WorkOrderFeedback | null;
  onRefetch?: () => void;
}) {
  const paid = invoiceStatus === "PAID";
  const canSubmit = status === "COMPLETED" && paid;

  return (
    <section
      aria-labelledby="feedback-heading"
      className="rounded-lg border border-border bg-surface p-4 sm:p-5"
    >
      <h2
        id="feedback-heading"
        className="text-md font-semibold text-foreground"
      >
        {feedback ? "Your feedback" : "Rate your technician"}
      </h2>

      {feedback ? (
        <div className="mt-3">
          <div className="flex flex-wrap items-center gap-2">
            <RatingStars rating={feedback.rating} />
            <span className="font-mono text-sm font-medium tabular-nums text-foreground">
              {feedback.rating} out of 5
            </span>
          </div>
          <p className="mt-3 max-w-[68ch] whitespace-pre-wrap text-sm leading-6 text-foreground">
            {feedback.comment ?? "No written comment."}
          </p>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <CircleCheck
              aria-hidden="true"
              className="size-4 shrink-0 text-signal-success"
            />
            Submitted {formatDateTime(feedback.createdAt)}
          </p>
        </div>
      ) : canSubmit ? (
        <>
          <p className="mt-1 max-w-[68ch] text-sm text-muted-foreground">
            How did the job go? Your rating appears on the technician&apos;s
            public profile.
          </p>
          <div className="mt-4">
            <FeedbackForm workOrderId={workOrderId} onRefetch={onRefetch} />
          </div>
        </>
      ) : (
        <p className="mt-2 max-w-[68ch] text-sm text-muted-foreground">
          {paid
            ? "Feedback opens once the work order is completed."
            : "Feedback opens after the invoice is paid. Pay the invoice, then rate the technician."}
        </p>
      )}
    </section>
  );
}
