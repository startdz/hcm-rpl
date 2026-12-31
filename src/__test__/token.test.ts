import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import {
	generateRefreshToken,
	hashToken,
	signAccessToken,
	verifyAccessToken,
} from "#/lib/token.server";

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET);

describe("access token", () => {
	it("bolak-balik sign → verify mengembalikan sid dan uid", async () => {
		const token = await signAccessToken({ sid: "session-1", uid: "user-1" });
		await expect(verifyAccessToken(token)).resolves.toEqual({
			sid: "session-1",
			uid: "user-1",
		});
	});

	it("menolak token yang sudah dimodifikasi", async () => {
		const token = await signAccessToken({ sid: "s", uid: "u" });
		const [header, payload, signature] = token.split(".");
		const tampered = `${header}.${payload}x.${signature}`;

		await expect(verifyAccessToken(tampered)).rejects.toThrow();
	});

	it("menolak token yang sudah kedaluwarsa", async () => {
		const expired = await new SignJWT({ sid: "s" })
			.setProtectedHeader({ alg: "HS256" })
			.setSubject("u")
			.setExpirationTime(Math.floor(Date.now() / 1000) - 10)
			.sign(secret());

		await expect(verifyAccessToken(expired)).rejects.toThrow();
	});

	it("menolak token yang ditandatangani dengan secret lain", async () => {
		const forged = await new SignJWT({ sid: "s" })
			.setProtectedHeader({ alg: "HS256" })
			.setSubject("u")
			.setExpirationTime("1h")
			.sign(
				new TextEncoder().encode("secret-lain-secret-lain-secret-lain-123"),
			);

		await expect(verifyAccessToken(forged)).rejects.toThrow();
	});

	it("menolak algoritma selain HS256", async () => {
		const hs512 = await new SignJWT({ sid: "s" })
			.setProtectedHeader({ alg: "HS512" })
			.setSubject("u")
			.setExpirationTime("1h")
			.sign(secret());

		await expect(verifyAccessToken(hs512)).rejects.toThrow();
	});
});

describe("refresh token", () => {
	it("acak, aman dipakai di URL/cookie, dan panjangnya sesuai 64 byte", () => {
		const a = generateRefreshToken();
		const b = generateRefreshToken();

		expect(a).not.toBe(b);
		expect(a).toMatch(/^[A-Za-z0-9_-]+$/);
		expect(a).toHaveLength(86); // 64 byte → 86 karakter base64url
	});

	it("hashToken deterministik, 64 karakter hex, dan bukan token aslinya", () => {
		const token = generateRefreshToken();
		const hash = hashToken(token);

		expect(hash).toBe(hashToken(token));
		expect(hash).toMatch(/^[0-9a-f]{64}$/);
		expect(hash).not.toContain(token);
		expect(hashToken("a")).not.toBe(hashToken("b"));
	});
});
