/**
 * Approvals Page
 * Manager interface for approving/rejecting leave requests
 */
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { MainLayout } from "@/components/layout/MainLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Check, X, User } from "lucide-react";

interface PendingRequest {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  total_days: number;
  reason: string;
  applied_on: string;
}

const leaveTypeLabels: Record<string, string> = {
  annual: "Annual Leave",
  sick: "Sick Leave",
  personal: "Personal Leave",
  unpaid: "Unpaid Leave",
};

export default function Approvals() {
  const [requests, setRequests] = useState<PendingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<PendingRequest | null>(null);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(null);
  const [remarks, setRemarks] = useState("");
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/pending_leaves`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error);
      }

      setRequests(data.data);
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to fetch pending requests",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (request: PendingRequest, action: "approve" | "reject") => {
    setSelectedRequest(request);
    setActionType(action);
    setRemarks("");
  };

  const confirmAction = async () => {
    if (!selectedRequest || !actionType) return;

    // Validate remarks for rejection
    if (actionType === "reject" && !remarks.trim()) {
      toast({
        title: "Remarks Required",
        description: "Please provide a reason for rejection.",
        variant: "destructive",
      });
      return;
    }

    try {
      setProcessing(true);
      const managerId = parseInt(import.meta.env.VITE_MANAGER_ID || "3");
      const endpoint =
        actionType === "approve" ? "/approve_leave" : "/reject_leave";

      const response = await fetch(`${import.meta.env.VITE_API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          request_id: selectedRequest.id,
          manager_id: managerId,
          remarks: remarks.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error);
      }

      // Remove from list
      setRequests(requests.filter((r) => r.id !== selectedRequest.id));

      toast({
        title: actionType === "approve" ? "Leave Approved" : "Leave Rejected",
        description: `${selectedRequest.user_name}'s ${leaveTypeLabels[selectedRequest.leave_type]
          } request has been ${actionType}d.`,
      });

      setSelectedRequest(null);
      setActionType(null);
      setRemarks("");
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : `Failed to ${actionType} leave`,
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <MainLayout title="Approvals" subtitle="Review pending leave requests">
      <div className="space-y-4">
        {loading ? (
          <div className="bg-card rounded-xl p-12 shadow-card text-center">
            <p className="text-muted-foreground">Loading pending requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-card rounded-xl p-12 shadow-card text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mb-4">
              <Check className="h-8 w-8 text-success" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              All caught up!
            </h3>
            <p className="text-muted-foreground">
              There are no pending leave requests to review.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {requests.map((request) => (
              <div
                key={request.id}
                className="bg-card rounded-xl p-6 shadow-card transition-card hover:shadow-card-hover"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Employee Info */}
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-semibold text-foreground">
                        {request.user_name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {request.user_email}
                      </p>
                      <Badge variant="pending" className="mt-2">
                        {leaveTypeLabels[request.leave_type]}
                      </Badge>
                    </div>
                  </div>

                  {/* Request Details */}
                  <div className="flex-1 md:px-6 space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Duration: </span>
                        <span className="font-medium text-foreground">
                          {format(new Date(request.start_date), "MMM d")} -{" "}
                          {format(new Date(request.end_date), "MMM d, yyyy")}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Days: </span>
                        <span className="font-medium text-foreground">
                          {request.total_days} day{request.total_days > 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted-foreground">Reason: </span>
                      <span className="text-foreground">{request.reason}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Applied on {format(new Date(request.applied_on), "MMM d, yyyy")}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 md:flex-col">
                    <Button
                      size="sm"
                      onClick={() => handleAction(request, "approve")}
                      className="flex-1 md:flex-none"
                      disabled={processing}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAction(request, "reject")}
                      className="flex-1 md:flex-none text-destructive hover:text-destructive hover:bg-destructive/10"
                      disabled={processing}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <Dialog
        open={!!selectedRequest && !!actionType}
        onOpenChange={() => {
          setSelectedRequest(null);
          setActionType(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {actionType === "approve" ? "Approve" : "Reject"} Leave Request
            </DialogTitle>
            <DialogDescription>
              {actionType === "approve"
                ? `Are you sure you want to approve ${selectedRequest?.user_name}'s leave request?`
                : `Please provide a reason for rejecting ${selectedRequest?.user_name}'s leave request.`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="bg-secondary/50 rounded-lg p-4 space-y-2 text-sm">
              <p>
                <strong>Type:</strong> {selectedRequest && leaveTypeLabels[selectedRequest.leave_type]}
              </p>
              <p>
                <strong>Duration:</strong>{" "}
                {selectedRequest &&
                  `${format(new Date(selectedRequest.start_date), "MMM d")} - ${format(
                    new Date(selectedRequest.end_date),
                    "MMM d, yyyy"
                  )}`}
              </p>
              <p>
                <strong>Days:</strong> {selectedRequest?.total_days}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks">
                Remarks {actionType === "reject" && "(required)"}
              </Label>
              <Textarea
                id="remarks"
                placeholder={
                  actionType === "approve"
                    ? "Optional remarks..."
                    : "Please provide a reason for rejection..."
                }
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedRequest(null);
                setActionType(null);
              }}
              disabled={processing}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmAction}
              disabled={(actionType === "reject" && !remarks.trim()) || processing}
              variant={actionType === "reject" ? "destructive" : "default"}
            >
              {processing ? "Processing..." : actionType === "approve" ? "Approve" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
