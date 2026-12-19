import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  compact,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  compact?: boolean;
}) {
  if (compact)
    return (
      <Card className="ws-stat">
        <Icon />
        <p>{label}</p>
        <strong>{value}</strong>
        {hint && <small>{hint}</small>}
      </Card>
    );
  return (
    <Card className="metric-surface h-full hover:border-stone-300">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">{label}</p>
          <Icon className="size-9 p-2 bg-violet-100 text-violet-700 rounded-xl shrink-0" />
        </div>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-2xl font-semibold tracking-tight text-stone-900">{value}</p>
          {hint && <p className="text-[11px] font-medium text-slate-500">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
