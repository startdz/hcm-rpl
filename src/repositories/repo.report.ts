import { prisma } from "#/db";
import { resolveDepartmentId } from "#/lib/access-scope.server";
import type { AuthUser } from "#/lib/auth.server";
import type { ReportFilter } from "#/schemas/schema.report";

const fullName = (e: { first_name: string; last_name: string | null }) =>
	[e.first_name, e.last_name].filter(Boolean).join(" ");

// ADMIN/HR boleh semua department; MANAGER dikunci ke department sendiri
// (meminta department lain = ditolak); STAFF tidak punya akses laporan.
// const resolveDepartmentId = (user: AuthUser, requested?: string) => {
// 	switch (user.role) {
// 		case "ADMIN":
// 		case "HR":
// 			return requested;
// 		case "MANAGER":
// 			if (requested && requested !== user.department_id) {
// 				throw new AppError(
// 					"FORBIDDEN",
// 					"Anda tidak boleh mengakses laporan department lain",
// 					403,
// 				);
// 			}
// 			return user.department_id;
// 		default:
// 			throw new AppError("FORBIDDEN", "Anda tidak memiliki akses", 403);
// 	}
// };

export const getLeaveReportRepoFn = async (
	filter: ReportFilter,
	user: AuthUser,
) => {
	const currentYear = new Date().getFullYear();
	const year = filter.year ?? currentYear;
	const departmentId = resolveDepartmentId(user, filter.department_id);

	const yearStart = new Date(Date.UTC(year, 0, 1));
	const yearEnd = new Date(Date.UTC(year, 11, 31));

	const [leaveTypes, employees, requests, departments, balanceYears] =
		await Promise.all([
			prisma.leaveType.findMany({
				orderBy: { name: "asc" },
				select: { id: true, name: true, is_active: true },
			}),
			prisma.employee.findMany({
				where: {
					is_active: true,
					...(departmentId ? { department_id: departmentId } : {}),
				},
				orderBy: [{ department: { name: "asc" } }, { first_name: "asc" }],
				select: {
					id: true,
					first_name: true,
					last_name: true,
					department: { select: { name: true } },
					leave_balances: {
						where: { year },
						select: { leave_type_id: true, quota: true, used_days: true },
					},
				},
			}),
			// cuti yang melintasi pergantian tahun dihitung ke tahun start_date
			prisma.leaveRequest.findMany({
				where: {
					start_date: { gte: yearStart, lte: yearEnd },
					...(departmentId
						? { employee: { department_id: departmentId } }
						: {}),
				},
				select: {
					status: true,
					total_days: true,
					employee: { select: { department_id: true } },
				},
			}),
			prisma.department.findMany({
				where: departmentId ? { id: departmentId } : {},
				orderBy: { name: "asc" },
				select: {
					id: true,
					name: true,
					_count: { select: { employees: { where: { is_active: true } } } },
				},
			}),
			prisma.leaveBalance.findMany({
				distinct: ["year"],
				select: { year: true },
			}),
		]);

	// ── Ringkasan + rekap per department (satu kali jalan) ──
	const summary = {
		total_requests: requests.length,
		approved: 0,
		rejected: 0,
		in_progress: 0, // menunggu manager / HR
		revision: 0,
		cancelled: 0,
		approved_days: 0,
	};
	const byDept = new Map<
		string,
		{ request_count: number; approved_days: number; rejected_count: number }
	>();

	for (const r of requests) {
		const d = byDept.get(r.employee.department_id) ?? {
			request_count: 0,
			approved_days: 0,
			rejected_count: 0,
		};
		d.request_count++;

		switch (r.status) {
			case "APPROVED":
				summary.approved++;
				summary.approved_days += r.total_days;
				d.approved_days += r.total_days;
				break;
			case "REJECTED":
				summary.rejected++;
				d.rejected_count++;
				break;
			case "PENDING_MANAGER":
			case "PENDING_HR":
				summary.in_progress++;
				break;
			case "REVISION":
				summary.revision++;
				break;
			case "CANCELLED":
				summary.cancelled++;
				break;
		}
		byDept.set(r.employee.department_id, d);
	}

	// kolom jenis cuti: yang aktif, atau yang punya saldo di tahun ini
	const usedTypeIds = new Set(
		employees.flatMap((e) => e.leave_balances.map((b) => b.leave_type_id)),
	);
	const columns = leaveTypes
		.filter((t) => t.is_active || usedTypeIds.has(t.id))
		.map((t) => ({ id: t.id, name: t.name }));

	return {
		year,
		available_years: Array.from(
			new Set([currentYear, year, ...balanceYears.map((b) => b.year)]),
		).sort((a, b) => b - a),
		summary,
		leave_types: columns,
		employees: employees.map((e) => ({
			id: e.id,
			name: fullName(e),
			department: e.department.name,
			balances: Object.fromEntries(
				e.leave_balances.map((b) => [
					b.leave_type_id,
					{ quota: b.quota, used: b.used_days },
				]),
			) as Record<string, { quota: number; used: number }>,
		})),
		departments: departments.map((d) => ({
			id: d.id,
			name: d.name,
			employee_count: d._count.employees,
			request_count: byDept.get(d.id)?.request_count ?? 0,
			approved_days: byDept.get(d.id)?.approved_days ?? 0,
			rejected_count: byDept.get(d.id)?.rejected_count ?? 0,
		})),
	};
};
