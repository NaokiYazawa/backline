"use client";

import { Button } from "@backline/ui/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export function AcceptInvitationContent({
  invitationId,
}: {
  invitationId: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<"accept" | "reject" | null>(null);

  const handleAccept = async () => {
    setLoading("accept");
    const { error } = await authClient.organization.acceptInvitation({
      invitationId,
    });
    setLoading(null);
    if (error) {
      toast.error(error.message || "Failed to accept invitation");
    } else {
      toast.success("Invitation accepted!");
      router.push("/dashboard");
    }
  };

  const handleReject = async () => {
    setLoading("reject");
    const { error } = await authClient.organization.rejectInvitation({
      invitationId,
    });
    setLoading(null);
    if (error) {
      toast.error(error.message || "Failed to reject invitation");
    } else {
      toast.success("Invitation rejected");
      router.push("/dashboard");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="mx-auto w-full max-w-md space-y-6 p-6 text-center">
        <h1 className="font-bold text-2xl">Organization Invitation</h1>
        <p className="text-muted-foreground">
          You have been invited to join an organization. Would you like to
          accept or reject this invitation?
        </p>
        <div className="flex justify-center gap-4">
          <Button onClick={handleAccept} disabled={loading !== null}>
            {loading === "accept" ? "Accepting..." : "Accept"}
          </Button>
          <Button
            variant="outline"
            onClick={handleReject}
            disabled={loading !== null}
          >
            {loading === "reject" ? "Rejecting..." : "Reject"}
          </Button>
        </div>
      </div>
    </div>
  );
}
