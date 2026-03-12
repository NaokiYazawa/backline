import { createClient, type GenericCtx } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { type BetterAuthOptions, betterAuth } from "better-auth/minimal";
import { organization } from "better-auth/plugins";
import { Resend } from "resend";
import { components } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import { query } from "./_generated/server";
import authConfig from "./auth.config";
import authSchema from "./betterAuth/schema";

const siteUrl = process.env.SITE_URL as string;

export const authComponent = createClient<DataModel, typeof authSchema>(
  components.betterAuth,
  {
    local: {
      schema: authSchema,
    },
  },
);

export function createAuthOptions(ctx: GenericCtx<DataModel>) {
  const publicSiteUrl = process.env.PUBLIC_SITE_URL;
  const cookieDomain = process.env.AUTH_COOKIE_DOMAIN;

  return {
    baseURL: siteUrl,
    trustedOrigins: [siteUrl, ...(publicSiteUrl ? [publicSiteUrl] : [])],
    database: authComponent.adapter(ctx),
    advanced: {
      ...(cookieDomain
        ? {
            crossSubDomainCookies: {
              enabled: true,
              domain: cookieDomain,
            },
          }
        : {}),
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    plugins: [
      convex({
        authConfig,
        jwksRotateOnTokenGenerationError: true,
      }),
      organization({
        async sendInvitationEmail(data) {
          const resend = new Resend(process.env.RESEND_API_KEY);
          const inviteLink = `${siteUrl}/dashboard/invitation/${data.id}`;
          await resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL as string,
            to: [data.email],
            subject: `${data.inviter.user.name} invited you to ${data.organization.name}`,
            html: `
              <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>You've been invited!</h2>
                <p><strong>${data.inviter.user.name}</strong> has invited you to join <strong>${data.organization.name}</strong> as a <strong>${data.role}</strong>.</p>
                <a href="${inviteLink}" style="display: inline-block; padding: 12px 24px; background-color: #171717; color: #ffffff; text-decoration: none; border-radius: 6px; margin-top: 16px;">Accept Invitation</a>
                <p style="margin-top: 24px; color: #666; font-size: 14px;">If you didn't expect this invitation, you can safely ignore this email.</p>
              </div>
            `,
          });
        },
      }),
    ],
  } satisfies BetterAuthOptions;
}

export function createAuth(ctx: GenericCtx<DataModel>) {
  return betterAuth(createAuthOptions(ctx));
}

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    return await authComponent.safeGetAuthUser(ctx);
  },
});
