import { ClipboardList, Search, UserCheck, Wallet } from "lucide-react";

const STEPS = [
  {
    icon: Search,
    title: "Pick a service",
    detail:
      "Compare base price, required skill, and typical duration before you commit.",
  },
  {
    icon: ClipboardList,
    title: "Send a request",
    detail: "Describe the job and choose a preferred visit window.",
  },
  {
    icon: UserCheck,
    title: "Get matched",
    detail:
      "A manager reviews the request and assigns a technician with the right skill.",
  },
  {
    icon: Wallet,
    title: "Approve and pay",
    detail:
      "Approve the estimate, then pay by bKash once the work is completed.",
  },
] as const;

/** Four-step sequence, so the steps are numbered as real order. */
export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="mx-auto w-full max-w-[1120px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h2 id="how-it-works-heading" className="text-xl text-foreground">
          How it works
        </h2>
        <p className="max-w-[52ch] text-sm text-muted-foreground">
          Four steps, and you can see where the job stands at each one.
        </p>
      </div>

      <ol className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex flex-col gap-3 border-t-2 border-border pt-4"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs text-muted-foreground">
                Step {index + 1}
              </span>
              <step.icon
                aria-hidden="true"
                className="size-5 text-muted-foreground"
              />
            </div>
            <h3 className="text-md font-semibold text-foreground">
              {step.title}
            </h3>
            <p className="text-sm text-muted-foreground">{step.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
