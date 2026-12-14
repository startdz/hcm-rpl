import z from "zod";

export const ROLES = ["STAFF", "MANAGER", "HR", "ADMIN"] as const;
export const GENDERS = ["MALE", "FEMALE"] as const;

export const ROLE_LABEL: Record<(typeof ROLES)[number], string> = {
	STAFF: "Staff",
	MANAGER: "Manager",
	HR: "HR",
	ADMIN: "Admin",
};

export const GENDER_LABEL: Record<(typeof GENDERS)[number], string> = {
	MALE: "Laki-laki",
	FEMALE: "Perempuan",
};

// input <input type="date"> = "YYYY-MM-DD"
const dateOnly = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Tanggal lahir wajib diisi" })
	.refine(
		(v) => {
			const d = new Date(`${v}T00:00:00.000Z`);
			return !Number.isNaN(d.getTime()) && d <= new Date();
		},
		{ error: "Tanggal lahir tidak valid" },
	);

const EmployeeBaseSchema = z.object({
	first_name: z
		.string()
		.trim()
		.min(1, { error: "Nama depan wajib diisi" })
		.max(100, { error: "Maksimal 100 karakter" }),
	last_name: z.string().trim().max(100, { error: "Maksimal 100 karakter" }), // boleh kosong
	phone: z
		.string()
		.trim()
		.regex(/^[0-9+\-\s()]{8,30}$/, { error: "Nomor telepon tidak valid" }),
	gender: z.enum(GENDERS, { error: "Pilih jenis kelamin" }),
	date_birth: dateOnly,
	full_address: z.string().trim().min(1, { error: "Alamat wajib diisi" }),
	department_id: z.uuid({ error: "Pilih department" }),
	is_active: z.boolean(),

	// akun
	email: z
		.string()
		.trim()
		.toLowerCase()
		.pipe(z.email({ error: "Format email tidak valid" })),
	username: z
		.string()
		.trim()
		.toLowerCase()
		.min(3, { error: "Minimal 3 karakter" })
		.max(100, { error: "Maksimal 100 karakter" })
		.regex(/^[a-z0-9._-]+$/, {
			error: "Hanya huruf, angka, titik, strip, dan underscore",
		}),
	role: z.enum(ROLES, { error: "Pilih role" }),
});

// Tambah: password wajib
export const EmployeeCreateSchema = EmployeeBaseSchema.extend({
	password: z
		.string()
		.min(8, { error: "Minimal 8 karakter" })
		.max(72, { error: "Maksimal 72 karakter" }), // batas bcrypt
});

// Edit: password boleh kosong (= tidak diganti)
export const EmployeeEditFormSchema = EmployeeBaseSchema.extend({
	password: z
		.string()
		.refine((v) => v === "" || (v.length >= 8 && v.length <= 72), {
			error: "Kosongkan, atau isi 8–72 karakter",
		}),
});

export const EmployeeUpdateSchema = EmployeeEditFormSchema.extend({
	id: z.uuid(),
});
export const EmployeeIdSchema = z.object({ id: z.uuid() });

export const EmployeeListFilterSchema = z.object({
	department_id: z.uuid().optional(),
});

export type EmployeeFormInput = z.input<typeof EmployeeCreateSchema>;
export type EmployeeCreateInput = z.infer<typeof EmployeeCreateSchema>;
export type EmployeeUpdateInput = z.infer<typeof EmployeeUpdateSchema>;
