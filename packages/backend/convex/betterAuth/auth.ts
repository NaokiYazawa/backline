import { createAuth } from "../auth";

// This file is used by the Better Auth CLI to generate the schema.
// It exports a dummy auth instance for schema introspection.
// biome-ignore lint/suspicious/noExplicitAny: CLI needs a dummy context
export const auth = createAuth({} as any);
