import type {
	ApprovalDecision,
	ApprovalLevel,
	LeaveRequestStatus,
} from "#/generated/prisma/client";

export const statusLabel: Record<LeaveRequestStatus, string> = {
	PENDING_MANAGER: "Menunggu Manager",
	PENDING_HR: "Menunggu HR",
	REVISION: "Perlu Revisi",
	REJECTED: "Ditolak",
	APPROVED: "Disetujui",
	CANCELLED: "Dibatalkan",
};

export const statusClass: Record<LeaveRequestStatus, string> = {
	PENDING_MANAGER:
		"bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
	PENDING_HR:
		"bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
	REVISION:
		"bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
	REJECTED: "bg-destructive/10 text-destructive",
	APPROVED: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
	CANCELLED: "bg-muted text-muted-foreground",
};

export const decisionLabel: Record<ApprovalDecision, string> = {
	APPROVED: "Disetujui",
	REJECTED: "Ditolak",
	REVISION: "Diminta revisi",
};

export const decisionClass: Record<ApprovalDecision, string> = {
	APPROVED: statusClass.APPROVED,
	REJECTED: statusClass.REJECTED,
	REVISION: statusClass.REVISION,
};

export const levelLabel: Record<ApprovalLevel, string> = {
	MANAGER: "Manager",
	HR: "HR",
};
