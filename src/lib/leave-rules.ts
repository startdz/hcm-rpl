import type { LeaveStatus } from "#/schemas/schema.leave-request";

// Sementara berbasis nama jenis cuti (sama seperti seed).
// Idealnya nanti kolom `applicable_gender` di LeaveType.
const FEMALE_ONLY = ["cuti melahirkan"];

export const isLeaveTypeApplicable = (
	name: string,
	gender: "MALE" | "FEMALE",
) => gender === "FEMALE" || !FEMALE_ONLY.includes(name.trim().toLowerCase());

// status yang "menahan" jatah
export const PENDING_STATUSES: LeaveStatus[] = [
	"PENDING_MANAGER",
	"PENDING_HR",
	"REVISION",
];
// status yang dianggap memakai tanggal tersebut
export const ACTIVE_STATUSES: LeaveStatus[] = [...PENDING_STATUSES, "APPROVED"];
