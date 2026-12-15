import { createServerFn } from "@tanstack/react-start";
import { requireRole } from "#/middlewares/midd.auth";
import { getLeaveReportRepoFn } from "#/repositories/repo.report";
import { ReportFilterSchema } from "#/schemas/schema.report";

// Sementara ADMIN saja. Membuka ke HR/MANAGER: tambah role di sini
// (department manager otomatis dikunci di repository).
const viewers = [requireRole("ADMIN", "MANAGER", "HR")] as const;

export const getLeaveReportFn = createServerFn({ method: "GET" })
	.middleware(viewers)
	.validator(ReportFilterSchema)
	.handler(({ data, context }) => getLeaveReportRepoFn(data, context.user));
