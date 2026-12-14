import { prisma } from "#/db";
import type { Prisma } from "#/generated/prisma/client";
import { AppError } from "#/lib/app-error";
import type { AuthUser } from "#/lib/auth.server";
import { todayJakarta } from "#/lib/date.server";
import { countWorkingDays, toUtcDate } from "#/lib/leave-days";
import {
	ACTIVE_STATUSES,
	isExclusiveLeaveType,
	isLeaveTypeApplicable,
	PENDING_STATUSES,
} from "#/lib/leave-rules";
import type { LeaveStatus } from "#/schemas/schema.leave-request";
import type {
	LeaveRequestCreateInput,
	LeaveRequestResubmitInput,
} from "#/schemas/schema.my-leave";

type Db = Prisma.TransactionClient;
type Gender = "MALE" | "FEMALE";
type Self = { id: string; gender: Gender };

const fullName = (e: { first_name: string; last_name: string | null }) =>
	[e.first_name, e.last_name].filter(Boolean).join(" ");

export type SubmitLeaveResult =
	| { ok: true; id: string; status: LeaveStatus }
	| { ok: false; reason: "DATE_TAKEN"; message: string };

// Bukan error sistem: diubah jadi hasil `ok: false` agar klien menampilkan AlertDialog
class DateTakenError extends Error {}

const dateFmt = new Intl.DateTimeFormat("id-ID", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC",
});

