import { ConvexError } from "convex/values";
import { components } from "../_generated/api";
import type { QueryCtx } from "../_generated/server";

interface MemberDoc {
  _id: string;
  _creationTime: number;
  organizationId: string;
  userId: string;
  role: string;
  createdAt: number;
}

/**
 * 組織メンバーを取得（未所属なら null）。
 * Better Auth コンポーネントの member テーブルを参照する。
 */
export async function getOrgMember(
  ctx: QueryCtx,
  organizationId: string,
  userId: string,
): Promise<MemberDoc | null> {
  const result = await ctx.runQuery(components.betterAuth.adapter.findOne, {
    model: "member" as const,
    where: [
      {
        field: "organizationId",
        operator: "eq" as const,
        value: organizationId,
      },
      { field: "userId", operator: "eq" as const, value: userId },
    ],
  });
  return (result as MemberDoc) ?? null;
}

/** 組織メンバーであることを強制（メンバーでなければ ConvexError） */
export async function ensureOrgMember(
  ctx: QueryCtx,
  organizationId: string,
  userId: string,
): Promise<MemberDoc> {
  const member = await getOrgMember(ctx, organizationId, userId);
  if (!member) {
    throw new ConvexError("Not a member of this organization");
  }
  return member;
}

/** owner または admin であることを強制 */
export async function ensureOrgAdmin(
  ctx: QueryCtx,
  organizationId: string,
  userId: string,
): Promise<MemberDoc> {
  const member = await ensureOrgMember(ctx, organizationId, userId);
  if (member.role !== "owner" && member.role !== "admin") {
    throw new ConvexError("Admin privileges required");
  }
  return member;
}
