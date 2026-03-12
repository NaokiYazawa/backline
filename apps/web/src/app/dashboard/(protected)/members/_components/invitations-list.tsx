"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@backline/ui/components/ui/alert-dialog";
import { Badge } from "@backline/ui/components/ui/badge";
import { Button } from "@backline/ui/components/ui/button";
import { MailIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

type Invitation = {
  id: string;
  email: string;
  role: string;
  status: string;
};

export function InvitationsList({
  invitations,
  onUpdated,
}: {
  invitations: Invitation[];
  onUpdated: () => void;
}) {
  const pendingInvitations = invitations.filter(
    (inv) => inv.status === "pending",
  );

  const handleCancel = async (invitationId: string) => {
    const { error } = await authClient.organization.cancelInvitation({
      invitationId,
    });
    if (error) {
      toast.error(error.message || "Failed to cancel invitation");
    } else {
      toast.success("Invitation cancelled");
      onUpdated();
    }
  };

  if (pendingInvitations.length === 0) return null;

  return (
    <div className="divide-y">
      {pendingInvitations.map((invitation) => (
        <InvitationRow
          key={invitation.id}
          invitation={invitation}
          onCancel={handleCancel}
        />
      ))}
    </div>
  );
}

function InvitationRow({
  invitation,
  onCancel,
}: {
  invitation: Invitation;
  onCancel: (invitationId: string) => Promise<void>;
}) {
  const [cancelling, setCancelling] = useState(false);

  return (
    <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
        <MailIcon className="size-4 text-muted-foreground" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-sm leading-tight">
          {invitation.email}
        </p>
        <p className="text-muted-foreground text-xs capitalize">
          {invitation.role}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="outline">Pending</Badge>

        <AlertDialog>
          <AlertDialogTrigger
            render={<Button variant="ghost" size="icon-sm" />}
          >
            <XIcon className="size-4" />
            <span className="sr-only">Cancel invitation</span>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel invitation</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to cancel the invitation to{" "}
                {invitation.email}? They will no longer be able to join this
                organization using this invite.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={cancelling}
                onClick={async () => {
                  setCancelling(true);
                  await onCancel(invitation.id);
                  setCancelling(false);
                }}
              >
                {cancelling ? "Cancelling..." : "Cancel invitation"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
