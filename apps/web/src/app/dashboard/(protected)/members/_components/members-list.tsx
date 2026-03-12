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
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@backline/ui/components/ui/avatar";
import { Badge } from "@backline/ui/components/ui/badge";
import { Button } from "@backline/ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@backline/ui/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@backline/ui/components/ui/select";
import { MoreHorizontalIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

type Member = {
  id: string;
  role: string;
  user: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
  };
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function MembersList({
  members,
  onUpdated,
}: {
  members: Member[];
  onUpdated: () => void;
}) {
  const handleRoleChange = async (memberId: string, role: string) => {
    const { error } = await authClient.organization.updateMemberRole({
      memberId,
      role: role as "member" | "admin" | "owner",
    });
    if (error) {
      toast.error(error.message || "Failed to update role");
    } else {
      toast.success("Role updated");
      onUpdated();
    }
  };

  const handleRemove = async (memberId: string) => {
    const { error } = await authClient.organization.removeMember({
      memberIdOrEmail: memberId,
    });
    if (error) {
      toast.error(error.message || "Failed to remove member");
    } else {
      toast.success("Member removed");
      onUpdated();
    }
  };

  if (members.length === 0) {
    return (
      <p className="py-4 text-center text-muted-foreground text-sm">
        No members yet.
      </p>
    );
  }

  return (
    <div className="divide-y">
      {members.map((member) => (
        <MemberRow
          key={member.id}
          member={member}
          onRoleChange={handleRoleChange}
          onRemove={handleRemove}
        />
      ))}
    </div>
  );
}

function MemberRow({
  member,
  onRoleChange,
  onRemove,
}: {
  member: Member;
  onRoleChange: (memberId: string, role: string) => Promise<void>;
  onRemove: (memberId: string) => Promise<void>;
}) {
  const [removing, setRemoving] = useState(false);

  return (
    <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <Avatar>
        {member.user.image && <AvatarImage src={member.user.image} />}
        <AvatarFallback>{getInitials(member.user.name)}</AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-sm leading-tight">
          {member.user.name}
        </p>
        <p className="truncate text-muted-foreground text-xs">
          {member.user.email}
        </p>
      </div>

      <div className="flex items-center gap-2">
        {member.role === "owner" ? (
          <Badge variant="secondary">Owner</Badge>
        ) : (
          <Select
            value={member.role}
            onValueChange={(value) => {
              if (value) onRoleChange(member.id, value);
            }}
          >
            <SelectTrigger className="h-7 w-[100px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="member">Member</SelectItem>
            </SelectContent>
          </Select>
        )}

        {member.role !== "owner" && (
          <AlertDialog>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" size="icon-sm" />}
              >
                <MoreHorizontalIcon className="size-4" />
                <span className="sr-only">Actions</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <AlertDialogTrigger
                    nativeButton={false}
                    render={
                      <DropdownMenuItem variant="destructive">
                        <Trash2Icon />
                        Remove member
                      </DropdownMenuItem>
                    }
                  />
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove member</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to remove {member.user.name} from this
                  organization? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  disabled={removing}
                  onClick={async () => {
                    setRemoving(true);
                    await onRemove(member.id);
                    setRemoving(false);
                  }}
                >
                  {removing ? "Removing..." : "Remove"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
}
