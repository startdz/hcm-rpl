import z from "zod";

export const ReportFilterSchema = z.object({
	year: z.number().int().min(2000).max(2100).optional(),
	department_id: z.uuid().optional(),
});

export type ReportFilter = z.infer<typeof ReportFilterSchema>;
