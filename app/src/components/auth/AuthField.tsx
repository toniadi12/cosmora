"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";
import type { InputHTMLAttributes } from "react";

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  password?: boolean;
}

export function AuthField({ label, password, className, id, ...props }: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const type = password ? (visible ? "text" : "password") : props.type;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-white-off/70">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          {...props}
          type={type}
          className={cn(
            "h-11 w-full rounded-[8px] border border-white-off/10 bg-white-off/[0.04] px-3.5 text-sm text-white-off placeholder:text-white-off/30",
            "focus:border-white-off/25 focus:outline-none focus:ring-2 focus:ring-white-off/10",
            password && "pr-11",
            className,
          )}
        />
        {password && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white-off/40 transition-colors hover:text-white-off/70"
            aria-label={visible ? "Sembunyikan password" : "Lihat password"}
          >
            {visible ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>
    </div>
  );
}
