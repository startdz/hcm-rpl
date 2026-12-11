import { createServerFn } from "@tanstack/react-start";
import {
	deleteCookie,
	getCookie,
	getRequestHeader,
	getRequestIP,
	setCookie,
} from "@tanstack/react-start/server";
import { errors } from "jose";
import { AppError } from "#/lib/app-error";
import {
	ACCESS_COOKIE,
	ACCESS_TOKEN_MAX_AGE,
	REFRESH_COOKIE,
	REFRESH_TOKEN_MAX_AGE,
	verifyAccessToken,
} from "#/lib/token";
import {
	currentUserRepoFn,
	loginRepoFn,
	logoutRepoFn,
} from "#/repositories/repo.auth";
import { LoginSchema } from "#/schemas/schema.auth";

const cookieOptions = (maxAge: number) =>
	({
		httpOnly: true, // tidak bisa dibaca JavaScript browser (aman dari XSS)
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge,
	}) as const;

export const loginFn = createServerFn({ method: "POST" })
	.validator(LoginSchema)
	.handler(async ({ data }) => {
		const { accessToken, refreshToken, user } = await loginRepoFn(data, {
			ip: getRequestIP({ xForwardedFor: true }) ?? null,
			userAgent: getRequestHeader("user-agent") ?? null,
		});

		setCookie(ACCESS_COOKIE, accessToken, cookieOptions(ACCESS_TOKEN_MAX_AGE));
		setCookie(
			REFRESH_COOKIE,
			refreshToken,
			cookieOptions(REFRESH_TOKEN_MAX_AGE),
		);

		// token tidak dikirim ke client, cukup data user
		return { user };
	});

export const currentUserFn = createServerFn({ method: "GET" }).handler(
	async () => {
		const token = getCookie(ACCESS_COOKIE);
		if (!token) return null;

		try {
			const { sid, uid } = await verifyAccessToken(token);
			const { results } = await currentUserRepoFn({
				session_id: sid,
				user_id: uid,
			});
			return results;
		} catch (error) {
			// Token rusak / kedaluwarsa: anggap belum login
			// (nanti di sinilah alur refresh token bisa dipasang)
			if (error instanceof errors.JOSEError) return null;

			// Session di DB tidak valid (revoked, expired, akun nonaktif)
			if (error instanceof AppError && error.code === "UNAUTHORIZED") {
				deleteCookie(ACCESS_COOKIE, { path: "/" });
				deleteCookie(REFRESH_COOKIE, { path: "/" });
				return null;
			}

			throw error; // error tak terduga (DB mati, dll) jangan ditelan
		}
	},
);

export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
	const accessToken = getCookie(ACCESS_COOKIE);
	const refreshToken = getCookie(REFRESH_COOKIE);

	let sid: string | undefined;
	let uid: string | undefined;

	if (accessToken) {
		try {
			({ sid, uid } = await verifyAccessToken(accessToken));
		} catch (error) {
			// token rusak/kedaluwarsa: lanjut saja, session dicari lewat refresh token
			if (!(error instanceof errors.JOSEError)) throw error;
		}
	}

	try {
		await logoutRepoFn({
			session_id: sid,
			user_id: uid,
			refresh_token: refreshToken,
		});
	} finally {
		// cookie selalu dihapus, walaupun query DB gagal
		deleteCookie(ACCESS_COOKIE, { path: "/" });
		deleteCookie(REFRESH_COOKIE, { path: "/" });
	}

	return { success: true };
});
