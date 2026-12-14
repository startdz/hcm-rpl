import { prisma } from "#/db";
import type { Prisma } from "#/generated/prisma/client";
import { AppError } from "#/lib/app-error";
import type { AuthUser } from "#/lib/auth.server";
import {
	LEAVE_REQUEST_PAGE_SIZE,
	LEAVE_STATUSES,
	type LeaveRequestFilter,
	type LeaveStatus,
} from "#/schemas/schema.leave-request";

const toDateOnly = (v: string) => new Date(`${v}T00:00:00.000Z`);
const fullName = (e: { first_name: string; last_name: string | null }) =>
	[e.first_name, e.last_name].filter(Boolean).join(" ");

// Siapa boleh melihat pengajuan siapa
const requestScope = (user: AuthUser): Prisma.LeaveRequestWhereInput => {
	switch (user.role) {
		case "STAFF":
			return { employee_id: user.employee_id };
		case "MANAGER":
			return { employee: { department_id: user.department_id } };
		default: // HR, ADMIN
			return {};
	}
};

const buildWhere = (
	f: LeaveRequestFilter,
	user: AuthUser,
	withStatus: boolean,
): Prisma.LeaveRequestWhereInput => ({
	AND: [
		requestScope(user),
		withStatus && f.status ? { status: f.status } : {},
		f.leave_type_id ? { leave_type_id: f.leave_type_id } : {},
		f.department_id ? { employee: { department_id: f.department_id } } : {},
		// periode cuti yang beririsan dengan rentang filter
		f.date_from ? { end_date: { gte: toDateOnly(f.date_from) } } : {},
		f.date_to ? { start_date: { lte: toDateOnly(f.date_to) } } : {},
		f.q
			? {
					employee: {
						OR: [
							{ first_name: { contains: f.q, mode: "insensitive" } },
							{ last_name: { contains: f.q, mode: "insensitive" } },
						],
					},
				}
			: {},
	],
});

export const listLeaveRequestsRepoFn = async (
	filter: LeaveRequestFilter,
	user: AuthUser,
) => {
	const page = filter.page ?? 1;
	const where = buildWhere(filter, user, true);

	const [total, rows, grouped] = await Promise.all([
		prisma.leaveRequest.count({ where }),
		prisma.leaveRequest.findMany({
			where,
			orderBy: { created_at: "desc" },
			skip: (page - 1) * LEAVE_REQUEST_PAGE_SIZE,
			take: LEAVE_REQUEST_PAGE_SIZE,
			select: {
				id: true,
				start_date: true,
				employee_id: true,
				end_date: true,
				total_days: true,
				status: true,
				created_at: true,
				leave_type: { select: { name: true } },
				employee: {
					select: {
						first_name: true,
						last_name: true,
						department: { select: { name: true } },
					},
				},
			},
		}),
		// hitungan per status: ikut semua filter KECUALI status, untuk tab ringkasan
		prisma.leaveRequest.groupBy({
			by: ["status"],
			where: buildWhere(filter, user, false),
			_count: { _all: true },
		}),
	]);

	if (
		user.role === "MANAGER" &&
		filter.department_id &&
		filter.department_id !== user.department_id
	) {
		throw new AppError(
			"FORBIDDEN",
			"Anda tidak boleh mengakses data department lain",
			403,
		);
	}

	const status_counts = Object.fromEntries(
		LEAVE_STATUSES.map((s) => [s, 0]),
	) as Record<LeaveStatus, number>;
	for (const g of grouped) status_counts[g.status] = g._count._all;

	return {
		rows: rows.map((r) => ({
			id: r.id,
			is_mine: r.employee_id === user.employee_id,
			start_date: r.start_date,
			end_date: r.end_date,
			total_days: r.total_days,
			status: r.status,
			created_at: r.created_at,
			leave_type: r.leave_type.name,
			employee_name: fullName(r.employee),
			department: r.employee.department.name,
		})),
		total,
		page,
		page_size: LEAVE_REQUEST_PAGE_SIZE,
		status_counts,
	};
};

export const getLeaveRequestDetailRepoFn = async (
	id: string,
	user: AuthUser,
) => {
	const req = await prisma.leaveRequest.findFirst({
		where: { id, ...requestScope(user) },
		select: {
			id: true,
			start_date: true,
			end_date: true,
			total_days: true,
			status: true,
			reason: true,
			created_at: true,
			leave_type: { select: { name: true } },
			employee: {
				select: {
					first_name: true,
					last_name: true,
					department: { select: { name: true } },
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

	if (!req) {
		throw new AppError("NOT_FOUND", "Pengajuan cuti tidak ditemukan", 404);
	}

	return {
		id: req.id,
		start_date: req.start_date,
		end_date: req.end_date,
		total_days: req.total_days,
		status: req.status,
		reason: req.reason,
		created_at: req.created_at,
		leave_type: req.leave_type.name,
		employee_name: fullName(req.employee),
		department: req.employee.department.name,
		approvals: req.approvals.map((a) => ({
			id: a.id,
			level: a.level,
			decision: a.decision,
			note: a.note,
			created_at: a.created_at,
			approver_name: fullName(a.approver),
		})),
	};
};
