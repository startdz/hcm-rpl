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

// Jenis cuti yang tidak boleh bertepatan antar STAFF di department yang sama.
// Sementara berbasis nama, sama seperti aturan gender di atas.
const EXCLUSIVE_TYPES = ["cuti tahunan"];

export const isExclusiveLeaveType = (name: string) =>
	EXCLUSIVE_TYPES.includes(name.trim().toLowerCase());
