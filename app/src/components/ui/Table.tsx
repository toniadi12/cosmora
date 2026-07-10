import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: "left" | "right";
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  className?: string;
}

export function Table<T>({ columns, data, rowKey, className }: TableProps<T>) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-[14px] border border-border-mid bg-white-off",
        className,
      )}
    >
      <table className="w-full min-w-[560px] border-collapse">
        <thead>
          <tr className="bg-surface-light">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  "px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.5px] text-text-tertiary",
                  col.align === "right" ? "text-right" : "text-left",
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={rowKey(row)}
              className="border-b border-border-light transition-colors last:border-0 hover:bg-surface-light"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    "px-5 py-3.5 text-sm text-forest-dark",
                    col.align === "right" ? "text-right" : "text-left",
                  )}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
