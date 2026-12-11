import { Link, useLocation } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";
import {
	getNavGroups,
	type NavRole,
	ROLE_LABEL,
} from "#/constants/sidebar-menu";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarRail,
} from "@/components/ui/sidebar";
import { NavUser } from "./nav-user";

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
	user: {
		full_name: string;
		email: string;
		role: NavRole;
	};
};

export function AppSidebar({ user, ...props }: AppSidebarProps) {
	const pathname = useLocation({ select: (l) => l.pathname });
	const groups = getNavGroups(user.role);

	return (
		<Sidebar collapsible="icon" {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton size="lg" render={<Link to="/dashboard" />}>
							<div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
								<CalendarDays className="size-4" />
							</div>
							<div className="grid flex-1 text-left text-sm leading-tight">
								<span className="truncate font-medium">Sistem Cuti</span>
								<span className="truncate text-xs">
									{ROLE_LABEL[user.role]}
								</span>
							</div>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>

			<SidebarContent>
				{groups.map((group) => (
					<SidebarGroup key={group.label}>
						<SidebarGroupLabel>{group.label}</SidebarGroupLabel>
						<SidebarMenu>
							{group.items.map((item) => {
								const isActive =
									pathname === item.url || pathname.startsWith(`${item.url}/`);

								return (
									<SidebarMenuItem key={item.title}>
										<SidebarMenuButton
											tooltip={item.title}
											isActive={isActive}
											render={<Link to={item.url} />}
										>
											<item.icon />
											<span>{item.title}</span>
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroup>
				))}
			</SidebarContent>

			<SidebarFooter>
				<NavUser
					user={{ name: user.full_name, email: user.email, avatar: "" }}
				/>
			</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	);
}
