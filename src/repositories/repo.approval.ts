import { prisma } from "#/db";
import { AppError } from "#/lib/app-error";
import type { AuthUser } from "#/lib/auth.server";
import type {
	ApprovalFilter,
	HrDecisionInput,
	ManagerDecisionInput,
} from "#/schemas/schema.approval";

const DAY_MS = 24 * 60 * 60 * 1000;

const fullName = (e: { first_name: string; last_name: string | null }) =>
	[e.first_name, e.last_name].filter(Boolean).join(" ");

const byDepartment = (departmentId?: string) =>
	departmentId ? { employee: { department_id: departmentId } } : {};

// ── Antrean: menunggu keputusan HR ──
export const getPendingApprovalsRepoFn = async (
	filter: ApprovalFilter,
	user: AuthUser,
) => {
	const now = new Date();

	// paling lama menunggu tampil duluan
	const pending = await prisma.leaveRequest.findMany({
		where: { status: "PENDING_HR", ...byDepartment(filter.department_id) },
		orderBy: { updated_at: "asc" },
		take: 100,
		select: {
			id: true,
			employee_id: true,
			start_date: true,
			end_date: true,
			total_days: true,
			reason: true,
			created_at: true,
			leave_type_id: true,
			leave_type: { select: { name: true } },
			employee: {
				select: {
					first_name: true,
					last_name: true,
					department_id: true,
					department: { select: { name: true } },
					leave_balances: {
						select: {
							leave_type_id: true,
							year: true,
							quota: true,
							used_days: true,
						},
					},
				},
			},
			approvals: {
				orderBy: { created_at: "asc" },
				select: {
					id: true,
					level: true,
					decision: true,
					note: true,
					created_at: true,
					approver: { select: { first_name: true, last_name: true } },
				},
			},
		},
	});

	// cuti disetujui yang beririsan, untuk deteksi bentrok per department
	const overlapping =
		pending.length === 0
			? []
			: await prisma.leaveRequest.findMany({
					where: {
						status: "APPROVED",
						start_date: {
							lte: new Date(
								Math.max(...pending.map((r) => r.end_date.getTime())),
							),
						},
						end_date: {
							gte: new Date(
								Math.min(...pending.map((r) => r.start_date.getTime())),
							),
						},
					},
					select: {
						employee_id: true,
						start_date: true,
						end_date: true,
						employee: {
							select: {
								first_name: true,
								last_name: true,
								department_id: true,
							},
						},
					},
				});

	return pending.map((r) => {
		const balance = r.employee.leave_balances.find(
			(b) =>
				b.leave_type_id === r.leave_type_id &&
				b.year === r.start_date.getUTCFullYear(),
		);
		const remaining = balance ? balance.quota - balance.used_days : null;
		const since = r.approvals.at(-1)?.created_at ?? r.created_at;

		return {
			id: r.id,
			is_own: r.employee_id === user.employee_id,
			name: fullName(r.employee),
			department: r.employee.department.name,
			leave_type: r.leave_type.name,
			start_date: r.start_date,
			end_date: r.end_date,
			total_days: r.total_days,
			reason: r.reason,
			remaining, // null = saldo jenis cuti & tahun ini belum ada
			remaining_after: remaining === null ? null : remaining - r.total_days,
			waiting_days: Math.floor((now.getTime() - since.getTime()) / DAY_MS),
			overlaps: overlapping
				.filter(
					(o) =>
						o.employee_id !== r.employee_id &&
						o.employee.department_id === r.employee.department_id &&
						o.start_date <= r.end_date &&
						o.end_date >= r.start_date,
				)
				.map((o) => ({
					name: fullName(o.employee),
					start_date: o.start_date,
					end_date: o.end_date,
				})),
			approvals: r.approvals.map((a) => ({
				id: a.id,
				level: a.level,
				decision: a.decision,
				note: a.note,
				created_at: a.created_at,
				approver_name: fullName(a.approver),
			})),
		};
	});
};

