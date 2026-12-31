import { describe, expect, it } from "vitest";
import { safeRedirect } from "#/lib/safe-redirect";

describe("safeRedirect", () => {
	it("menerima path internal", () => {
		expect(safeRedirect("/my-leave/new")).toBe("/my-leave/new");
		expect(safeRedirect("/leave-requests?status=APPROVED")).toBe(
			"/leave-requests?status=APPROVED",
		);
	});

	it("memakai fallback jika kosong", () => {
		expect(safeRedirect(undefined)).toBe("/dashboard");
		expect(safeRedirect("")).toBe("/dashboard");
	});

	it.each([
		"https://situs-jahat.com",
		"//situs-jahat.com",
		"/\\situs-jahat.com",
		"javascript:alert(1)",
		"dashboard", // tanpa slash di depan
	])("menolak %s (open redirect)", (value) => {
		expect(safeRedirect(value)).toBe("/dashboard");
	});

	it("tidak mengembalikan ke halaman login", () => {
		expect(safeRedirect("/login")).toBe("/dashboard");
	});

	it("fallback bisa diganti", () => {
		expect(safeRedirect("//x", "/")).toBe("/");
	});
});
