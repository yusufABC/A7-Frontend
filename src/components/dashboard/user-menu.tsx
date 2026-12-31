"use client";

import { ChevronDown, Loader2, LogOut, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { useLogout } from "@/hooks/auth";
import { getApiErrorMessage } from "@/lib/apiError";
import { type MeUser, ROLE_LABELS } from "@/types";

function getInitials(name: string): string {
  const [first = "", second = ""] = name.trim().split(/\s+/);
  const initials = `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
  return initials || "?";
}

/**
 * Account menu for the topbar. Identity is visible without opening it; the
 * menu repeats name, email, and role, then offers profile and sign-out.
 */
export function UserMenu({ user }: { user: MeUser }) {
  const router = useRouter();
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        toast.add({
          type: "success",
          title: "Signed out",
          description: "Your session cookies were cleared.",
        });
      },
      onError: (error) => {
        toast.add({
          type: "error",
          title: "Can't sign out",
          description: getApiErrorMessage(error),
        });
      },
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="flex h-10 items-center gap-2 rounded-md pr-2 pl-1 text-left transition-colors duration-150 hover:bg-accent max-sm:h-11"
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-secondary font-mono text-xs font-semibold text-secondary-foreground"
        >
          {user.imageUrl ? (
            // biome-ignore lint/performance/noImgElement: avatar hosts are not declared in next.config
            <img
              src={user.imageUrl}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            getInitials(user.name)
          )}
        </span>

        <span className="hidden min-w-0 flex-col leading-tight sm:flex">
          <span className="max-w-[16ch] truncate text-sm font-medium text-foreground">
            {user.name}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            {ROLE_LABELS[user.role]}
          </span>
        </span>

        <ChevronDown
          aria-hidden="true"
          className="hidden size-4 shrink-0 text-muted-foreground sm:block"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-64">
        <div className="px-2.5 pt-1.5 pb-2">
          <p className="truncate text-sm font-medium text-foreground">
            {user.name}
          </p>
          <p className="truncate font-mono text-xs text-muted-foreground">
            {user.email}
          </p>
          <Badge variant="outline" className="mt-2">
            {ROLE_LABELS[user.role]}
          </Badge>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => router.push("/settings/profile")}>
          <UserRound aria-hidden="true" />
          Profile
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          className="text-signal-danger data-highlighted:bg-signal-danger-surface data-highlighted:text-signal-danger"
        >
          {logoutMutation.isPending ? (
            <Loader2 aria-hidden="true" className="animate-spin" />
          ) : (
            <LogOut aria-hidden="true" />
          )}
          {logoutMutation.isPending ? "Signing out" : "Log out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