// Satu pengajuan per department pada satu waktu, supaya "siapa cepat dia dapat"
// tetap benar walau dua orang menekan Ajukan bersamaan.
const lockDepartment = (db: Db, departmentId: string) =>
	db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${departmentId}::text))`;

const yearRange = (year: number) => ({
	gte: new Date(Date.UTC(year, 0, 1)),
	lte: new Date(Date.UTC(year, 11, 31)),
});

const getSelf = async (user: AuthUser): Promise<Self> => {
	const e = await prisma.employee.findUnique({
		where: { id: user.employee_id },
		select: { id: true, gender: true },
	});
	if (!e) throw new AppError("NOT_FOUND", "Data karyawan tidak ditemukan", 404);
	return e;
};

// Membuat jatah tahun tsb untuk semua jenis cuti aktif yang berlaku. Aman dipanggil berulang.
const ensureBalances = async (
	db: Db,
	employeeId: string,
	gender: Gender,
	year: number,
) => {
	const types = await db.leaveType.findMany({
		where: { is_active: true },
		select: { id: true, name: true, quota_per_year: true },
	});

	await db.leaveBalance.createMany({
		data: types
			.filter((t) => isLeaveTypeApplicable(t.name, gender))
			.map((t) => ({
				employee_id: employeeId,
				leave_type_id: t.id,
				year,
				quota: t.quota_per_year,
			})),
		skipDuplicates: true,
	});
};

// ───────────── Jatah ─────────────

export const getMyBalancesRepoFn = async (
	user: AuthUser,
	requestedYear?: number,
) => {
	const self = await getSelf(user);
	const currentYear = todayJakarta().getUTCFullYear();
	const year = requestedYear ?? currentYear;

	if (year === currentYear) {
		await ensureBalances(prisma, self.id, self.gender, year);
	}

	const [balances, pending, years] = await Promise.all([
		prisma.leaveBalance.findMany({
			where: { employee_id: self.id, year },
			orderBy: { leave_type: { name: "asc" } },
			select: {
				leave_type_id: true,
				quota: true,
				used_days: true,
				leave_type: { select: { name: true, is_active: true } },
			},
		}),
		prisma.leaveRequest.groupBy({
			by: ["leave_type_id"],
			where: {
				employee_id: self.id,
				status: { in: PENDING_STATUSES },
				start_date: yearRange(year),
			},
			_sum: { total_days: true },
		}),
		prisma.leaveBalance.findMany({
			where: { employee_id: self.id },
			distinct: ["year"],
			select: { year: true },
		}),
	]);

	const pendingMap = new Map(
		pending.map((p) => [p.leave_type_id, p._sum.total_days ?? 0]),
	);

	return {
		year,
		available_years: Array.from(
			new Set([currentYear, year, ...years.map((y) => y.year)]),
		).sort((a, b) => b - a),
		balances: balances.map((b) => {
			const waiting = pendingMap.get(b.leave_type_id) ?? 0;
			return {
				leave_type_id: b.leave_type_id,
				leave_type: b.leave_type.name,
				is_active: b.leave_type.is_active,
				quota: b.quota,
				used: b.used_days,
				pending: waiting,
				available: b.quota - b.used_days - waiting,
			};
		}),
	};
};

// ───────────── Validasi pengajuan (dipakai ajukan & ajukan ulang) ─────────────

const validateRequest = async (
	db: Db,
	user: AuthUser,
	self: Self,
	v: { leave_type_id: string; start_date: string; end_date: string },
	excludeId?: string,
) => {
	const start = toUtcDate(v.start_date);
	const end = toUtcDate(v.end_date);

	if (start < todayJakarta()) {
		throw new AppError(
			"VALIDATION",
			"Tanggal mulai tidak boleh sebelum hari ini",
			422,
		);
	}
	if (start.getUTCFullYear() !== end.getUTCFullYear()) {
		throw new AppError(
			"VALIDATION",
			"Cuti tidak boleh melintasi pergantian tahun. Ajukan terpisah per tahun.",
			422,
		);
	}

	const total_days = countWorkingDays(v.start_date, v.end_date);
	if (total_days < 1) {
		throw new AppError(
			"VALIDATION",
			"Rentang tanggal tidak memuat hari kerja (Senin-Jumat)",
			422,
		);
	}

	const leaveType = await db.leaveType.findUnique({
		where: { id: v.leave_type_id },
		select: { id: true, name: true, is_active: true },
	});
	if (
		!leaveType ||
		!leaveType.is_active ||
		!isLeaveTypeApplicable(leaveType.name, self.gender)
	) {
		throw new AppError(
			"NOT_FOUND",
			"Jenis cuti tidak tersedia untuk Anda",
			404,
		);
	}

	// jatah
	const year = start.getUTCFullYear();
	await ensureBalances(db, self.id, self.gender, year);

	const balance = await db.leaveBalance.findUnique({
		where: {
			employee_id_leave_type_id_year: {
				employee_id: self.id,
				leave_type_id: v.leave_type_id,
				year,
			},
		},
	});
	if (!balance) {
		throw new AppError("NOT_FOUND", "Jatah cuti tidak tersedia", 404);
	}

	const reserved = await db.leaveRequest.aggregate({
		_sum: { total_days: true },
		where: {
			employee_id: self.id,
			leave_type_id: v.leave_type_id,
			status: { in: PENDING_STATUSES },
			start_date: yearRange(year),
			...(excludeId ? { id: { not: excludeId } } : {}),
		},
	});
	const available =
		balance.quota - balance.used_days - (reserved._sum.total_days ?? 0);

	if (total_days > available) {
		throw new AppError(
			"CONFLICT",
			`Sisa jatah ${leaveType.name} tidak cukup: tersedia ${available} hari, diajukan ${total_days} hari`,
			409,
		);
	}

	// tidak boleh bertumpuk dengan pengajuan sendiri yang masih aktif
	const own = await db.leaveRequest.findFirst({
		where: {
			employee_id: self.id,
			status: { in: ACTIVE_STATUSES },
			start_date: { lte: end },
			end_date: { gte: start },
			...(excludeId ? { id: { not: excludeId } } : {}),
		},
		select: { id: true },
	});
	if (own) {
		throw new AppError(
			"CONFLICT",
			"Anda sudah memiliki pengajuan cuti pada tanggal tersebut",
			409,
		);
	}

	// STAFF: Cuti Tahunan tidak boleh bertepatan dengan rekan satu department.
	// Pengajuan yang masih menahan: menunggu, revisi, disetujui (ditolak/dibatalkan tidak).
	if (user.role === "STAFF" && isExclusiveLeaveType(leaveType.name)) {
		const taken = await db.leaveRequest.findFirst({
			where: {
				leave_type_id: v.leave_type_id,
				status: { in: ACTIVE_STATUSES },
				employee_id: { not: self.id },
				employee: {
					department_id: user.department_id,
					user: { role: "STAFF" },
				},
				start_date: { lte: end },
				end_date: { gte: start },
			},
			orderBy: { created_at: "asc" },
			select: { start_date: true, end_date: true },
		});

		if (taken) {
			throw new DateTakenError(
				`${leaveType.name} untuk periode ${dateFmt.format(taken.start_date)} – ${dateFmt.format(taken.end_date)} sudah diajukan oleh rekan satu department Anda dan bertepatan dengan tanggal pilihan Anda. Silakan pilih tanggal lain. Tanggal itu dapat diajukan lagi jika pengajuan tersebut ditolak atau dibatalkan.`,
			);
		}
	}

	// MANAGER: tidak boleh bentrok dengan manager lain di department yang sama
	if (user.role === "MANAGER") {
		const clash = await db.leaveRequest.findFirst({
			where: {
				status: { in: ["PENDING_HR", "APPROVED"] },
				employee_id: { not: self.id },
				employee: {
					department_id: user.department_id,
					user: { role: "MANAGER", is_active: true },
				},
				start_date: { lte: end },
				end_date: { gte: start },
			},
			select: { employee: { select: { first_name: true, last_name: true } } },
		});
		if (clash) {
			throw new AppError(
				"CONFLICT",
				`Bentrok dengan cuti manager lain (${fullName(clash.employee)}). Pilih tanggal lain.`,
				409,
			);
		}
	}

	return { start, end, total_days };
};

// ───────────── Ajukan, ajukan ulang, batalkan ─────────────

export const createMyLeaveRequestRepoFn = async (
	values: LeaveRequestCreateInput,
	user: AuthUser,
): Promise<SubmitLeaveResult> => {
	const self = await getSelf(user);

	try {
		return await prisma.$transaction(async (tx) => {
			await lockDepartment(tx, user.department_id);
			const { start, end, total_days } = await validateRequest(
				tx,
				user,
				self,
				values,
			);

			const created = await tx.leaveRequest.create({
				data: {
					employee_id: self.id,
					leave_type_id: values.leave_type_id,
					start_date: start,
					end_date: end,
					total_days,
					reason: values.reason,
					// manager: satu tahap, langsung ke HR
					status: user.role === "MANAGER" ? "PENDING_HR" : "PENDING_MANAGER",
				},
				select: { id: true, status: true },
			});

			return { ok: true as const, ...created };
		});
	} catch (e) {
		if (e instanceof DateTakenError) {
			return { ok: false, reason: "DATE_TAKEN", message: e.message };
		}
		throw e;
	}
};

export const resubmitMyLeaveRequestRepoFn = async (
	values: LeaveRequestResubmitInput,
	user: AuthUser,
): Promise<SubmitLeaveResult> => {
	const self = await getSelf(user);

	const current = await prisma.leaveRequest.findFirst({
		where: { id: values.id, employee_id: self.id },
		select: { status: true },
	});
	if (!current)
		throw new AppError("NOT_FOUND", "Pengajuan tidak ditemukan", 404);
	if (current.status !== "REVISION") {
		throw new AppError(
			"CONFLICT",
			"Hanya pengajuan yang diminta revisi yang dapat diperbaiki",
			409,
		);
	}

	try {
		return await prisma.$transaction(async (tx) => {
			await lockDepartment(tx, user.department_id);
			const { start, end, total_days } = await validateRequest(
				tx,
				user,
				self,
				values,
				values.id,
			);

			// riwayat keputusan lama tetap tersimpan; kembali ke antrean manager
			const { count } = await tx.leaveRequest.updateMany({
				where: { id: values.id, employee_id: self.id, status: "REVISION" },
				data: {
					leave_type_id: values.leave_type_id,
					start_date: start,
					end_date: end,
					total_days,
					reason: values.reason,
					status: "PENDING_MANAGER",
				},
			});
			if (count === 0) {
				throw new AppError(
					"CONFLICT",
					"Pengajuan sudah berubah, muat ulang halaman",
					409,
				);
			}

			return {
				ok: true as const,
				id: values.id,
				status: "PENDING_MANAGER" as const,
			};
		});
	} catch (e) {
		if (e instanceof DateTakenError) {
			return { ok: false, reason: "DATE_TAKEN", message: e.message };
		}
		throw e;
	}
};

export const cancelMyLeaveRequestRepoFn = async (
	id: string,
	user: AuthUser,
) => {
	const { count } = await prisma.leaveRequest.updateMany({
		where: {
			id,
			employee_id: user.employee_id, // hanya milik sendiri
			status: { in: PENDING_STATUSES },
		},
		data: { status: "CANCELLED" },
	});

	if (count === 0) {
		const exists = await prisma.leaveRequest.findFirst({
			where: { id, employee_id: user.employee_id },
			select: { id: true },
		});
		if (!exists)
			throw new AppError("NOT_FOUND", "Pengajuan tidak ditemukan", 404);
		throw new AppError(
			"CONFLICT",
			"Pengajuan ini sudah diproses dan tidak dapat dibatalkan",
			409,
		);
	}

	return { id };
};

// ───────────── Daftar pengajuan sendiri ─────────────

export const listMyLeaveRequestsRepoFn = async (user: AuthUser) => {
	const rows = await prisma.leaveRequest.findMany({
		where: { employee_id: user.employee_id },
		orderBy: { created_at: "desc" },
		select: {
			id: true,
			start_date: true,
			end_date: true,
			total_days: true,
			reason: true,
			status: true,
			created_at: true,
			leave_type: { select: { id: true, name: true } },
			approvals: {
				orderBy: { created_at: "asc" },
				select: {
					level: true,
					decision: true,
					note: true,
					created_at: true,
					approver: { select: { first_name: true, last_name: true } },
				},
			},
		},
	});

	return rows.map((r) => ({
		id: r.id,
		start_date: r.start_date,
		end_date: r.end_date,
		total_days: r.total_days,
		reason: r.reason,
		status: r.status,
		created_at: r.created_at,
		leave_type: r.leave_type,
		last_note: [...r.approvals].reverse().find((a) => a.note)?.note ?? null,
		can_edit: r.status === "REVISION",
		can_cancel: PENDING_STATUSES.includes(r.status),
		history: r.approvals.map((a) => ({
			level: a.level,
			decision: a.decision,
			note: a.note,
			created_at: a.created_at,
			approver_name: fullName(a.approver),
		})),
	}));
};
