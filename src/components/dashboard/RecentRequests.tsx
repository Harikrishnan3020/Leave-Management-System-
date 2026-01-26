import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface LeaveRequest {
  id: string;
  type: string;
  startDate: Date;
  endDate: Date;
  status: "pending" | "approved" | "rejected";
  days: number;
}

interface RecentRequestsProps {
  requests: LeaveRequest[];
}

export function RecentRequests({ requests }: RecentRequestsProps) {
  return (
    <div className="bg-card rounded-xl shadow-card overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <h3 className="font-semibold text-foreground">Recent Requests</h3>
      </div>
      <div className="divide-y divide-border">
        {requests.map((request) => (
          <div
            key={request.id}
            className="px-6 py-4 flex items-center justify-between hover:bg-secondary/30 transition-colors"
          >
            <div className="space-y-1">
              <p className="font-medium text-foreground">{request.type}</p>
              <p className="text-sm text-muted-foreground">
                {format(request.startDate, "MMM d")} -{" "}
                {format(request.endDate, "MMM d, yyyy")}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                {request.days} day{request.days > 1 ? "s" : ""}
              </span>
              <Badge variant={request.status}>
                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
