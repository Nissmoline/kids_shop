import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  Icon: LucideIcon;
  label: string;
  value: string;
};

export function MetricCard({ Icon, label, value }: MetricCardProps) {
  return (
    <div className="metric-card">
      <Icon size={22} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
