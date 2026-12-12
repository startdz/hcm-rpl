import { prisma } from "#/db";
import type { Role } from "#/generated/prisma/client";
import { todayInJakarta } from "#/lib/date";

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
