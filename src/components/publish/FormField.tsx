export const inputClass =
  "w-full h-14 px-5 rounded-full bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text transition-colors";

export default function FormField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[13px] font-bold tracking-[1px] uppercase text-faint">{label}</span>
      {children}
      {hint && <span className="text-sm text-muted">{hint}</span>}
    </label>
  );
}
