import { MainLayout } from "@/components/layout/MainLayout";
import { LeaveBalanceCard } from "@/components/dashboard/LeaveBalanceCard";
import { CalendarDays, TrendingUp, Clock } from "lucide-react";

const leaveBalances = [
  { type: "Annual Leave", total: 20, used: 8, color: "teal" as const },
  { type: "Sick Leave", total: 10, used: 3, color: "blue" as const },
  { type: "Personal Leave", total: 5, used: 2, color: "amber" as const },
  { type: "Unpaid Leave", total: 30, used: 0, color: "rose" as const },
];

const yearlyStats = {
  totalEntitlement: 65,
  totalUsed: 13,
  totalRemaining: 52,
  carryForward: 5,
  expiringThisMonth: 0,
};

export default function LeaveBalance() {
  return (
    <MainLayout title="Leave Balance" subtitle="Your leave entitlements and usage">
      <div className="space-y-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card rounded-xl p-6 shadow-card">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <CalendarDays className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Entitlement</p>
                <p className="text-2xl font-bold text-foreground">
                  {yearlyStats.totalEntitlement} days
                </p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl p-6 shadow-card">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-success/10">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Available Balance</p>
                <p className="text-2xl font-bold text-foreground">
                  {yearlyStats.totalRemaining} days
                </p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl p-6 shadow-card">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-warning/10">
                <Clock className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Carry Forward</p>
                <p className="text-2xl font-bold text-foreground">
                  {yearlyStats.carryForward} days
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Leave Type Cards */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Balance by Leave Type
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leaveBalances.map((balance) => (
              <LeaveBalanceCard key={balance.type} {...balance} />
            ))}
          </div>
        </div>

        {/* Policy Info */}
        <div className="bg-accent/30 rounded-xl p-6">
          <h3 className="font-semibold text-foreground mb-3">Leave Policy Highlights</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Annual leave can be carried forward up to 5 days to the next year</li>
            <li>• Sick leave requires a medical certificate for 3+ consecutive days</li>
            <li>• Personal leave must be approved at least 24 hours in advance</li>
            <li>• Unpaid leave is subject to manager approval and HR review</li>
          </ul>
        </div>
      </div>
    </MainLayout>
  );
}
