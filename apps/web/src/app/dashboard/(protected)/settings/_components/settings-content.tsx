"use client";

import { Skeleton } from "@backline/ui/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { OrgNameForm } from "./org-name-form";

export function SettingsContent() {
  const activeOrg = authClient.useActiveOrganization();

  if (activeOrg.isPending) {
    return <SettingsLoadingSkeleton />;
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

  return <SettingsContentInner key={activeOrg.data.id} org={activeOrg.data} />;
}

function SettingsLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-10 w-full max-w-md" />
        <Skeleton className="h-10 w-24" />
      </div>
    </div>
  );
}

function SettingsContentInner({
  org,
}: {
  org: { id: string; name: string; slug: string; logo?: string | null };
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bold text-2xl">General Settings</h1>
        <p className="text-muted-foreground text-sm">
          Manage your organization settings.
        </p>
      </div>

      <OrgNameForm orgId={org.id} currentName={org.name} />
    </div>
  );
}
