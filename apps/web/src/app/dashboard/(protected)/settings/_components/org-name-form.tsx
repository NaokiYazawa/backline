"use client";

import { Button } from "@backline/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@backline/ui/components/ui/card";
import { Input } from "@backline/ui/components/ui/input";
import { Label } from "@backline/ui/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

function toSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function OrgNameForm({
  orgId,
  currentName,
}: {
  orgId: string;
  currentName: string;
}) {
  const [name, setName] = useState(currentName);
  const [saving, setSaving] = useState(false);

  const trimmedName = name.trim();
  const hasChanged = trimmedName !== currentName;
  const isValid = trimmedName.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasChanged || !isValid) return;

    setSaving(true);
    try {
      const slug = toSlug(trimmedName) || `org-${Date.now()}`;
      const { error } = await authClient.organization.update({
        data: { name: trimmedName, slug },
        organizationId: orgId,
      });

      if (error) {
        toast.error(error.message || "Failed to update organization name");
      } else {
        toast.success("Organization name updated");
      }
    } catch {
      toast.error("Failed to update organization name");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>Organization Name</CardTitle>
          <CardDescription>
            The name of your organization. This will be displayed across the
            application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid max-w-md gap-2">
            <Label htmlFor="org-name">Name</Label>
            <Input
              id="org-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Organization name"
            />
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button type="submit" disabled={saving || !hasChanged || !isValid}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
