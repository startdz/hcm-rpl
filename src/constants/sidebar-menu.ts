import type { LinkProps } from "@tanstack/react-router";
import {
	BadgeCheck,
	Building2,
	CalendarClock,
	CalendarDays,
	CalendarPlus,
	ClipboardCheck,
	ClipboardList,
	FileText,
	LayoutDashboard,
	type LucideIcon,
	Tags,
	Users,
} from "lucide-react";

export type NavRole = "STAFF" | "MANAGER" | "HR" | "ADMIN";

type NavItem = {
	title: string;
	url: LinkProps["to"];
	icon: LucideIcon;
	roles: NavRole[];
};

type NavGroup = {
	label: string;
	items: NavItem[];
};

const ALL: NavRole[] = ["STAFF", "MANAGER", "HR", "ADMIN"];
const EMPLOYEE_SELF: NavRole[] = ["STAFF", "MANAGER"];
const LEAD: NavRole[] = ["MANAGER", "HR", "ADMIN"];

const NAV_GROUPS: NavGroup[] = [
	{
		label: "Utama",
		items: [
			{
				title: "Dashboard",
				url: "/dashboard",
				icon: LayoutDashboard,
				roles: ALL,
			},
		],
	},
	{
		label: "Cuti Saya",
		items: [
			{
				title: "Sisa Cuti",
				url: "/my-leave/balance",
				icon: CalendarClock,
				roles: EMPLOYEE_SELF,
			},
			{
				title: "Ajukan Cuti",
				url: "/my-leave/new",
				icon: CalendarPlus,
				roles: EMPLOYEE_SELF,
			},
			{
				title: "Status Pengajuan",
				url: "/my-leave/requests",
				icon: ClipboardList,
				roles: EMPLOYEE_SELF,
			},
		],
	},
	{
		label: "Persetujuan",
		items: [
			// URL sama, judul beda per role. Isi halaman difilter di server (scope).
			{
				title: "Review Pengajuan",
				url: "/approvals",
				icon: ClipboardCheck,
				roles: ["MANAGER"],
			},
			{
				title: "Persetujuan Final",
				url: "/approvals",
				icon: BadgeCheck,
				roles: ["HR"],
			},
		],
	},
	{
		label: "Data",
		items: [
			{
				title: "Data Cuti",
				url: "/leave-requests",
				icon: CalendarDays,
				roles: LEAD,
			},
			{ title: "Karyawan", url: "/employees", icon: Users, roles: LEAD },
			{ title: "Laporan Cuti", url: "/reports", icon: FileText, roles: LEAD },
		],
	},
	{
		label: "Master Data",
		items: [
			{
				title: "Department",
				url: "/departments",
				icon: Building2,
				roles: ["ADMIN"],
			},
			{
				title: "Jenis Cuti",
				url: "/leave-types",
				icon: Tags,
				roles: ["ADMIN"],
			},
		],
	},
];

export const getNavGroups = (role: NavRole) =>
	NAV_GROUPS.map((group) => ({
		...group,
		items: group.items.filter((item) => item.roles.includes(role)),
	})).filter((group) => group.items.length > 0);

export const ROLE_LABEL: Record<NavRole, string> = {
	STAFF: "Staff",
	MANAGER: "Manager",
	HR: "HR",
	ADMIN: "Admin",
};
