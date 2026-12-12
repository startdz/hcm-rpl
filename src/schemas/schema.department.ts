import z from "zod";

export const DepartmentSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, { error: "Nama department wajib diisi" })
		.max(100, { error: "Maksimal 100 karakter" }),
});

export const DepartmentUpdateSchema = DepartmentSchema.extend({ id: z.uuid() });
export const DepartmentIdSchema = z.object({ id: z.uuid() });

export type DepartmentInput = z.infer<typeof DepartmentSchema>;
export type DepartmentUpdateInput = z.infer<typeof DepartmentUpdateSchema>;
