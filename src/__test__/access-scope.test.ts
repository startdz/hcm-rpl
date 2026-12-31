import { describe, expect, it } from "vitest";
import { resolveDepartmentId } from "#/lib/access-scope.server";
import { AppError } from "#/lib/app-error";
import type { AuthUser } from "#/lib/auth.server";

const makeUser = (
	role: AuthUser["role"],
	department_id = "dept-it",
): AuthUser =>
	({
		id: "u1",
		email: "x@company.test",
		username: "x",
		role,
		employee_id: "e1",
		department_id,
		full_name: "Tes",
	}) as AuthUser;

describe("resolveDepartmentId", () => {
	describe("ADMIN dan HR", () => {
		it.each(["ADMIN", "HR"] as const)("%s bebas memilih department", (role) => {
			expect(resolveDepartmentId(makeUser(role), "dept-finance")).toBe(
				"dept-finance",
			);
		});

		it.each([
			"ADMIN",
			"HR",
		] as const)("%s tanpa filter = semua department", (role) => {
			expect(resolveDepartmentId(makeUser(role))).toBeUndefined();
		});
	});

	describe("MANAGER", () => {
		it("dikunci ke department sendiri bila tidak meminta apa-apa", () => {
			expect(resolveDepartmentId(makeUser("MANAGER"))).toBe("dept-it");
		});

		it("boleh meminta department sendiri", () => {
			expect(resolveDepartmentId(makeUser("MANAGER"), "dept-it")).toBe(
				"dept-it",
			);
		});

		it("ditolak 403 bila meminta department lain", () => {
			let error: unknown;
			try {
				resolveDepartmentId(makeUser("MANAGER"), "dept-finance");
			} catch (e) {
				error = e;
			}

			expect(error).toBeInstanceOf(AppError);
			expect((error as AppError).code).toBe("FORBIDDEN");
			expect((error as AppError).statusCode).toBe(403);
		});
	});

	it("STAFF tidak punya akses", () => {
		expect(() => resolveDepartmentId(makeUser("STAFF"))).toThrow(AppError);
	});
});
