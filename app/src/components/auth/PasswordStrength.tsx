import { cn } from "@/lib/cn";

interface PasswordStrengthProps {
  password: string;
}

/* Returns a 0–4 score based on length and character variety */
function scorePassword(pw: string): number {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const labels = ["Lemah", "Cukup", "Baik", "Kuat"];

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const score = scorePassword(password);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-1.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              i < score ? "bg-white-off" : "bg-white-off/15",
            )}
          />
        ))}
      </div>
      {score > 0 && (
        <span className="text-[11px] text-white-off/50">{labels[score - 1]}</span>
      )}
    </div>
  );
}
