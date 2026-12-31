import { Star } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatRating } from "@/lib/format";
import type { TechnicianPerformance } from "@/types";

const TOP_TECHNICIAN_LIMIT = 5;
const LOADING_ROWS = ["a", "b", "c", "d", "e"] as const;

function rankTechnicians(
  technicians: TechnicianPerformance[],
): TechnicianPerformance[] {
  return [...technicians]
    .sort(
      (a, b) =>
        b.completedJobs - a.completedJobs ||
        b.averageRating - a.averageRating ||
        (a.name ?? "").localeCompare(b.name ?? ""),
    )
    .slice(0, TOP_TECHNICIAN_LIMIT);
}

/** Top technicians ranked by completed jobs. */
export function TechnicianPerformanceTable({
  technicians,
  isLoading,
}: {
  technicians: TechnicianPerformance[] | undefined;
  isLoading: boolean;
}) {
  const rows = rankTechnicians(technicians ?? []);

  return (
    <section
      aria-labelledby="technician-performance-heading"
      className="overflow-hidden rounded-lg border border-border bg-surface"
    >
      <div className="border-b border-border px-5 py-4">
        <h2
          id="technician-performance-heading"
          className="text-sm font-semibold text-foreground"
        >
          Top technicians
        </h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Ranked by completed jobs. Showing up to {TOP_TECHNICIAN_LIMIT}.
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">Rank</TableHead>
            <TableHead>Technician</TableHead>
            <TableHead className="text-right">Completed jobs</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead className="text-right">Reviews</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            LOADING_ROWS.map((row) => (
              <TableRow key={row}>
                {["rank", "name", "jobs", "rating", "reviews"].map((cell) => (
                  <TableCell key={cell}>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center">
                <p className="font-medium text-foreground">
                  No technician data yet
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Performance appears once technicians start completing jobs.
                </p>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((technician, index) => (
              <TableRow key={technician.technicianId}>
                <TableCell className="font-mono text-xs tabular-nums text-muted-foreground">
                  {index + 1}
                </TableCell>
                <TableCell>
                  <p className="font-medium text-foreground">
                    {technician.name ?? "Unnamed technician"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {technician.professionalTitle}
                    {technician.email ? ` · ${technician.email}` : ""}
                  </p>
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums text-foreground">
                  {technician.completedJobs.toLocaleString("en-BD")}
                </TableCell>
                <TableCell>
                  {technician.totalReviews === 0 ? (
                    <span className="text-xs text-muted-foreground">
                      No ratings
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-mono text-sm tabular-nums text-foreground">
                      <Star
                        aria-hidden="true"
                        className="size-3.5 text-signal-warning"
                      />
                      {formatRating(technician.averageRating)}
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums text-muted-foreground">
                  {technician.totalReviews.toLocaleString("en-BD")}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </section>
  );
}
