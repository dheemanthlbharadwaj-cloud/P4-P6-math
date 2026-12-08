// Native Google sign-in on Android (Google blocks custom-scheme redirects for new Android OAuth clients).
// The Android OAuth client (package + release SHA-1) must exist in the Firebase/GCP project; the id token is
// minted for the WEB client id passed to configure(). The flow (reset before signIn, timeout, one retry) lives in
// src/logic/googleFlow.ts so it can be tested.
import { GoogleSignin, isErrorWithCode } from "@react-native-google-signin/google-signin";
import { createGoogleFlow, type GoogleFlow } from "../logic/googleFlow";

export const googleNativeSupported = true;

let flow: GoogleFlow | null = null;
let flowFor = "";
const flowFor_ = (webClientId: string): GoogleFlow => {
  if (!flow || flowFor !== webClientId) {
    flowFor = webClientId;
    flow = createGoogleFlow({
      configure: () => GoogleSignin.configure({ webClientId }),
      hasPlayServices: () => GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true }),
      signIn: () => GoogleSignin.signIn() as ReturnType<typeof GoogleSignin.signIn>,
      signOut: () => GoogleSignin.signOut(),
      codeOf: (e) => (isErrorWithCode(e) ? String(e.code) : undefined),
    });
    GoogleSignin.configure({ webClientId });
  }
  return flow;
};

/** Returns the Google id token, or null when the person cancelled. Other failures throw with a `code`. */
export async function googleNativeIdToken(webClientId: string): Promise<string | null> {
  return flowFor_(webClientId).idToken();
}

/** Forget the chosen Google account so the picker shows next time. */
export async function googleNativeSignOut(): Promise<void> {
  if (flow) await flow.signOut();
  else try { await GoogleSignin.signOut(); } catch { /* not signed in with Google */ }
}
