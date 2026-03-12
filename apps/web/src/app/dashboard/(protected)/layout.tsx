import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth-server";
import { SidebarLayout } from "./_components/sidebar-layout";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAuthenticated())) {
    redirect("/dashboard/sign-in");
  }
  return <SidebarLayout>{children}</SidebarLayout>;
}
