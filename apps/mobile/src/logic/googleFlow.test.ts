import { describe, expect, it } from "vitest";
import { createGoogleFlow, type GoogleClient, type SignInResult } from "./googleFlow";

type Step = () => Promise<SignInResult>;
const never = () => new Promise<SignInResult>(() => {});
const ok = (idToken: string | null = "tok"): Step => async () => ({ type: "success", data: { idToken } });
const cancelled: Step = async () => ({ type: "cancelled", data: null });
const fail = (code: string): Step => async () => { throw Object.assign(new Error(code), { code }); };

function setup(steps: Step[]) {
  const log: string[] = [];
  let t = 0;
  const client: GoogleClient = {
    configure: () => { log.push("configure"); },
    hasPlayServices: async () => { log.push("play"); },
    signIn: () => { log.push("signIn"); const s = steps.shift(); if (!s) throw new Error("unexpected signIn"); return s(); },
    signOut: async () => { log.push("signOut"); },
    codeOf: (e) => (e as { code?: string })?.code,
  };
  // fake clock: sleeping advances it, so timeouts fire without real waiting
  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(() => { t += ms; r(); }, Math.min(ms, 5)));
  const flow = createGoogleFlow(client, { signInTimeoutMs: 50, stepTimeoutMs: 20, settleWaitMs: 10, instantCancelMs: 700, now: () => t, sleep });
  return { flow, log };
}

describe("google sign-in flow", () => {
  it("resets the client before signIn and returns the token", async () => {
    const { flow, log } = setup([ok("abc")]);
    expect(await flow.idToken()).toBe("abc");
    expect(log).toEqual(["play", "signOut", "configure", "signIn"]);
  });

  it("a picker that never settles times out (screen freed) and the next try works", async () => {
    const { flow } = setup([never, ok("second")]);
    await expect(flow.idToken()).rejects.toMatchObject({ code: "google/timeout" });
    expect(await flow.idToken()).toBe("second");
  });

  it("IN_PROGRESS is retried once after a reset", async () => {
    const { flow, log } = setup([fail("IN_PROGRESS"), ok("later")]);
    expect(await flow.idToken()).toBe("later");
    expect(log.filter((l) => l === "signIn")).toHaveLength(2);
    expect(log.filter((l) => l === "signOut")).toHaveLength(2);
  });

  it("IN_PROGRESS twice is reported as in-progress", async () => {
    const { flow } = setup([fail("IN_PROGRESS"), fail("IN_PROGRESS")]);
    await expect(flow.idToken()).rejects.toMatchObject({ code: "google/in-progress" });
  });

  it("a picker that closes instantly is retried once, then reported", async () => {
    const a = setup([cancelled, ok("t")]);
    expect(await a.flow.idToken()).toBe("t");
    const b = setup([cancelled, cancelled]);
    await expect(b.flow.idToken()).rejects.toMatchObject({ code: "google/no-picker" });
  });

  it("a real cancel (after the picker was open) returns null", async () => {
    let t = 0;
    const client: GoogleClient = {
      configure: () => {}, hasPlayServices: async () => {}, signOut: async () => {}, codeOf: (e) => (e as { code?: string })?.code,
      signIn: async () => { t += 5000; throw Object.assign(new Error("c"), { code: "SIGN_IN_CANCELLED" }); },
    };
    const flow = createGoogleFlow(client, { now: () => t, sleep: () => new Promise(() => {}) });
    expect(await flow.idToken()).toBeNull();
  });

  it("play services and missing token errors carry their codes", async () => {
    const a = setup([fail("PLAY_SERVICES_NOT_AVAILABLE")]);
    await expect(a.flow.idToken()).rejects.toMatchObject({ code: "google/play-services" });
    const b = setup([ok(null)]);
    await expect(b.flow.idToken()).rejects.toMatchObject({ code: "google/no-id-token" });
  });

  it("a hanging signOut cannot hang the flow", async () => {
    const log: string[] = [];
    const client: GoogleClient = {
      configure: () => { log.push("configure"); }, hasPlayServices: async () => {}, signOut: never as unknown as () => Promise<unknown>,
      signIn: async () => ({ type: "success", data: { idToken: "x" } }), codeOf: () => undefined,
    };
    const flow = createGoogleFlow(client, { stepTimeoutMs: 10, sleep: (ms) => new Promise((r) => setTimeout(r, Math.min(ms, 10))) });
    expect(await flow.idToken()).toBe("x");
  });
});
