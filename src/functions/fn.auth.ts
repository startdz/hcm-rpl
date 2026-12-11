import { createServerFn } from "@tanstack/react-start";
import {
	deleteCookie,
	getCookie,
	getRequestHeader,
	getRequestIP,
	setCookie,
} from "@tanstack/react-start/server";
import { errors } from "jose";
import { cookieOptions, getAuthUser } from "#/lib/auth.server";
import {
	ACCESS_COOKIE,
	ACCESS_TOKEN_MAX_AGE,
	REFRESH_COOKIE,
	REFRESH_TOKEN_MAX_AGE,
	verifyAccessToken,
} from "#/lib/token.server";
import { loginRepoFn, logoutRepoFn } from "#/repositories/repo.auth";
import { LoginSchema } from "#/schemas/schema.auth";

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

		return { user };
	});

export const currentUserFn = createServerFn({ method: "GET" }).handler(() =>
	getAuthUser(),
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
