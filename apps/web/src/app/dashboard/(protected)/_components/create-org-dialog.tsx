"use client";

import { Button } from "@backline/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@backline/ui/components/ui/dialog";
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

export function CreateOrgDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (orgId: string) => void;
}) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const slug = toSlug(name);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      const result = await authClient.organization.create({
        name: name.trim(),
        slug: slug || `org-${Date.now()}`,
      });
      if (result.data) {
        toast.success("Organization created");
        onCreated(result.data.id);
        onOpenChange(false);
        setName("");
      } else {
        toast.error("Failed to create organization");
      }
    } catch {
      toast.error("Failed to create organization");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Organization</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="org-name">Name</Label>
              <Input
                id="org-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My Organization"
              />
            </div>
            {slug && (
              <p className="text-muted-foreground text-sm">Slug: {slug}</p>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading || !name.trim()}>
              {loading ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
