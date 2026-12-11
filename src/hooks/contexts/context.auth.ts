import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type State = {
	email: string;
	username: string;
	phone: string;
};

type Action = {
	setEmail: (
		state: State["email"] | ((prev: State["email"]) => State["email"]),
	) => void;
	setUsername: (
		state: State["email"] | ((prev: State["email"]) => State["email"]),
	) => void;
	setPhone: (
		state: State["phone"] | ((prev: State["phone"]) => State["phone"]),
	) => void;
	clearDraft: () => void;
};

export type Store = State & Action;

export const useAuthStore = create<Store>()(
	persist(
		(set) => ({
			username: "",
			email: "",
			phone: "",

			setEmail: (current) =>
				set((state) => ({
					email: typeof current === "function" ? current(state.email) : current,
				})),

			setPhone: (current) =>
				set((state) => ({
					phone: typeof current === "function" ? current(state.phone) : current,
				})),

			setUsername: (current) =>
				set((state) => ({
					username:
						typeof current === "function" ? current(state.username) : current,
				})),

			clearDraft: () =>
				set({
					username: "",
					phone: "",
					email: "",
				}),
		}),

		{
			name: "auth-context-draft",
			storage: createJSONStorage(() => localStorage),
		},
	),
);