// ── Riwayat keputusan HR ──
export const getApprovalHistoryRepoFn = async (filter: ApprovalFilter) => {
	const rows = await prisma.leaveApproval.findMany({
		where: {
			level: "HR",
			...(filter.department_id
				? {
						leave_request: {
							employee: { department_id: filter.department_id },
						},
					}
				: {}),
		},
		orderBy: { created_at: "desc" },
		take: 50,
		select: {
			id: true,
			decision: true,
			note: true,
			created_at: true,
			approver: { select: { first_name: true, last_name: true } },
			leave_request: {
				select: {
					id: true,
					status: true,
					start_date: true,
					end_date: true,
					total_days: true,
					leave_type: { select: { name: true } },
					employee: {
						select: {
							first_name: true,
							last_name: true,
							department: { select: { name: true } },
						},
					},
				},
			},
		},
	});

	return rows.map((a) => ({
		id: a.id,
		decision: a.decision,
		note: a.note,
		decided_at: a.created_at,
		approver_name: fullName(a.approver),
		request_status: a.leave_request.status, // status terkini (bisa sudah berubah)
		name: fullName(a.leave_request.employee),
		department: a.leave_request.employee.department.name,
		leave_type: a.leave_request.leave_type.name,
		start_date: a.leave_request.start_date,
		end_date: a.leave_request.end_date,
		total_days: a.leave_request.total_days,
	}));
};

// ── Keputusan final HR ──
export const decideHrApprovalRepoFn = (
	input: HrDecisionInput,
	user: AuthUser,
) =>
	prisma.$transaction(async (tx) => {
		const notPending = () =>
			new AppError(
				"CONFLICT",
				"Pengajuan ini sudah tidak menunggu keputusan HR",
				409,
			);

		const request = await tx.leaveRequest.findUnique({
			where: { id: input.leave_request_id },
			select: {
				id: true,
				status: true,
				employee_id: true,
				leave_type_id: true,
				start_date: true,
				total_days: true,
			},
		});

		if (!request) {
			throw new AppError("NOT_FOUND", "Pengajuan tidak ditemukan", 404);
		}
		if (request.employee_id === user.employee_id) {
			throw new AppError(
				"FORBIDDEN",
				"Anda tidak dapat memutuskan pengajuan cuti sendiri",
				403,
			);
		}
		if (request.status !== "PENDING_HR") throw notPending();

		// kunci status: kalau dua HR memutuskan bersamaan, hanya satu yang lolos
		const { count } = await tx.leaveRequest.updateMany({
			where: { id: request.id, status: "PENDING_HR" },
			data: { status: input.decision },
		});
		if (count === 0) throw notPending();

		if (input.decision === "APPROVED") {
			const year = request.start_date.getUTCFullYear();
			const where = {
				employee_id_leave_type_id_year: {
					employee_id: request.employee_id,
					leave_type_id: request.leave_type_id,
					year,
				},
			};

			const exists = await tx.leaveBalance.findUnique({
				where,
				select: { id: true },
			});
			if (!exists) {
				throw new AppError(
					"BALANCE_NOT_FOUND",
					`Saldo cuti tahun ${year} belum tersedia untuk karyawan ini`,
					422,
				);
			}

			// increment dulu (baris terkunci), cek sesudahnya: aman dari race
			const balance = await tx.leaveBalance.update({
				where,
				data: { used_days: { increment: request.total_days } },
				select: { quota: true, used_days: true },
			});
			if (balance.used_days > balance.quota) {
				const remaining =
					balance.quota - (balance.used_days - request.total_days);
				throw new AppError(
					"INSUFFICIENT_BALANCE",
					`Saldo cuti tidak cukup (sisa ${remaining} hari, diajukan ${request.total_days} hari)`,
					422,
				);
			}
		}

		await tx.leaveApproval.create({
			data: {
				level: "HR",
				decision: input.decision,
				note: input.note || null,
				leave_request_id: request.id,
				approver_id: user.employee_id,
			},
		});

		return { id: request.id, status: input.decision };
	});

