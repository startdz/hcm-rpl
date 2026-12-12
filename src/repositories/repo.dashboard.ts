import { prisma } from "#/db";
import type { Role } from "#/generated/prisma/client";
import { startOfMonthJakarta, todayInJakarta } from "#/lib/date";

const fullName = (e: { first_name: string; last_name: string | null }) =>
	[e.first_name, e.last_name].filter(Boolean).join(" ");

export const getAdminDashboardRepoFn = async () => {
	const now = new Date();
	const today = todayInJakarta();
	const year = today.getUTCFullYear();
	const yearStart = new Date(Date.UTC(year, 0, 1));
	const yearEnd = new Date(Date.UTC(year, 11, 31));
	const in7Days = new Date(today);
	in7Days.setUTCDate(in7Days.getUTCDate() + 7);

	const [
		activeEmployees,
		inactiveEmployees,
		employeesWithoutAccount,
		usersByRole,
		inactiveUsers,
		activeSessions,
		queue,
		yearRequests,
		onLeaveToday,
		upcomingCount,
		recent,
		leaveTypes,
	] = await Promise.all([
		prisma.employee.count({ where: { is_active: true } }),
		prisma.employee.count({ where: { is_active: false } }),
		prisma.employee.count({
			where: { is_active: true, user: { is: null } },
		}),
		prisma.user.groupBy({
			by: ["role"],
			where: { is_active: true },
			_count: { _all: true },
		}),
		prisma.user.count({ where: { is_active: false } }),
		prisma.session.count({ where: { expires_at: { gt: now } } }),
		// antrean kerja: semua tahun
		prisma.leaveRequest.groupBy({
			by: ["status"],
			where: { status: { in: ["PENDING_MANAGER", "PENDING_HR", "REVISION"] } },
			_count: { _all: true },
		}),
		prisma.leaveRequest.findMany({
			where: { start_date: { gte: yearStart, lte: yearEnd } },
			select: {
				status: true,
				total_days: true,
				start_date: true,
				leave_type_id: true,
			},
		}),
		prisma.leaveRequest.findMany({
			where: {
				status: "APPROVED",
				start_date: { lte: today },
				end_date: { gte: today },
			},
			orderBy: { end_date: "asc" },
			select: {
				id: true,
				start_date: true,
				end_date: true,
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
		prisma.leaveRequest.count({
			where: {
				status: "APPROVED",
				start_date: { gt: today, lte: in7Days },
			},
		}),
		prisma.leaveRequest.findMany({
			orderBy: { created_at: "desc" },
			take: 8,
			select: {
				id: true,
				status: true,
				start_date: true,
				end_date: true,
				total_days: true,
				created_at: true,
				leave_type: { select: { name: true } },
				employee: { select: { first_name: true, last_name: true } },
			},
		}),
		prisma.leaveType.findMany({ select: { id: true, name: true } }),
	]);

	// ── Antrean ──
	const queueCount = { pending_manager: 0, pending_hr: 0, revision: 0 };
	for (const g of queue) {
		if (g.status === "PENDING_MANAGER")
			queueCount.pending_manager = g._count._all;
		else if (g.status === "PENDING_HR") queueCount.pending_hr = g._count._all;
		else if (g.status === "REVISION") queueCount.revision = g._count._all;
	}

	// ── Statistik tahun berjalan: ringkasan + per bulan + per jenis cuti ──
	const summary = {
		total_requests: yearRequests.length,
		approved: 0,
		rejected: 0,
		approved_days: 0,
	};
	const monthly = Array.from({ length: 12 }, (_, i) => ({
		month: i + 1,
		request_count: 0,
		approved_days: 0,
	}));
	const usage = new Map<
		string,
		{ request_count: number; approved_days: number }
	>();

	for (const r of yearRequests) {
		const m = monthly[r.start_date.getUTCMonth()];
		if (m) m.request_count++;

		if (r.status === "APPROVED") {
			summary.approved++;
			summary.approved_days += r.total_days;
			if (m) m.approved_days += r.total_days;

			const u = usage.get(r.leave_type_id) ?? {
				request_count: 0,
				approved_days: 0,
			};
			u.request_count++;
			u.approved_days += r.total_days;
			usage.set(r.leave_type_id, u);
		} else if (r.status === "REJECTED") {
			summary.rejected++;
		}
	}

	const byRole: Record<Role, number> = {
		STAFF: 0,
		MANAGER: 0,
		HR: 0,
		ADMIN: 0,
	};
	for (const g of usersByRole) byRole[g.role] = g._count._all;

	return {
		year,
		today,
		employees: {
			active: activeEmployees,
			inactive: inactiveEmployees,
			without_account: employeesWithoutAccount,
		},
		users: {
			by_role: byRole,
			inactive: inactiveUsers,
			active_sessions: activeSessions,
		},
		queue: queueCount,
		summary,
		monthly,
		leave_type_usage: leaveTypes
			.filter((t) => usage.has(t.id))
			.map((t) => ({ id: t.id, name: t.name, ...usage.get(t.id)! }))
			.sort((a, b) => b.approved_days - a.approved_days),
		on_leave_today: onLeaveToday.map((r) => ({
			id: r.id,
			name: fullName(r.employee),
			department: r.employee.department.name,
			leave_type: r.leave_type.name,
			start_date: r.start_date,
			end_date: r.end_date,
		})),
		upcoming_7_days: upcomingCount,
		recent_requests: recent.map((r) => ({
			id: r.id,
			name: fullName(r.employee),
			leave_type: r.leave_type.name,
			status: r.status,
			start_date: r.start_date,
			end_date: r.end_date,
			total_days: r.total_days,
			created_at: r.created_at,
		})),
	};
};

const DAY_MS = 24 * 60 * 60 * 1000;

const leaveRowSelect = {
	id: true,
	start_date: true,
	end_date: true,
	leave_type: { select: { name: true } },
	employee: {
		select: {
			first_name: true,
			last_name: true,
			department: { select: { name: true } },
		},
	},
} as const;

const toLeaveRow = (r: {
	id: string;
	start_date: Date;
	end_date: Date;
	leave_type: { name: string };
	employee: {
		first_name: string;
		last_name: string | null;
		department: { name: string };
	};
}) => ({
	id: r.id,
	name: fullName(r.employee),
	department: r.employee.department.name,
	leave_type: r.leave_type.name,
	start_date: r.start_date,
	end_date: r.end_date,
});

export const getHrDashboardRepoFn = async () => {
	const now = new Date();
	const today = todayInJakarta();
	const year = today.getUTCFullYear();
	const yearStart = new Date(Date.UTC(year, 0, 1));
	const yearEnd = new Date(Date.UTC(year, 11, 31));
	const in7Days = new Date(today);
	in7Days.setUTCDate(in7Days.getUTCDate() + 7);
	const monthStart = startOfMonthJakarta(today);

	const [
		queue,
		pending,
		onLeaveToday,
		upcoming,
		decisions,
		approvedYear,
		rejectedYear,
	] = await Promise.all([
		prisma.leaveRequest.groupBy({
			by: ["status"],
			where: { status: { in: ["PENDING_MANAGER", "PENDING_HR", "REVISION"] } },
			_count: { _all: true },
		}),
		// yang paling lama menunggu di meja HR tampil duluan
		prisma.leaveRequest.findMany({
			where: { status: "PENDING_HR" },
			orderBy: { updated_at: "asc" },
			take: 20,
			select: {
				id: true,
				start_date: true,
				end_date: true,
				total_days: true,
				reason: true,
				created_at: true,
				leave_type_id: true,
				leave_type: { select: { name: true } },
				employee: {
					select: {
						id: true,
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
					where: { level: "MANAGER" },
					orderBy: { created_at: "desc" },
					take: 1,
					select: {
						note: true,
						created_at: true,
						approver: { select: { first_name: true, last_name: true } },
					},
				},
			},
		}),
		prisma.leaveRequest.findMany({
			where: {
				status: "APPROVED",
				start_date: { lte: today },
				end_date: { gte: today },
			},
			orderBy: { end_date: "asc" },
			select: leaveRowSelect,
		}),
		prisma.leaveRequest.findMany({
			where: {
				status: "APPROVED",
				start_date: { gt: today, lte: in7Days },
			},
			orderBy: { start_date: "asc" },
			take: 10,
			select: leaveRowSelect,
		}),
		prisma.leaveApproval.groupBy({
			by: ["decision"],
			where: { level: "HR", created_at: { gte: monthStart } },
			_count: { _all: true },
		}),
		prisma.leaveRequest.aggregate({
			where: {
				status: "APPROVED",
				start_date: { gte: yearStart, lte: yearEnd },
			},
			_count: { _all: true },
			_sum: { total_days: true },
		}),
		prisma.leaveRequest.count({
			where: {
				status: "REJECTED",
				start_date: { gte: yearStart, lte: yearEnd },
			},
		}),
	]);

	// ── Bentrok: cuti disetujui yang tumpang tindih di department yang sama ──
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
						employee: { select: { department_id: true } },
					},
				});

	const queueCount = { pending_manager: 0, pending_hr: 0, revision: 0 };
	for (const g of queue) {
		if (g.status === "PENDING_MANAGER")
			queueCount.pending_manager = g._count._all;
		else if (g.status === "PENDING_HR") queueCount.pending_hr = g._count._all;
		else if (g.status === "REVISION") queueCount.revision = g._count._all;
	}

	const decisionCount = { approved: 0, rejected: 0, revision: 0 };
	for (const g of decisions) {
		if (g.decision === "APPROVED") decisionCount.approved = g._count._all;
		else if (g.decision === "REJECTED") decisionCount.rejected = g._count._all;
		else if (g.decision === "REVISION") decisionCount.revision = g._count._all;
	}

	return {
		year,
		today,
		queue: queueCount,
		pending_hr: pending.map((r) => {
			const balance = r.employee.leave_balances.find(
				(b) =>
					b.leave_type_id === r.leave_type_id &&
					b.year === r.start_date.getUTCFullYear(),
			);
			const remaining = balance ? balance.quota - balance.used_days : null;
			const manager = r.approvals[0];
			const since = manager?.created_at ?? r.created_at;

			return {
				id: r.id,
				name: fullName(r.employee),
				department: r.employee.department.name,
				leave_type: r.leave_type.name,
				start_date: r.start_date,
				end_date: r.end_date,
				total_days: r.total_days,
				reason: r.reason,
				remaining, // null = belum ada saldo untuk jenis cuti & tahun ini
				remaining_after: remaining === null ? null : remaining - r.total_days,
				overlap_count: overlapping.filter(
					(o) =>
						o.employee_id !== r.employee.id &&
						o.employee.department_id === r.employee.department_id &&
						o.start_date <= r.end_date &&
						o.end_date >= r.start_date,
				).length,
				manager_name: manager ? fullName(manager.approver) : null,
				manager_note: manager?.note ?? null,
				waiting_days: Math.floor((now.getTime() - since.getTime()) / DAY_MS),
			};
		}),
		on_leave_today: onLeaveToday.map(toLeaveRow),
		upcoming: upcoming.map(toLeaveRow),
		decisions_this_month: decisionCount,
		year_summary: {
			approved: approvedYear._count._all,
			rejected: rejectedYear,
			approved_days: approvedYear._sum.total_days ?? 0,
		},
	};
};
