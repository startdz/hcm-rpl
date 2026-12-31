import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "#/test/render-with-router";
import { ErrorPage, NotFoundPage, PendingPage } from "./fallback";

describe("NotFoundPage", () => {
	it("menampilkan pesan 404 dan tautan ke beranda", async () => {
		renderWithRouter(<NotFoundPage />);

		expect(
			await screen.findByRole("heading", { name: "Halaman ini tidak ada" }),
		).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "Ke beranda" })).toHaveAttribute(
			"href",
			"/",
		);
		expect(screen.getByRole("button", { name: "Kembali" })).toBeInTheDocument();
	});
});

describe("ErrorPage", () => {
	const props = (error: unknown, reset = vi.fn()) =>
		({ error, reset, info: undefined }) as Parameters<typeof ErrorPage>[0];

	it("menampilkan detail error saat development", async () => {
		renderWithRouter(
			<ErrorPage {...props(new Error("koneksi database putus"))} />,
		);

		expect(
			await screen.findByText("koneksi database putus"),
		).toBeInTheDocument();
		expect(screen.getByText("Detail untuk developer")).toBeInTheDocument();
	});

	it("tidak crash saat yang dilempar bukan Error (string)", async () => {
		renderWithRouter(<ErrorPage {...props("sesuatu yang aneh")} />);

		expect(await screen.findByText("sesuatu yang aneh")).toBeInTheDocument();
	});

	it("tombol Coba lagi memanggil reset", async () => {
		const reset = vi.fn();
		const user = userEvent.setup();
		renderWithRouter(<ErrorPage {...props(new Error("x"), reset)} />);

		await user.click(await screen.findByRole("button", { name: "Coba lagi" }));

		expect(reset).toHaveBeenCalledTimes(1);
	});

	it("rincian developer disembunyikan di production", async () => {
		vi.stubEnv("DEV", false);
		renderWithRouter(<ErrorPage {...props(new Error("rahasia internal"))} />);

		expect(
			await screen.findByRole("heading", { name: /tidak berjalan semestinya/ }),
		).toBeInTheDocument();
		expect(screen.queryByText("rahasia internal")).not.toBeInTheDocument();

		vi.unstubAllEnvs();
	});
});

describe("PendingPage", () => {
	it("memiliki role status agar diumumkan pembaca layar", () => {
		render(<PendingPage />); // tidak butuh router

		expect(screen.getByRole("status")).toHaveTextContent("Memuat halaman...");
	});
});
