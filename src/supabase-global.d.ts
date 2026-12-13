// A small description of the parts of supabase-js that admin.ts uses.
// The library itself is loaded in admin.html from a CDN and creates a global called "supabase".

interface SbError {
  message: string;
}

interface SbResponse {
  data: unknown;
  error: SbError | null;
}

interface SbBuilder extends PromiseLike<SbResponse> {
  select(columns?: string): SbBuilder;
  insert(values: object): SbBuilder;
  update(values: object): SbBuilder;
  delete(): SbBuilder;
  eq(column: string, value: string | number): SbBuilder;
  order(column: string, options?: { ascending?: boolean }): SbBuilder;
}

interface SbSession {
  user: { email?: string };
}

interface SbClient {
  auth: {
    signInWithPassword(credentials: { email: string; password: string }): Promise<{ error: SbError | null }>;
    signOut(): Promise<unknown>;
    getSession(): Promise<{ data: { session: SbSession | null } }>;
  };
  from(table: string): SbBuilder;
  rpc(fn: string): PromiseLike<SbResponse>;
}

declare const supabase: { createClient(url: string, key: string): SbClient } | undefined;
