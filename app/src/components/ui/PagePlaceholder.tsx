interface PagePlaceholderProps {
  title: string;
}

/* Temporary stand-in for screens not yet implemented */
export function PagePlaceholder({ title }: PagePlaceholderProps) {
  return (
    <div className="flex h-[calc(100vh-116px)] flex-col items-center justify-center gap-2 text-center">
      <h1 className="text-2xl font-extrabold tracking-[-0.5px] text-forest-dark">
        {title}
      </h1>
      <p className="text-sm text-text-tertiary">Screen ini akan diimplementasi.</p>
    </div>
  );
}
