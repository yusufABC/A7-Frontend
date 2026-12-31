import { cn } from "cn";
import Image from "next/image";

const SIZE_CLASSES = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-16 text-lg",
} as const;

export function getInitials(name: string): string {
  const [first = "", second = ""] = name.trim().split(/\s+/);
  const initials = `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
  return initials || "?";
}

/**
 * Avatar with an initials fallback. Decorative by design: the person's name is
 * always rendered as text beside it, so the image carries no extra meaning.
 */
export function UserAvatar({
  name,
  imageUrl,
  size = "md",
  className,
}: {
  name: string;
  imageUrl?: string | null;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary font-mono font-semibold text-secondary-foreground",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt=""
          fill
          sizes="64px"
          className="object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
