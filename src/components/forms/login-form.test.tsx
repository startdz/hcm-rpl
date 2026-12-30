import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { loginFn } from "#/functions/fn.auth";
import { renderWithRouter } from "#/test/render-with-router";
import { LoginForm } from "./login-form";

vi.mock("#/functions/fn.auth", () => ({ loginFn: vi.fn(), logoutFn: vi.fn() }));

describe("LoginForm", () => {
	it("mengirim email dan password ke server function", async () => {
		vi.mocked(loginFn).mockResolvedValue({
			user: { full_name: "Admin" },
		} as never);
		const user = userEvent.setup();
		renderWithRouter(<LoginForm />);

		await user.type(
			// pakai placeholder: <label> dan <input> punya id yang sama (lihat login-form.tsx)
			await screen.findByPlaceholderText("Enter your email company"),
			"admin@company.test",
		);
		await user.type(
			screen.getByPlaceholderText("Enter your password"),
			"Password123.",
		);
		// Selama validator async berjalan (±2 detik) label tombol berubah
		// menjadi "Please complete required field.", jadi tunggu sampai "Login"
		await user.click(
			await screen.findByRole("button", { name: "Login" }, { timeout: 5000 }),
		);

		await waitFor(() =>
			expect(vi.mocked(loginFn).mock.calls[0]?.[0]).toEqual({
				data: { email: "admin@company.test", password: "Password123." },
			}),
		);
	}, 10_000);
});
