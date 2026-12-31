"use client";

import {
  Boxes,
  BriefcaseBusiness,
  ChevronRight,
  CircleCheck,
  ClipboardCheck,
  ClipboardList,
  Compass,
  FileText,
  HardHat,
  ListChecks,
  ReceiptText,
  ScrollText,
  Star,
  UserRoundCheck,
  UserRoundSearch,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { ErrorPanel } from "@/components/modules/public/error-panel";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useRevenueAnalytics,
  useSummaryAnalytics,
  useTechnicianPerformance,
  useWorkOrderAnalytics,
} from "@/hooks/analytics.hook";
import { useMe } from "@/hooks/auth";
import { useMyTechnicianStats } from "@/hooks/technician";
import { getApiErrorMessage } from "@/lib/apiError";
import { formatRating } from "@/lib/format";
import type {
  AdminAnalyticsSummary,
  CustomerAnalyticsSummary,
  ManagerAnalyticsSummary,
  TechnicianAnalyticsSummary,
} from "@/types";
import { MonthlyRevenueChart } from "./monthly-revenue-chart";
import { StatCard, StatCardGrid, StatCardSkeleton } from "./stat-card";
import { StatusBarChart } from "./status-bar-chart";
import { TechnicianPerformanceTable } from "./technician-performance-table";

const BREAKDOWN_SKELETONS = ["a", "b", "c", "d"] as const;
const ATTENTION_SKELETONS = ["a", "b", "c"] as const;

interface QuickLink {
  href: string;
  label: string;
  icon: typeof Compass;
  primary?: boolean;
}

