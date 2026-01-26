import { useState } from "react";
import { format } from "date-fns";
import { MainLayout } from "@/components/layout/MainLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowUpDown, Filter } from "lucide-react";

interface LeaveRecord {
  id: string;
  type: string;
  startDate: Date;
  endDate: Date;
  days: number;
  status: "pending" | "approved" | "rejected";
  appliedOn: Date;
  approvedBy?: string;
}

const leaveRecords: LeaveRecord[] = [
  {
    id: "1",
    type: "Annual Leave",
    startDate: new Date(2026, 1, 10),
    endDate: new Date(2026, 1, 14),
    days: 5,
    status: "approved",
    appliedOn: new Date(2026, 1, 1),
    approvedBy: "Sarah Manager",
  },
  {
    id: "2",
    type: "Sick Leave",
    startDate: new Date(2026, 0, 28),
    endDate: new Date(2026, 0, 29),
    days: 2,
    status: "approved",
    appliedOn: new Date(2026, 0, 27),
    approvedBy: "Sarah Manager",
  },
  {
    id: "3",
    type: "Personal Leave",
    startDate: new Date(2026, 2, 5),
    endDate: new Date(2026, 2, 5),
    days: 1,
    status: "pending",
    appliedOn: new Date(2026, 1, 25),
  },
  {
    id: "4",
    type: "Annual Leave",
    startDate: new Date(2025, 11, 23),
    endDate: new Date(2025, 11, 27),
    days: 5,
    status: "approved",
    appliedOn: new Date(2025, 11, 15),
    approvedBy: "Sarah Manager",
  },
  {
    id: "5",
    type: "Personal Leave",
    startDate: new Date(2025, 10, 15),
    endDate: new Date(2025, 10, 15),
    days: 1,
    status: "rejected",
    appliedOn: new Date(2025, 10, 10),
    approvedBy: "Sarah Manager",
  },
];

export default function LeaveHistory() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "days">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const filteredRecords = leaveRecords
    .filter((record) => {
      if (statusFilter !== "all" && record.status !== statusFilter) return false;
      if (typeFilter !== "all" && record.type !== typeFilter) return false;
      return true;
    })
    .sort((a, b) => {
      const multiplier = sortOrder === "asc" ? 1 : -1;
      if (sortBy === "date") {
        return (a.startDate.getTime() - b.startDate.getTime()) * multiplier;
      }
      return (a.days - b.days) * multiplier;
    });

  const toggleSort = (field: "date" | "days") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  return (
    <MainLayout title="Leave History" subtitle="View all your leave requests">
      <div className="space-y-4">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Filter:</span>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="bg-popover">
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Leave Type" />
            </SelectTrigger>
            <SelectContent className="bg-popover">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="Annual Leave">Annual Leave</SelectItem>
              <SelectItem value="Sick Leave">Sick Leave</SelectItem>
              <SelectItem value="Personal Leave">Personal Leave</SelectItem>
              <SelectItem value="Unpaid Leave">Unpaid Leave</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Leave Type</TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleSort("date")}
                    className="-ml-3"
                  >
                    Duration
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleSort("days")}
                    className="-ml-3"
                  >
                    Days
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead>Applied On</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Approved By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{record.type}</TableCell>
                  <TableCell>
                    {format(record.startDate, "MMM d")} -{" "}
                    {format(record.endDate, "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>{record.days}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(record.appliedOn, "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <Badge variant={record.status}>
                      {record.status.charAt(0).toUpperCase() +
                        record.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {record.approvedBy || "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredRecords.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No leave records found.</p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
