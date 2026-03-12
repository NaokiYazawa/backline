"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@backline/ui/components/ui/card";
import { Skeleton } from "@backline/ui/components/ui/skeleton";
import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { InvitationsList } from "./invitations-list";
import { InviteMemberForm } from "./invite-member-form";
import { MembersList } from "./members-list";

type FullOrganization = Awaited<
  ReturnType<typeof authClient.organization.getFullOrganization>
>["data"];

export function MembersContent() {
  const activeOrg = authClient.useActiveOrganization();

  if (activeOrg.isPending) {
    return <MembersLoadingSkeleton />;
  }

  if (!activeOrg.data) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">
          No active organization. Please select or create one.
        </p>
      </div>
    );
  }

  // key pattern: when activeOrg changes, React unmounts and remounts
  // the inner component, resetting all state automatically.
  return <MembersContentInner key={activeOrg.data.id} />;
}

function MembersLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-24" />
        </CardHeader>
        <CardContent className="space-y-4">
          {["a", "b", "c"].map((id) => (
            <div key={id} className="flex items-center gap-3">
              <Skeleton className="size-8 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="h-5 w-16" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function MembersContentInner() {
  const [org, setOrg] = useState<FullOrganization>(null);
  const [loading, setLoading] = useState(true);

  // Fetch on mount with race condition cleanup.
  // This Effect is valid: synchronizing with an external system (API)
  // when the component is displayed to the user.
  useEffect(() => {
    let ignore = false;
    authClient.organization.getFullOrganization().then(({ data }) => {
      if (!ignore) {
        setOrg(data);
        setLoading(false);
      }
    });
    return () => {
      ignore = true;
    };
  }, []);

  const refetch = useCallback(async () => {
    const { data } = await authClient.organization.getFullOrganization();
    setOrg(data);
  }, []);

  if (loading) {
    return <MembersLoadingSkeleton />;
  }

  if (!org) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">
          Failed to load organization data.
        </p>
      </div>
    );
  }

  const pendingInvitations = org.invitations.filter(
    (inv: { status: string }) => inv.status === "pending",
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bold text-2xl">{org.name} - Members</h1>
        <p className="text-muted-foreground text-sm">
          Manage members and invitations for your organization.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>
            {org.members.length} member{org.members.length !== 1 && "s"} in this
            organization
          </CardDescription>
          <InviteMemberForm onInvited={refetch} />
        </CardHeader>
        <CardContent>
          <MembersList members={org.members} onUpdated={refetch} />
        </CardContent>
      </Card>

      {pendingInvitations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Invitations</CardTitle>
            <CardDescription>
              {pendingInvitations.length} pending invitation
              {pendingInvitations.length !== 1 && "s"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InvitationsList
              invitations={org.invitations}
              onUpdated={refetch}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
