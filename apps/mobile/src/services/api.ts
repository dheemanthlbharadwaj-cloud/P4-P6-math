// Typed wrappers for the backend API (backend/netlify/handler.mjs): POST <backendUrl>/api/<name> with the Firebase ID
// token; errors carry the same codes as Firebase callables ("invalid-argument", "failed-precondition", ...).
import type {
  BootstrapProfileRequest, BootstrapProfileResponse, CallableName, ClaimQuestRequest, ClaimQuestResponse, ChangeGradeRequest, ChangeGradeResponse, DeleteAccountRequest,
  DeleteAccountResponse, GetLeaderboardRequest, MinigameResult, MinigameResultResponse,
  GetLeaderboardResponse, LevelResult, LevelResultResponse, PurchaseItemRequest, PurchaseItemResponse, RedeemReferralRequest,
  RedeemReferralResponse, RefreshPublicProfileResponse, ReportQuestionRequest, ReportQuestionResponse, RespondFriendRequestRequest,
  ListFriendRequestsResponse, SyncProgressRequest, SyncProgressResponse, UpdateProfileRequest, UpdateProfileResponse, RespondFriendRequestResponse, RestoreProfileRequest, SendFriendRequestRequest,
  SendFriendRequestResponse, GetDailyQuestsRequest, GetDailyQuestsResponse, GetQuestionPatchesRequest, GetQuestionPatchesResponse, ClaimDailyQuestRequest, ClaimDailyQuestResponse,
} from "@p6/shared";
import { extra } from "./config";
import { currentUser } from "./auth";

export class ApiError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
  /** True when retrying later may succeed (offline, unavailable, unauthenticated-yet). */
  get transient() {
    return /unavailable|deadline|network|internal|unauthenticated|not-signed-in|resource-exhausted|unknown|cancelled/.test(this.code);
  }
}

async function call<Req, Res>(name: CallableName, data: Req): Promise<Res> {
  const user = currentUser();
  if (!user) throw new ApiError("not-signed-in", "Not signed in");
  if (!extra.backendUrl) throw new ApiError("unavailable", "Backend not configured");
  let res: Response;
  // A request that never answers (captive portal, dead connection) is given up after 30 s, so the sync and patch
  // guards that wait for it are released and the next attempt can run.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 30_000);
  let body: { result?: Res; error?: { status?: string; message?: string } } | null;
  try {
    try {
      const token = await user.getIdToken();
      res = await fetch(`${extra.backendUrl}/api/${name}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
        signal: abort.signal,
      });
    } catch (e) {
      throw new ApiError("unavailable", abort.signal.aborted ? "Request timed out" : (e as Error)?.message ?? "Network error");
    }
    body = (await res.json().catch(() => null)) as typeof body;
  } finally {
    clearTimeout(timer);
  }
  if (res.ok && body && "result" in body) return body.result as Res;
  throw new ApiError(body?.error?.status ?? (res.status >= 500 ? "unavailable" : "unknown"), body?.error?.message ?? `HTTP ${res.status}`);
}

// Request/response types come from @p6/shared/src/api.ts (the backend implements exactly these).
export const api = {
  bootstrapProfile: (r: BootstrapProfileRequest | RestoreProfileRequest) => call<typeof r, BootstrapProfileResponse>("bootstrapProfile", r),
  submitLevelResult: (r: LevelResult) => call<LevelResult, LevelResultResponse>("submitLevelResult", r),
  submitMinigameResult: (r: MinigameResult) => call<MinigameResult, MinigameResultResponse>("submitMinigameResult", r),
  claimQuest: (r: ClaimQuestRequest) => call<ClaimQuestRequest, ClaimQuestResponse>("claimQuest", r),
  purchaseItem: (r: PurchaseItemRequest) => call<PurchaseItemRequest, PurchaseItemResponse>("purchaseItem", r),
  redeemReferral: (r: RedeemReferralRequest) => call<RedeemReferralRequest, RedeemReferralResponse>("redeemReferral", r),
  sendFriendRequest: (r: SendFriendRequestRequest) => call<SendFriendRequestRequest, SendFriendRequestResponse>("sendFriendRequest", r),
  respondFriendRequest: (r: RespondFriendRequestRequest) => call<RespondFriendRequestRequest, RespondFriendRequestResponse>("respondFriendRequest", r),
  getLeaderboard: (r: GetLeaderboardRequest) => call<GetLeaderboardRequest, GetLeaderboardResponse>("getLeaderboard", r),
  updateProfile: (r: UpdateProfileRequest) => call<UpdateProfileRequest, UpdateProfileResponse>("updateProfile", r),
  syncProgress: (r: SyncProgressRequest) => call<SyncProgressRequest, SyncProgressResponse>("syncProgress", r),
  listFriendRequests: () => call<Record<string, never>, ListFriendRequestsResponse>("listFriendRequests", {}),
  reportQuestion: (r: ReportQuestionRequest) => call<ReportQuestionRequest, ReportQuestionResponse>("reportQuestion", r),
  refreshPublicProfile: () => call<Record<string, never>, RefreshPublicProfileResponse>("refreshPublicProfile", {}),
  getDailyQuests: () => call<GetDailyQuestsRequest, GetDailyQuestsResponse>("getDailyQuests", {}),
  claimDailyQuest: (r: ClaimDailyQuestRequest) => call<ClaimDailyQuestRequest, ClaimDailyQuestResponse>("claimDailyQuest", r),
  getQuestionPatches: (r: GetQuestionPatchesRequest) => call<GetQuestionPatchesRequest, GetQuestionPatchesResponse>("getQuestionPatches", r),
  changeGrade: (r: ChangeGradeRequest) => call<ChangeGradeRequest, ChangeGradeResponse>("changeGrade", r),
  deleteAccount: () => call<DeleteAccountRequest, DeleteAccountResponse>("deleteAccount", {}),
};
