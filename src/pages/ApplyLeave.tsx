/**
 * Apply Leave Page
 * Form for submitting new leave requests
 */
import { useState } from "react";
import { format, differenceInDays } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const leaveTypes = [
  { value: "annual", label: "Annual Leave", available: 12 },
  { value: "sick", label: "Sick Leave", available: 7 },
  { value: "personal", label: "Personal Leave", available: 3 },
  { value: "unpaid", label: "Unpaid Leave", available: 30 },
];

export default function ApplyLeave() {
  const [leaveType, setLeaveType] = useState("");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [reason, setReason] = useState("");
  const { toast } = useToast();

  const selectedLeaveType = leaveTypes.find((t) => t.value === leaveType);
  const leaveDays =
    startDate && endDate ? differenceInDays(endDate, startDate) + 1 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveType || !startDate || !endDate || !reason) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Get user ID from environment variable (in production, use authentication)
      const userId = parseInt(import.meta.env.VITE_USER_ID || "1");

      // Format dates for API
      const formatDate = (date: Date) => format(date, "yyyy-MM-dd");

      // Call backend API
      const response = await fetch(`${import.meta.env.VITE_API_URL}/apply_leave`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          leave_type: leaveType,
          start_date: formatDate(startDate),
          end_date: formatDate(endDate),
          reason: reason,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to submit leave request");
      }

      toast({
        title: "Leave Request Submitted",
        description: `Your ${selectedLeaveType?.label} request for ${leaveDays} day(s) has been submitted for approval.`,
      });

      // Reset form
      setLeaveType("");
      setStartDate(undefined);
      setEndDate(undefined);
      setReason("");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit leave request",
        variant: "destructive",
      });
    }
  };

  return (
    <MainLayout title="Apply Leave" subtitle="Submit a new leave request">
      <div className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-card rounded-xl p-6 shadow-card space-y-6">
            {/* Leave Type */}
            <div className="space-y-2">
              <Label htmlFor="leave-type">Leave Type</Label>
              <Select value={leaveType} onValueChange={setLeaveType}>
                <SelectTrigger id="leave-type" className="w-full">
                  <SelectValue placeholder="Select leave type" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {leaveTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center justify-between w-full gap-8">
                        <span>{type.label}</span>
                        <span className="text-muted-foreground text-sm">
                          {type.available} days available
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-popover" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                      className="pointer-events-auto"
                      disabled={(date) => date < new Date()}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>End Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !endDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-popover" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                      className="pointer-events-auto"
                      disabled={(date) =>
                        date < new Date() || (startDate && date < startDate)
                      }
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Summary */}
            {leaveDays > 0 && (
              <div className="bg-accent/50 rounded-lg p-4">
                <p className="text-sm text-accent-foreground">
                  <strong>Duration:</strong> {leaveDays} day
                  {leaveDays > 1 ? "s" : ""}
                  {selectedLeaveType && (
                    <span className="ml-2 text-muted-foreground">
                      ({selectedLeaveType.available - leaveDays} days remaining
                      after approval)
                    </span>
                  )}
                </p>
              </div>
            )}

            {/* Reason */}
            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                placeholder="Please provide a reason for your leave request..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-3">
            <Button type="submit" className="flex-1">
              Submit Request
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setLeaveType("");
                setStartDate(undefined);
                setEndDate(undefined);
                setReason("");
              }}
            >
              Clear
            </Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
