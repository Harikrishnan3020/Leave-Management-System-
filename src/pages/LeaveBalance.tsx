/**
 * Leave Balance Page
 * Displays annual, sick, personal, and unpaid leave balances
 */
import { useState, useEffect } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { LeaveBalanceCard } from "@/components/dashboard/LeaveBalanceCard";
import { CalendarDays, TrendingUp, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface LeaveBalanceData {
  annual: { total: number; used: number; remaining: number };
  sick: { total: number; used: number; remaining: number };
  personal: { total: number; used: number; remaining: number };
  unpaid: { total: number; used: number; remaining: number };
}

export default function LeaveBalance() {
  const [balanceData, setBalanceData] = useState<LeaveBalanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      setLoading(true);
      const userId = parseInt(import.meta.env.VITE_USER_ID || "1");
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/leave_balance/${userId}`
      );
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error);
      }

      setBalanceData(data.data);
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to fetch leave balance",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals
  const totalEntitlement = balanceData
    ? balanceData.annual.total +
    balanceData.sick.total +
    balanceData.personal.total +
    balanceData.unpaid.total
    : 0;

  const totalUsed = balanceData
    ? balanceData.annual.used +
    balanceData.sick.used +
    balanceData.personal.used +
    balanceData.unpaid.used
    : 0;

  const totalRemaining = totalEntitlement - totalUsed;

  // Map API data to UI format
  const leaveBalances = balanceData
    ? [
      {
        type: "Annual Leave",
        total: balanceData.annual.total,
        used: balanceData.annual.used,
        color: "teal" as const,
      },
      {
        type: "Sick Leave",
        total: balanceData.sick.total,
        used: balanceData.sick.used,
        color: "blue" as const,
      },
      {
        type: "Personal Leave",
        total: balanceData.personal.total,
        used: balanceData.personal.used,
        color: "amber" as const,
      },
      {
        type: "Unpaid Leave",
        total: balanceData.unpaid.total,
        used: balanceData.unpaid.used,
        color: "rose" as const,
      },
    ]
    : [];

  if (loading) {
    return (
      <MainLayout title="Leave Balance" subtitle="Your leave entitlements and usage">
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading balance...</p>
        </div>
      </MainLayout>
    );
  }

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
                  {totalEntitlement} days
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
                  {totalRemaining} days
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
                <p className="text-sm text-muted-foreground">Used This Year</p>
                <p className="text-2xl font-bold text-foreground">
                  {totalUsed} days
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
