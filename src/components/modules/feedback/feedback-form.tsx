"use client";

import { useForm } from "@tanstack/react-form";
import { CircleAlert, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { fieldErrorMessage } from "@/components/form/field";
import { RatingInput } from "@/components/modules/feedback/rating-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useSubmitFeedback } from "@/hooks/feedback.hook";
import { getApiErrorMessage, getApiStatusCode } from "@/lib/apiError";
import { feedbackFormSchema } from "@/validation/feedback.validation";

const COMMENT_MAX = 1000;

export function FeedbackForm({
  workOrderId,
  onRefetch,
}: {
  workOrderId: string;
  onRefetch?: () => void;
}) {
  const submit = useSubmitFeedback(workOrderId);
  const [formError, setFormError] = useState<string>();

  const form = useForm({
    defaultValues: { rating: 0, comment: "" },
    validators: { onSubmit: feedbackFormSchema },
    onSubmit: ({ value }) => {
      setFormError(undefined);
      const comment = value.comment.trim();

      submit.mutate(
        {
          rating: value.rating,
          ...(comment ? { comment } : {}),
        },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Feedback submitted",
              description:
                "Your review now appears on the technician's profile.",
            });
            form.reset();
          },
          onError: (error) => {
            const message = getApiErrorMessage(error);
            setFormError(message);
            toast.add({
              type: "error",
              title: "Can't submit feedback",
              description: message,
            });

            // Duplicate feedback: refetch so the page shows the saved review.
            const status = getApiStatusCode(error);
            if (status === 400 || status === 409) onRefetch?.();
          },
        },
      );
    },
  });

  const busy = submit.isPending || form.state.isSubmitting;

  return (
    <form
      noValidate
      aria-busy={busy}
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
      className="flex flex-col gap-4"
    >
      <form.Field name="rating">
        {(field) => {
          const error = field.state.meta.isTouched
            ? fieldErrorMessage(field.state.meta.errors)
            : undefined;
          return (
            <RatingInput
              value={field.state.value}
              onChange={(next) => field.handleChange(next)}
              onBlur={field.handleBlur}
              disabled={busy}
              error={error}
              errorId="feedback-rating-error"
            />
          );
        }}
      </form.Field>

      <form.Field name="comment">
        {(field) => {
          const error = field.state.meta.isTouched
            ? fieldErrorMessage(field.state.meta.errors)
            : undefined;
          const describedBy = [
            "feedback-comment-hint",
            "feedback-comment-count",
            error ? "feedback-comment-error" : null,
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <div className="flex flex-col gap-2">
              <Label htmlFor="feedback-comment">
                Comment{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="feedback-comment"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                onBlur={field.handleBlur}
                maxLength={COMMENT_MAX}
                rows={4}
                disabled={busy}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy}
              />
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p
                  id="feedback-comment-hint"
                  className="text-xs text-muted-foreground"
                >
                  Visible on the technician&apos;s public profile.
                </p>
                <p
                  id="feedback-comment-count"
                  className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground"
                >
                  {field.state.value.length} of {COMMENT_MAX} characters
                </p>
              </div>
              {error ? (
                <p
                  id="feedback-comment-error"
                  role="alert"
                  className="flex items-start gap-1.5 text-sm font-medium text-signal-danger"
                >
                  <CircleAlert
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  {error}
                </p>
              ) : null}
            </div>
          );
        }}
      </form.Field>

      {formError ? (
        <p role="alert" className="text-sm font-medium text-signal-danger">
          {formError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button type="submit" disabled={busy} className="min-h-11">
          {busy ? (
            <Loader2 aria-hidden="true" className="animate-spin" />
          ) : (
            <Send aria-hidden="true" />
          )}
          {busy ? "Submitting feedback…" : "Submit feedback"}
        </Button>
        <p className="text-xs text-muted-foreground">
          You can submit feedback once per work order.
        </p>
      </div>
    </form>
  );
}
