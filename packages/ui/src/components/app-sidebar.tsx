import { NavMain } from "@backline/ui/components/nav-main";
import { NavUser } from "@backline/ui/components/nav-user";
import { TeamSwitcher } from "@backline/ui/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@backline/ui/components/ui/sidebar";
import { Settings2Icon } from "lucide-react";
import type * as React from "react";

export type NavItem = {
  title: string;
  url: string;
  icon?: React.ReactNode;
  isActive?: boolean;
  items?: { title: string; url: string }[];
};

const defaultNavItems: NavItem[] = [
  {
    title: "Settings",
    url: "#",
    icon: <Settings2Icon />,
    items: [
      { title: "Members", url: "/dashboard/members" },
      { title: "General", url: "/dashboard/settings" },
    ],
  },
];

export type Team = {
  id: string;
  name: string;
  logo: React.ReactNode;
  plan: string;
};

export type AppSidebarUser = {
  name: string;
  email: string;
  avatar: string;
};

export function AppSidebar({
  user,
  teams,
  activeTeamId,
  navItems,
  onTeamChange,
  onCreateTeam,
  onSignOut,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: AppSidebarUser;
  teams: Team[];
  activeTeamId?: string;
  navItems?: NavItem[];
  onTeamChange?: (teamId: string) => void;
  onCreateTeam?: () => void;
  onSignOut?: () => void;
}) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher
          teams={teams}
          activeTeamId={activeTeamId}
          onTeamChange={onTeamChange}
          onCreateTeam={onCreateTeam}
        />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems ?? defaultNavItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} onSignOut={onSignOut} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
