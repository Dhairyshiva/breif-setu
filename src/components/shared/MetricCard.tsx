import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
}) {
  return (
    <Card className="hover:border-stone-300">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">{label}</p>
          <Icon className="h-4 w-4 text-stone-400" />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <p className="text-2xl font-semibold tracking-tight text-stone-900">{value}</p>
          {hint && <p className="text-[11px] font-medium text-teal-700">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