// Antrean review manager: hanya department sendiri, bukan pengajuan sendiri
export const listManagerQueueRepoFn = async (user: AuthUser) => {
	const rows = await prisma.leaveRequest.findMany({
		where: {
			status: "PENDING_MANAGER",
			employee_id: { not: user.employee_id },
			employee: { department_id: user.department_id },
		},
		orderBy: { created_at: "asc" }, // yang paling lama menunggu di atas
		select: {
			id: true,
			employee_id: true,
			leave_type_id: true,
			start_date: true,
			end_date: true,
			total_days: true,
			reason: true,
			created_at: true,
			leave_type: { select: { name: true } },
			employee: { select: { first_name: true, last_name: true } },
			// riwayat keputusan sebelumnya (mis. pernah diminta revisi)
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

	if (rows.length === 0) return [];

	// ── Jadwal bertabrakan di department ──
	const minStart = new Date(
		Math.min(...rows.map((r) => r.start_date.getTime())),
	);
	const maxEnd = new Date(Math.max(...rows.map((r) => r.end_date.getTime())));

	const others = await prisma.leaveRequest.findMany({
		where: {
			status: { in: ["APPROVED", "PENDING_HR", "PENDING_MANAGER"] },
			employee: { department_id: user.department_id },
			start_date: { lte: maxEnd },
			end_date: { gte: minStart },
		},
		select: {
			id: true,
			start_date: true,
			end_date: true,
			status: true,
			employee: { select: { first_name: true, last_name: true } },
		},
	});

	// ── Sisa jatah pemohon (informasi saja) ──
	const yearOf = (d: Date) => d.getUTCFullYear();
	const balances = await prisma.leaveBalance.findMany({
		where: {
			OR: rows.map((r) => ({
				employee_id: r.employee_id,
				leave_type_id: r.leave_type_id,
				year: yearOf(r.start_date),
			})),
		},
		select: {
			employee_id: true,
			leave_type_id: true,
			year: true,
			quota: true,
			used_days: true,
		},
	});
	const balanceKey = (e: string, t: string, y: number) => `${e}:${t}:${y}`;
	const balanceMap = new Map(
		balances.map((b) => [
			balanceKey(b.employee_id, b.leave_type_id, b.year),
			b,
		]),
	);

	return rows.map((r) => {
		const b = balanceMap.get(
			balanceKey(r.employee_id, r.leave_type_id, yearOf(r.start_date)),
		);

		return {
			id: r.id,
			employee_name: fullName(r.employee),
			leave_type: r.leave_type.name,
			start_date: r.start_date,
			end_date: r.end_date,
			total_days: r.total_days,
			reason: r.reason,
			created_at: r.created_at,
			balance: b
				? {
						quota: b.quota,
						used: b.used_days,
						remaining: b.quota - b.used_days,
					}
				: null,
			overlaps: others
				.filter(
					(o) =>
						o.id !== r.id &&
						o.start_date <= r.end_date &&
						o.end_date >= r.start_date,
				)
				.map((o) => ({
					id: o.id,
					employee_name: fullName(o.employee),
					start_date: o.start_date,
					end_date: o.end_date,
					status: o.status,
				})),
			history: r.approvals.map((a) => ({
				level: a.level,
				decision: a.decision,
				note: a.note,
				created_at: a.created_at,
				approver_name: fullName(a.approver),
			})),
		};
	});
};

const NEXT_STATUS = {
	APPROVED: "PENDING_HR", // lanjut ke HR (keputusan final)
	REJECTED: "REJECTED",
	REVISION: "REVISION",
} as const;

export const decideAsManagerRepoFn = async (
	values: ManagerDecisionInput,
	user: AuthUser,
) => {
	// scope department ada di WHERE: ID pengajuan department lain = tidak ditemukan
	const request = await prisma.leaveRequest.findFirst({
		where: {
			id: values.id,
			employee: { department_id: user.department_id },
		},
		select: { id: true, status: true, employee_id: true },
	});

	if (!request) {
		throw new AppError("NOT_FOUND", "Pengajuan cuti tidak ditemukan", 404);
	}
	if (request.employee_id === user.employee_id) {
		throw new AppError(
			"FORBIDDEN",
			"Anda tidak dapat memutuskan pengajuan cuti sendiri",
			403,
		);
	}
	if (request.status !== "PENDING_MANAGER") {
		throw new AppError("CONFLICT", "Pengajuan ini sudah diproses", 409);
	}

	const nextStatus = NEXT_STATUS[values.decision];

	await prisma.$transaction(async (tx) => {
		// updateMany + syarat status = aman dari dua manager yang menekan bersamaan
		const { count } = await tx.leaveRequest.updateMany({
			where: { id: values.id, status: "PENDING_MANAGER" },
			data: { status: nextStatus },
		});
		if (count === 0) {
			throw new AppError("CONFLICT", "Pengajuan ini sudah diproses", 409);
		}

		await tx.leaveApproval.create({
			data: {
				leave_request_id: values.id,
				approver_id: user.employee_id,
				level: "MANAGER",
				decision: values.decision,
				note: values.note || null,
			},
		});
	});

	return { id: values.id, status: nextStatus };
};
