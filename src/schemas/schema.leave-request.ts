import z from "zod";

export const LEAVE_STATUSES = [
	"PENDING_MANAGER",
	"PENDING_HR",
	"REVISION",
	"REJECTED",
	"APPROVED",
	"CANCELLED",
] as const;

export type LeaveStatus = (typeof LEAVE_STATUSES)[number];

export const LEAVE_STATUS_LABEL: Record<LeaveStatus, string> = {
	PENDING_MANAGER: "Menunggu Manager",
	PENDING_HR: "Menunggu HR",
	REVISION: "Perlu Revisi",
	REJECTED: "Ditolak",
	APPROVED: "Disetujui",
	CANCELLED: "Dibatalkan",
};

export const APPROVAL_LEVEL_LABEL = { MANAGER: "Manager", HR: "HR" } as const;

export const APPROVAL_DECISION_LABEL = {
	APPROVED: "Menyetujui",
	REJECTED: "Menolak",
	REVISION: "Meminta revisi",
} as const;

export const LEAVE_REQUEST_PAGE_SIZE = 20;

const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

// dipakai untuk search param URL sekaligus validator server function
export const LeaveRequestFilterSchema = z.object({
	status: z.enum(LEAVE_STATUSES).optional(),
	department_id: z.uuid().optional(),
	leave_type_id: z.uuid().optional(),
	date_from: dateOnly.optional(),
	date_to: dateOnly.optional(),
	q: z.string().trim().max(100).optional(),
	page: z.number().int().min(1).optional(),
});

export const LeaveRequestIdSchema = z.object({ id: z.uuid() });

export type LeaveRequestFilter = z.infer<typeof LeaveRequestFilterSchema>;
