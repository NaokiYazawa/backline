"use client";

import { api } from "@backline/backend/convex/_generated/api";
import {
  AppSidebar,
  type AppSidebarUser,
  type Team,
} from "@backline/ui/components/app-sidebar";
import { useQuery } from "convex/react";
import { BuildingIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { CreateOrgDialog } from "./create-org-dialog";

export function AppSidebarWrapper() {
  const router = useRouter();
  const currentUser = useQuery(api.auth.getCurrentUser);
  const orgs = authClient.useListOrganizations();
  const activeOrg = authClient.useActiveOrganization();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const creatingDefaultOrg = useRef(false);

  // Auto-create default org if user has none
  useEffect(() => {
    if (
      orgs.data &&
      orgs.data.length === 0 &&
      !orgs.isPending &&
      !creatingDefaultOrg.current
    ) {
      creatingDefaultOrg.current = true;
      authClient.organization
        .create({
          name: "Personal Workspace",
          slug: `personal-${Date.now()}`,
        })
        .then(() => {
          orgs.refetch();
        })
        .finally(() => {
          creatingDefaultOrg.current = false;
        });
    }
  }, [orgs.data, orgs.isPending, orgs.refetch]);

  // Auto-set active org if none is set
  useEffect(() => {
    if (
      orgs.data &&
      orgs.data.length > 0 &&
      !activeOrg.data &&
      !activeOrg.isPending
    ) {
      const firstOrg = orgs.data[0];
      if (firstOrg) {
        authClient.organization.setActive({ organizationId: firstOrg.id });
      }
    }
  }, [orgs.data, activeOrg.data, activeOrg.isPending]);

  const handleTeamChange = useCallback((teamId: string) => {
    authClient.organization.setActive({ organizationId: teamId });
  }, []);

  const handleSignOut = useCallback(async () => {
    await authClient.signOut();
    router.push("/dashboard/sign-in");
  }, [router]);

  const user: AppSidebarUser = currentUser
    ? {
        name: currentUser.name,
        email: currentUser.email,
        avatar: currentUser.image ?? "",
      }
    : { name: "", email: "", avatar: "" };

  const teams: Team[] = (orgs.data ?? []).map((org) => ({
    id: org.id,
    name: org.name,
    logo: <BuildingIcon className="size-4" />,
    plan: "Free",
  }));

  return (
    <>
      <AppSidebar
        user={user}
        teams={teams}
        activeTeamId={activeOrg.data?.id}
        onTeamChange={handleTeamChange}
        onCreateTeam={() => setShowCreateDialog(true)}
        onSignOut={handleSignOut}
      />
      <CreateOrgDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onCreated={(orgId) => {
          authClient.organization.setActive({ organizationId: orgId });
          orgs.refetch();
        }}
      />
    </>
  );
}
