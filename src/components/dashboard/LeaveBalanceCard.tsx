import { cn } from "@/lib/utils";

interface LeaveBalanceCardProps {
  type: string;
  total: number;
  used: number;
  color: "teal" | "blue" | "amber" | "rose";
}

const colorStyles = {
  teal: {
    bg: "bg-primary/5",
    progress: "bg-primary",
    text: "text-primary",
  },
  blue: {
    bg: "bg-blue-50",
    progress: "bg-blue-500",
    text: "text-blue-600",
  },
  amber: {
    bg: "bg-amber-50",
    progress: "bg-amber-500",
    text: "text-amber-600",
  },
  rose: {
    bg: "bg-rose-50",
    progress: "bg-rose-500",
    text: "text-rose-600",
  },
};

export function LeaveBalanceCard({
  type,
  total,
  used,
  color,
}: LeaveBalanceCardProps) {
  const remaining = total - used;
  const percentage = (used / total) * 100;
  const styles = colorStyles[color];

  return (
    <div className="bg-card rounded-xl p-6 shadow-card transition-card hover:shadow-card-hover">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-foreground">{type}</h3>
        <span className={cn("text-2xl font-bold", styles.text)}>
          {remaining}
        </span>
      </div>

      <div className="space-y-3">
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className={cn("h-full rounded-full transition-all duration-500", styles.progress)}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex justify-between text-sm">
          <div>
            <span className="text-muted-foreground">Used: </span>
            <span className="font-medium text-foreground">{used}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Total: </span>
            <span className="font-medium text-foreground">{total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
