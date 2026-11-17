import { TimesheetStatus } from '@prisma/client';

export interface TimesheetDto {
  id: string;
  organizationId: string;
  employeeId: string;
  weekStartDate: Date;
  weekEndDate: Date;
  status: TimesheetStatus;
  submittedAt: Date | null;
  approvedAt: Date | null;
  approvedBy: string | null;
  createdAt: Date;
  employee?: {
    id: string;
    employeeCode: string;
    user: { firstName: string; lastName: string; email: string };
  };
  approver?: {
    id: string;
    employeeCode: string;
    user: { firstName: string; lastName: string; email: string };
  } | null;
  entries?: TimesheetEntryDto[];
  totalHoursWorked?: number;
  totalBillableHours?: number;
}

export interface TimesheetEntryDto {
  id: string;
  timesheetId: string;
  projectId: string;
  taskId: string | null;
  workDate: Date;
  hoursWorked: number;
  billableHours: number;
  description: string | null;
  createdAt: Date;
  project?: { id: string; name: string; code: string };
  task?: { id: string; title: string; status: string } | null;
}

export interface CreateTimesheetInput {
  employeeId?: string;
  weekStartDate: string | Date;
  weekEndDate: string | Date;
  entries?: Array<{
    projectId: string;
    taskId?: string;
    workDate: string | Date;
    hoursWorked: number;
    billableHours?: number;
    description?: string;
  }>;
}

export interface AddTimesheetEntryInput {
  projectId: string;
  taskId?: string;
  workDate: string | Date;
  hoursWorked: number;
  billableHours?: number;
  description?: string;
}

export interface ApproveTimesheetInput {
  approved: boolean; // true = APPROVED, false = REJECTED
  rejectionReason?: string;
}

export interface ListTimesheetsQuery {
  page?: number;
  limit?: number;
  employeeId?: string;
  status?: TimesheetStatus;
  startDate?: string;
  endDate?: string;
}
