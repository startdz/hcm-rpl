import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useShallow } from "zustand/shallow";
import { toast } from "#/components/ui/toast";
import { loginFn, logoutFn } from "#/functions/fn.auth";
import { useAuthStore } from "../contexts/context.auth";

export const useLoginMutation = () => {
	const router = useRouter();
	const login = useServerFn(loginFn);

	const { setEmail, clearDraft } = useAuthStore(
		useShallow((state) => ({
			setEmail: state.setEmail,
			clearDraft: state.clearDraft,
		})),
	);

	return useMutation({
		mutationFn: login,

		onMutate: (values) => setEmail(values.data.email),

		onSuccess: async (data) => {
			toast.add({
				type: "success",
				title: "Login Successfully",
				description: `Welcome back, ${data.user.full_name}`,
			});
			await router.invalidate();
			await router.navigate({ to: "/dashboard" });
		},

		onError: (error) =>
			toast.add({
				type: "error",
				title: "Login Failed",
				description:
					error?.message ?? "Failed to request login. Internal Server Error",
			}),

		onSettled: () => clearDraft(),
	});
};

export const useLogoutMutation = () => {
	const router = useRouter();
	const queryClient = useQueryClient();
	const logout = useServerFn(logoutFn);

	return useMutation({
		mutationFn: logout,
		onSuccess: () => {
			toast.add({
				type: "success",
				title: "Logout Successfully",
			});
		},
		onError: (error) => {
			toast.add({ type: "error", title: error.message });
		},
		// dijalankan sukses maupun gagal: cookie sudah terhapus di server
		onSettled: async () => {
			await router.navigate({ to: "/sign-in", replace: true });
			queryClient.clear(); // buang cache data user sebelumnya
			await router.invalidate();
		},
	});
};
