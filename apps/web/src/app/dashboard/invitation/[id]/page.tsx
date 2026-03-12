import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth-server";
import { AcceptInvitationContent } from "./_components/accept-invitation-content";

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!(await isAuthenticated())) {
    redirect(`/dashboard/sign-in?callbackUrl=/dashboard/invitation/${id}`);
  }

  return <AcceptInvitationContent invitationId={id} />;
}
