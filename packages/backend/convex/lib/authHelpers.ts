import {
  customCtx,
  customMutation,
  customQuery,
} from "convex-helpers/server/customFunctions";
import { mutation, query } from "../_generated/server";
import { authComponent } from "../auth";

/**
 * 認証済みユーザー用のクエリ。
 * ctx.user に Better Auth の user ドキュメントが付与される。
 */
export const authedQuery = customQuery(
  query,
  customCtx(async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    return { user };
  }),
);

/**
 * 認証済みユーザー用のミューテーション。
 * ctx.user に Better Auth の user ドキュメントが付与される。
 */
export const authedMutation = customMutation(
  mutation,
  customCtx(async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    return { user };
  }),
);
