import { cn } from "@/lib/cn";
import { avatarBgs } from "@/lib/tokens";

interface AvatarProps {
  name: string;
  size?: number;
  shape?: "circle" | "square";
  className?: string;
}

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/* Deterministic color pick so the same name always maps to the same background */
function bgForName(name: string) {
  const sum = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return avatarBgs[sum % avatarBgs.length];
}

export function Avatar({ name, size = 36, shape = "circle", className }: AvatarProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center font-bold text-white-off",
        shape === "circle" ? "rounded-full" : "rounded-[8px]",
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.3,
        backgroundColor: bgForName(name),
      }}
    >
      {initials(name)}
    </div>
  );
}
