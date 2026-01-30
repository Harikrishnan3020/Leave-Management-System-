/**
 * Dashboard Page
 * Main landing page showing stats and recent activity
 */
import { useState, useEffect } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { LeaveBalanceCard } from "@/components/dashboard/LeaveBalanceCard";
import { RecentRequests } from "@/components/dashboard/RecentRequests";
import { CalendarDays, Clock, CheckCircle2, XCircle } from "lucide-react";

const leaveBalances = [
  { type: "Annual Leave", total: 20, used: 8, color: "teal" as const },
  { type: "Sick Leave", total: 10, used: 3, color: "blue" as const },
  { type: "Personal Leave", total: 5, used: 2, color: "amber" as const },
  { type: "Unpaid Leave", total: 30, used: 0, color: "rose" as const },
];

const recentRequests = [
  {
    id: "1",
    type: "Annual Leave",
    startDate: new Date(2026, 1, 10),
    endDate: new Date(2026, 1, 14),
    status: "approved" as const,
    days: 5,
  },
  {
    id: "2",
    type: "Sick Leave",
    startDate: new Date(2026, 0, 28),
    endDate: new Date(2026, 0, 29),
    status: "approved" as const,
    days: 2,
  },
  {
    id: "3",
    type: "Personal Leave",
    startDate: new Date(2026, 2, 5),
    endDate: new Date(2026, 2, 5),
    status: "pending" as const,
    days: 1,
  },
];

export default function Dashboard() {
  const [userName, setUserName] = useState("User");

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      try {
        const userData = JSON.parse(user);
        setUserName(userData.name);
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, []);

  return (
    <MainLayout title="Dashboard" subtitle={`Welcome back, ${userName}!`}>
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Leave Days"
            value={65}
            subtitle="Available this year"
            icon={CalendarDays}
            variant="primary"
          />
          <StatsCard
            title="Pending Requests"
            value={2}
            subtitle="Awaiting approval"
            icon={Clock}
            variant="warning"
          />
          <StatsCard
            title="Approved"
            value={12}
            subtitle="This year"
            icon={CheckCircle2}
            variant="success"
          />
          <StatsCard
            title="Rejected"
            value={1}
            subtitle="This year"
            icon={XCircle}
          />
        </div>

        {/* Leave Balance Cards */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Leave Balance Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {leaveBalances.map((balance) => (
              <LeaveBalanceCard key={balance.type} {...balance} />
            ))}
          </div>
        </div>

        {/* Recent Requests */}
        <RecentRequests requests={recentRequests} />
      </div>
    </MainLayout>
  );
}
