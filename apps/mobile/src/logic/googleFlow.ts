// The Android Google sign-in flow as plain logic (the native module is injected, so it is unit-tested without a phone).
//
// What went wrong on a real phone: the account picker sometimes never opened (the native signIn() promise never
// settled), the next tap then failed with IN_PROGRESS ("already open") for ever, and the busy spinner never cleared.
// So: every attempt first resets the Google client (signOut + configure), signIn() has a timeout so the screen is never
// left waiting, an earlier unsettled signIn() is given a moment to finish, a picker that closed instantly is retried
// once, and IN_PROGRESS is retried once after a reset before it is reported.

export type GoogleCode = "google/timeout" | "google/in-progress" | "google/no-picker" | "google/no-id-token" | "google/play-services";

export interface SignInResult { type: string; data?: { idToken?: string | null } | null }

/** The few calls of @react-native-google-signin that the flow uses (error codes are the library's own strings). */
export interface GoogleClient {
  configure(): void;
  hasPlayServices(): Promise<unknown>;
  signIn(): Promise<SignInResult>;
  signOut(): Promise<unknown>;
  /** The library's code of an error (SIGN_IN_CANCELLED, IN_PROGRESS, PLAY_SERVICES_NOT_AVAILABLE), else undefined. */
  codeOf(e: unknown): string | undefined;
}

export interface FlowOptions {
  /** How long the picker may stay open before we give up and free the screen. */
  signInTimeoutMs: number;
  /** Cap for the cheap calls (play services check, reset) so none of them can hang the flow. */
  stepTimeoutMs: number;
  /** How long to wait for an earlier, unsettled signIn() before starting a new one. */
  settleWaitMs: number;
  /** A "cancel" faster than this means the picker never showed. */
  instantCancelMs: number;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
}

export const DEFAULT_FLOW: FlowOptions = {
  signInTimeoutMs: 120_000, stepTimeoutMs: 8_000, settleWaitMs: 1_500, instantCancelMs: 700,
  now: () => Date.now(), sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
};

export const googleError = (code: GoogleCode, message: string) => Object.assign(new Error(message), { code });

const TIMED_OUT = { timedOut: true } as const;

/** Resolves with the promise's value, or TIMED_OUT after `ms` (the promise itself is left running). */
function race<T>(p: Promise<T>, ms: number, sleep: FlowOptions["sleep"]): Promise<T | typeof TIMED_OUT> {
  return Promise.race([p, sleep(ms).then(() => TIMED_OUT as typeof TIMED_OUT)]);
}

export interface GoogleFlow {
  /** The Google id token, or null when the person cancelled. Failures throw with a `code` (see GoogleCode). */
  idToken(): Promise<string | null>;
  signOut(): Promise<void>;
}

export function createGoogleFlow(client: GoogleClient, opts: Partial<FlowOptions> = {}): GoogleFlow {
  const o: FlowOptions = { ...DEFAULT_FLOW, ...opts };
  // The last native signIn() that has not settled yet (a picker the person is still in, or one that never opened).
  let unsettled: Promise<unknown> | null = null;

  const quiet = async (fn: () => Promise<unknown> | void) => {
    try { await race(Promise.resolve(fn()), o.stepTimeoutMs, o.sleep); } catch { /* best effort */ }
  };

  /** Forget the chosen account and re-apply the config, so the next signIn() starts from a clean client. */
  const reset = async () => {
    await quiet(() => client.signOut());
    try { client.configure(); } catch { /* configure again on the next attempt */ }
  };

  type Outcome = { kind: "token"; token: string } | { kind: "cancelled" } | { kind: "instant" } | { kind: "inProgress" };

  async function attempt(): Promise<Outcome> {
    const started = o.now();
    const call = client.signIn();
    unsettled = call;
    const clear = () => { if (unsettled === call) unsettled = null; };
    call.then(clear, clear);
    let res: SignInResult | typeof TIMED_OUT;
    try {
      res = await race(call, o.signInTimeoutMs, o.sleep);
    } catch (e) {
      const c = client.codeOf(e);
      if (c === "SIGN_IN_CANCELLED") return { kind: o.now() - started < o.instantCancelMs ? "instant" : "cancelled" };
      if (c === "IN_PROGRESS") return { kind: "inProgress" };
      if (c === "PLAY_SERVICES_NOT_AVAILABLE") throw googleError("google/play-services", "no play services");
      throw e;
    }
    if ("timedOut" in res) throw googleError("google/timeout", "Google sign-in timed out");
    if (res.type !== "success") return { kind: o.now() - started < o.instantCancelMs ? "instant" : "cancelled" };
    const token = res.data?.idToken;
    if (!token) throw googleError("google/no-id-token", "Google returned no id token");
    return { kind: "token", token };
  }

  return {
    async idToken() {
      try { await race(client.hasPlayServices(), o.stepTimeoutMs, o.sleep); } catch (e) {
        if (client.codeOf(e) === "PLAY_SERVICES_NOT_AVAILABLE") throw googleError("google/play-services", "no play services");
        // anything else: let signIn() report the real problem
      }
      // A previous attempt may still be open or stuck: give it a moment, then start fresh anyway.
      if (unsettled) await race(unsettled.catch(() => {}), o.settleWaitMs, o.sleep);
      await reset();

      let out = await attempt();
      // The picker closed at once, or a stale request blocked us: reset the client and try one more time.
      if (out.kind === "instant" || out.kind === "inProgress") {
        const wasInProgress = out.kind === "inProgress";
        await reset();
        if (wasInProgress) await o.sleep(o.settleWaitMs);
        out = await attempt();
      }
      switch (out.kind) {
        case "token": return out.token;
        case "cancelled": return null;
        case "instant": throw googleError("google/no-picker", "picker closed immediately");
        case "inProgress": throw googleError("google/in-progress", "in progress");
      }
    },
    async signOut() { await quiet(() => client.signOut()); },
  };
}
