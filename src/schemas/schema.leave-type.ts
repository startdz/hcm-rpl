import z from "zod";

export const LeaveTypeSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, { error: "Nama jenis cuti wajib diisi" })
		.max(100, { error: "Maksimal 100 karakter" }),
	quota_per_year: z
		.number({ error: "Kuota wajib berupa angka" })
		.int({ error: "Kuota harus bilangan bulat" })
		.min(1, { error: "Minimal 1 hari" })
		.max(365, { error: "Maksimal 365 hari" }),
	is_active: z.boolean(),
});

export const LeaveTypeUpdateSchema = LeaveTypeSchema.extend({ id: z.uuid() });
export const LeaveTypeIdSchema = z.object({ id: z.uuid() });

export type LeaveTypeInput = z.infer<typeof LeaveTypeSchema>;
export type LeaveTypeUpdateInput = z.infer<typeof LeaveTypeUpdateSchema>;
