"use client";

import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import z from "zod";
import { authClient } from "@/lib/auth-client";

export function useInviteMemberForm(onInvited: () => void) {
  return useForm({
    defaultValues: {
      email: "",
      role: "member" as "member" | "admin",
    },
    onSubmit: async ({ value }) => {
      const { error } = await authClient.organization.inviteMember({
        email: value.email,
        role: value.role,
      });
      if (error) {
        toast.error(error.message || "Failed to send invitation");
      } else {
        toast.success(`Invitation sent to ${value.email}`);
        onInvited();
      }
    },
    validators: {
      onSubmit: z.object({
        email: z.email("Invalid email address"),
        role: z.enum(["member", "admin"]),
      }),
    },
  });
}
