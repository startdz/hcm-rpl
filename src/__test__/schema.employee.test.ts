import { describe, expect, it } from "vitest";
import {
	EmployeeCreateSchema,
	EmployeeEditFormSchema,
} from "#/schemas/schema.employee";

const valid = {
	first_name: "Rina",
	last_name: "Prasetyo",
	phone: "+62 812-3456-7890",
	gender: "FEMALE",
	date_birth: "1995-04-20",
	full_address: "Jl. Merdeka No. 1, Bandung",
	department_id: "3f2b8d9e-1c4a-4b7e-9a65-2d8f0c1e7a11",
	is_active: true,
	email: "rina@company.test",
	username: "rina.prasetyo",
	role: "STAFF",
	password: "Password123.",
} as const;

describe("EmployeeCreateSchema", () => {
	it("menerima input yang valid", () => {
		expect(EmployeeCreateSchema.safeParse(valid).success).toBe(true);
	});

	it("email dan username dinormalkan: trim dan huruf kecil", () => {
		const r = EmployeeCreateSchema.parse({
			...valid,
			email: "  Rina@Company.TEST ",
			username: " Rina.Prasetyo ",
		});

		expect(r.email).toBe("rina@company.test");
		expect(r.username).toBe("rina.prasetyo");
	});

	it("menolak format email yang salah", () => {
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, email: "bukan-email" })
				.success,
		).toBe(false);
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, email: "" }).success,
		).toBe(false);
	});

	it.each([
		"ab",
		"ada spasi",
		"tanda#pagar",
		"emoji😀",
	])("menolak username %j", (username) => {
		expect(EmployeeCreateSchema.safeParse({ ...valid, username }).success).toBe(
			false,
		);
	});

	it("password wajib minimal 8 karakter saat tambah", () => {
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, password: "" }).success,
		).toBe(false);
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, password: "1234567" }).success,
		).toBe(false);
	});

	it("password maksimal 72 karakter (batas bcrypt)", () => {
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, password: "a".repeat(72) })
				.success,
		).toBe(true);
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, password: "a".repeat(73) })
				.success,
		).toBe(false);
	});

	it("nama belakang boleh kosong, nama depan tidak", () => {
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, last_name: "" }).success,
		).toBe(true);
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, first_name: "   " }).success,
		).toBe(false);
	});

	it("menolak tanggal lahir di masa depan dan tanggal yang tidak ada", () => {
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, date_birth: "2999-01-01" })
				.success,
		).toBe(false);
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, date_birth: "2026-02-30" })
				.success,
		).toBe(false);
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, date_birth: "2024-02-29" })
				.success,
		).toBe(true); // tahun kabisat
	});

	it("menolak role dan gender di luar daftar", () => {
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, role: "SUPERUSER" }).success,
		).toBe(false);
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, gender: "OTHER" }).success,
		).toBe(false);
	});

	it("menolak nomor telepon yang tidak masuk akal", () => {
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, phone: "123" }).success,
		).toBe(false);
		expect(
			EmployeeCreateSchema.safeParse({ ...valid, phone: "abc-defg-hij" })
				.success,
		).toBe(false);
	});
});

describe("EmployeeEditFormSchema", () => {
	it("password boleh kosong (= tidak diganti)", () => {
		expect(
			EmployeeEditFormSchema.safeParse({ ...valid, password: "" }).success,
		).toBe(true);
	});

	it("jika diisi tetap harus 8–72 karakter", () => {
		expect(
			EmployeeEditFormSchema.safeParse({ ...valid, password: "pendek" })
				.success,
		).toBe(false);
		expect(
			EmployeeEditFormSchema.safeParse({ ...valid, password: "PasswordBaru1." })
				.success,
		).toBe(true);
	});
});