function DashboardHeader({
  title,
  description,
  links,
}: {
  title: string;
  description: string;
  links: QuickLink[];
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-1 max-w-[68ch] text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>
      <nav aria-label="Quick links" className="flex flex-wrap gap-2">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={buttonVariants({
                variant: link.primary ? "default" : "outline",
                size: "sm",
              })}
            >
              <Icon aria-hidden="true" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

/** CUSTOMER — request, active work, and unpaid invoice counters. */
export function CustomerDashboard() {
  const summaryQuery = useSummaryAnalytics<CustomerAnalyticsSummary>();
  const summary = summaryQuery.data;
  const isEmpty =
    summary !== undefined &&
    summary.requests === 0 &&
    summary.activeWorkOrders === 0 &&
    summary.unpaidInvoices === 0;

  return (
    <section className="flex flex-col gap-6">
      <DashboardHeader
        title="Overview"
        description="Your requests, active work, and unpaid invoices at a glance."
        links={[
          {
            href: "/services",
            label: "Explore services",
            icon: Compass,
            primary: true,
          },
          {
            href: "/customer/requests",
            label: "My requests",
            icon: ClipboardList,
          },
          {
            href: "/customer/invoices",
            label: "Invoices",
            icon: ReceiptText,
          },
        ]}
      />

      {summaryQuery.isError ? (
        <ErrorPanel
          title="Can't load your overview"
          message={getApiErrorMessage(summaryQuery.error)}
          onRetry={() => void summaryQuery.refetch()}
          isRetrying={summaryQuery.isFetching}
        />
      ) : summaryQuery.isPending ? (
        <StatCardSkeleton count={3} columns={3} />
      ) : (
        <>
          <StatCardGrid columns={3}>
            <StatCard
              label="Total requests"
              value={summary?.requests ?? 0}
              hint="Requests you have submitted"
              icon={ClipboardList}
            />
            <StatCard
              label="Active work orders"
              value={summary?.activeWorkOrders ?? 0}
              hint="Jobs still in progress"
              icon={Wrench}
              tone={summary?.activeWorkOrders ? "warning" : "default"}
            />
            <StatCard
              label="Unpaid invoices"
              value={summary?.unpaidInvoices ?? 0}
              hint="Invoices waiting for payment"
              icon={ReceiptText}
              tone={summary?.unpaidInvoices ? "danger" : "default"}
            />
          </StatCardGrid>

          {isEmpty ? (
            <div className="rounded-lg border border-dashed border-border-strong bg-surface px-5 py-6">
              <p className="text-sm font-medium text-foreground">
                No requests yet
              </p>
              <p className="mt-1 max-w-[60ch] text-sm leading-6 text-muted-foreground">
                Explore services to create your first request. Your active jobs
                and unpaid invoices will show up here.
              </p>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

function TechnicianAssignmentBreakdown() {
  const statsQuery = useMyTechnicianStats();
  const stats = statsQuery.data;

  const breakdown = [
    ["Pending", stats?.assignmentsByStatus.PENDING ?? 0],
    ["Accepted", stats?.assignmentsByStatus.ACCEPTED ?? 0],
    ["Rejected", stats?.assignmentsByStatus.REJECTED ?? 0],
    ["Cancelled", stats?.assignmentsByStatus.CANCELLED ?? 0],
  ] as const;

  return (
    <section
      aria-labelledby="assignment-status-heading"
      className="rounded-lg border border-border bg-surface p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="assignment-status-heading"
            className="text-sm font-semibold text-foreground"
          >
            Assignment status
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Pending invitations and active assignments.
          </p>
        </div>
        {!statsQuery.isError ? (
          <Link
            href="/technician/assignments"
            className="inline-flex min-h-11 items-center gap-1 rounded-sm text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            Open assignments
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
      </div>

      {statsQuery.isError ? (
        <div className="mt-4">
          <ErrorPanel
            title="Can't load assignment stats"
            message={getApiErrorMessage(statsQuery.error)}
            onRetry={() => void statsQuery.refetch()}
            isRetrying={statsQuery.isFetching}
          />
        </div>
      ) : statsQuery.isPending ? (
        <output
          aria-label="Loading assignment status counts"
          className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4"
        >
          {BREAKDOWN_SKELETONS.map((cell) => (
            <Skeleton key={cell} className="h-12 w-full rounded-md" />
          ))}
        </output>
      ) : (
        <dl className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {breakdown.map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-3 rounded-md bg-surface-muted px-3 py-3"
            >
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="font-mono text-sm tabular-nums text-foreground">
                {value.toLocaleString("en-BD")}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

/** TECHNICIAN — summary counters plus the F11 assignment breakdown. */
export function TechnicianDashboard() {
  const summaryQuery = useSummaryAnalytics<TechnicianAnalyticsSummary>();
  const summary = summaryQuery.data;
  const hasRatings = (summary?.totalReviews ?? 0) > 0;

  return (
    <section className="flex flex-col gap-6">
      <DashboardHeader
        title="Overview"
        description="Your jobs, assignments, and customer feedback at a glance."
        links={[
          {
            href: "/technician/assignments",
            label: "View assignments",
            icon: ListChecks,
            primary: true,
          },
          {
            href: "/technician/jobs",
            label: "My jobs",
            icon: Wrench,
          },
          {
            href: "/technician/reviews",
            label: "Reviews",
            icon: Star,
          },
        ]}
      />

      {summaryQuery.isError ? (
        <ErrorPanel
          title="Can't load your summary"
          message={getApiErrorMessage(summaryQuery.error)}
          onRetry={() => void summaryQuery.refetch()}
          isRetrying={summaryQuery.isFetching}
        />
      ) : summaryQuery.isPending ? (
        <StatCardSkeleton />
      ) : (
        <StatCardGrid>
          <StatCard
            label="Completed jobs"
            value={summary?.completedJobs ?? 0}
            hint="Jobs marked complete"
            icon={CircleCheck}
            tone={summary?.completedJobs ? "success" : "default"}
          />
          <StatCard
            label="Total jobs"
            value={summary?.totalJobs ?? 0}
            hint="Assignments across all time"
            icon={BriefcaseBusiness}
          />
          <StatCard
            label="Average rating"
            value={
              hasRatings
                ? formatRating(summary?.averageRating)
                : "No ratings yet"
            }
            hint={
              hasRatings
                ? `Based on ${summary?.totalReviews ?? 0} reviews`
                : "Ratings appear after your first review"
            }
            icon={Star}
          />
          <StatCard
            label="Total reviews"
            value={summary?.totalReviews ?? 0}
            hint="Customer feedback received"
            icon={UserRoundCheck}
          />
        </StatCardGrid>
      )}

      <TechnicianAssignmentBreakdown />
    </section>
  );
}

interface AttentionItem {
  label: string;
  count: number;
  description: string;
  href: string;
}

function NeedsAttentionCard({
  items,
  isLoading,
}: {
  items: AttentionItem[];
  isLoading: boolean;
}) {
  const actionable = items.filter((item) => item.count > 0);
  const total = actionable.reduce((sum, item) => sum + item.count, 0);

  return (
    <section
      aria-labelledby="needs-attention-heading"
      className="rounded-lg border border-border bg-surface p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="needs-attention-heading"
            className="text-sm font-semibold text-foreground"
          >
            Needs attention
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Work that is waiting on a decision or an assignment.
          </p>
        </div>
        {!isLoading && total > 0 ? (
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            <span className="text-foreground">
              {total.toLocaleString("en-BD")}
            </span>{" "}
            open
          </p>
        ) : null}
      </div>

      {isLoading ? (
        <output
          aria-label="Loading items that need attention"
          className="mt-4 block space-y-2"
        >
          {ATTENTION_SKELETONS.map((cell) => (
            <Skeleton key={cell} className="h-14 w-full rounded-md" />
          ))}
        </output>
      ) : actionable.length === 0 ? (
        <div className="mt-4 rounded-md border border-dashed border-border-strong px-4 py-8 text-center">
          <p className="text-sm font-medium text-foreground">
            Nothing needs attention right now
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            New requests and unassigned work orders will appear here.
          </p>
        </div>
      ) : (
        <ul className="mt-3 space-y-1">
          {actionable.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className="-mx-2 flex min-h-11 items-center justify-between gap-3 rounded-md px-2 py-2.5 transition-colors duration-150 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-foreground">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                    {item.description}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-sm tabular-nums text-signal-warning">
                    {item.count.toLocaleString("en-BD")}
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * MANAGER (and ADMIN previewing `/manager`) — manager summary plus work-order
 * status distribution. ADMIN skips the role-specific summary so only manager
 * analytics endpoints are called.
 */
export function ManagerDashboard() {
  const { data: user } = useMe();
  const isManager = user?.role === "MANAGER";

  const summaryQuery = useSummaryAnalytics<ManagerAnalyticsSummary>({
    enabled: isManager,
  });
  const workOrdersQuery = useWorkOrderAnalytics();
  const summary = isManager ? summaryQuery.data : undefined;
  const workOrders = workOrdersQuery.data;

  const attention: AttentionItem[] = [];
  if (summary) {
    attention.push({
      label: "Pending request review",
      count: summary.pendingRequests,
      description: "New requests waiting for a manager decision.",
      href: "/manager/requests",
    });
  }
  if (workOrders) {
    attention.push(
      {
        label: "Awaiting assignment",
        count: workOrders.statusCounts.AWAITING_ASSIGNMENT ?? 0,
        description: "Work orders without an assigned technician.",
        href: "/manager/work-orders",
      },
      {
        label: "Awaiting estimate approval",
        count: workOrders.statusCounts.AWAITING_ESTIMATE_APPROVAL ?? 0,
        description: "Estimates sent to customers for approval.",
        href: "/manager/work-orders",
      },
    );
  }

  const attentionLoading =
    workOrdersQuery.isPending || (isManager && summaryQuery.isPending);

  return (
    <section className="flex flex-col gap-6">
      <DashboardHeader
        title="Overview"
        description="Requests, work orders, and the dispatch queue at a glance."
        links={[
          {
            href: "/manager/requests",
            label: "Review requests",
            icon: ClipboardCheck,
            primary: true,
          },
          {
            href: "/manager/work-orders",
            label: "Work orders",
            icon: ClipboardList,
          },
          {
            href: "/manager/estimates",
            label: "Estimates",
            icon: FileText,
          },
          {
            href: "/manager/invoices",
            label: "Invoices",
            icon: ReceiptText,
          },
        ]}
      />

      {isManager ? (
        summaryQuery.isError ? (
          <ErrorPanel
            title="Can't load dispatch summary"
            message={getApiErrorMessage(summaryQuery.error)}
            onRetry={() => void summaryQuery.refetch()}
            isRetrying={summaryQuery.isFetching}
          />
        ) : summaryQuery.isPending ? (
          <StatCardSkeleton />
        ) : (
          <StatCardGrid>
            <StatCard
              label="Total work orders"
              value={summary?.totalWorkOrders ?? 0}
              hint="All non-deleted work orders"
              icon={ClipboardList}
            />
            <StatCard
              label="Pending requests"
              value={summary?.pendingRequests ?? 0}
              hint="Requests waiting for review"
              icon={ClipboardCheck}
              tone={summary?.pendingRequests ? "warning" : "default"}
            />
            <StatCard
              label="Awaiting assignment"
              value={summary?.awaitingAssignment ?? 0}
              hint="Work orders needing a technician"
              icon={HardHat}
              tone={summary?.awaitingAssignment ? "warning" : "default"}
            />
            <StatCard
              label="In progress"
              value={summary?.inProgress ?? 0}
              hint="Jobs currently underway"
              icon={Wrench}
            />
          </StatCardGrid>
        )
      ) : null}

      {workOrdersQuery.isError ? (
        <ErrorPanel
          title="Can't load work-order analytics"
          message={getApiErrorMessage(workOrdersQuery.error)}
          onRetry={() => void workOrdersQuery.refetch()}
          isRetrying={workOrdersQuery.isFetching}
        />
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <StatusBarChart
            data={workOrders}
            isLoading={workOrdersQuery.isPending}
          />
          <NeedsAttentionCard items={attention} isLoading={attentionLoading} />
        </div>
      )}
    </section>
  );
}

/** ADMIN — system counters, revenue, work-order status, and top technicians. */
export function AdminDashboard() {
  const summaryQuery = useSummaryAnalytics<AdminAnalyticsSummary>();
  const workOrdersQuery = useWorkOrderAnalytics();
  const revenueQuery = useRevenueAnalytics();
  const performanceQuery = useTechnicianPerformance();
  const summary = summaryQuery.data;

  return (
    <section className="flex flex-col gap-6">
      <DashboardHeader
        title="Overview"
        description="Revenue, work-order throughput, and technician performance."
        links={[
          {
            href: "/admin/applications",
            label: "Review applications",
            icon: UserRoundCheck,
            primary: true,
          },
          { href: "/admin/users", label: "Users", icon: Users },
          { href: "/admin/services", label: "Services", icon: Boxes },
          {
            href: "/admin/audit-logs",
            label: "Audit logs",
            icon: ScrollText,
          },
        ]}
      />

      {summaryQuery.isError ? (
        <ErrorPanel
          title="Can't load system summary"
          message={getApiErrorMessage(summaryQuery.error)}
          onRetry={() => void summaryQuery.refetch()}
          isRetrying={summaryQuery.isFetching}
        />
      ) : summaryQuery.isPending ? (
        <StatCardSkeleton />
      ) : (
        <StatCardGrid>
          <StatCard
            label="Total users"
            value={summary?.totalUsers ?? 0}
            hint="Active and suspended accounts"
            icon={Users}
          />
          <StatCard
            label="Total work orders"
            value={summary?.totalWorkOrders ?? 0}
            hint="All non-deleted work orders"
            icon={ClipboardList}
          />
          <StatCard
            label="Paid invoices"
            value={summary?.totalPaidInvoices ?? 0}
            hint="Invoices settled in full"
            icon={ReceiptText}
            tone={summary?.totalPaidInvoices ? "success" : "default"}
          />
          <StatCard
            label="Pending applications"
            value={summary?.pendingApplications ?? 0}
            hint="Technician applications waiting for review"
            icon={UserRoundSearch}
            tone={summary?.pendingApplications ? "warning" : "default"}
          />
        </StatCardGrid>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-2">
        {revenueQuery.isError ? (
          <ErrorPanel
            title="Can't load revenue analytics"
            message={getApiErrorMessage(revenueQuery.error)}
            onRetry={() => void revenueQuery.refetch()}
            isRetrying={revenueQuery.isFetching}
          />
        ) : (
          <MonthlyRevenueChart
            data={revenueQuery.data}
            isLoading={revenueQuery.isPending}
          />
        )}

        {workOrdersQuery.isError ? (
          <ErrorPanel
            title="Can't load work-order analytics"
            message={getApiErrorMessage(workOrdersQuery.error)}
            onRetry={() => void workOrdersQuery.refetch()}
            isRetrying={workOrdersQuery.isFetching}
          />
        ) : (
          <StatusBarChart
            data={workOrdersQuery.data}
            isLoading={workOrdersQuery.isPending}
          />
        )}
      </div>

      {performanceQuery.isError ? (
        <ErrorPanel
          title="Can't load technician performance"
          message={getApiErrorMessage(performanceQuery.error)}
          onRetry={() => void performanceQuery.refetch()}
          isRetrying={performanceQuery.isFetching}
        />
      ) : (
        <TechnicianPerformanceTable
          technicians={performanceQuery.data}
          isLoading={performanceQuery.isPending}
        />
      )}
    </section>
  );
}
