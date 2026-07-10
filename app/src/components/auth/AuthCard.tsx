import { cn } from "@/lib/cn";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  width?: number;
  children: React.ReactNode;
}

export function AuthCard({ title, subtitle, width = 420, children }: AuthCardProps) {
  return (
    <div
      className={cn(
        "w-full rounded-[18px] border border-white-off/10 bg-white-off/[0.06] p-8",
        "backdrop-blur-sm",
      )}
      style={{ maxWidth: width }}
    >
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-[-0.5px] text-white-off">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 text-sm text-white-off/50">{subtitle}</p>
        )}
      </div>
      {children}
    </div>
  );
}
