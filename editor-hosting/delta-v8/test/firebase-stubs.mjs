// In-memory stand-ins for the Firebase web SDK modules (firestore + auth), used by p3switch.e2e.mjs, which serves them in
// place of the gstatic URLs. They record every read/write in window.__log so the test can assert which collections are touched.
export const firestoreStub = `
const S = window.__store = window.__store || {};
const LOG = window.__log = window.__log || { reads: [], writes: [], docGets: [] };
const colOf = n => (S[n] = S[n] || new Map());
export class Timestamp { constructor(ms) { this.ms = ms; } toMillis() { return this.ms; } static fromMillis(ms) { return new Timestamp(ms); } }
export const serverTimestamp = () => new Timestamp(Date.now());
export const getFirestore = () => ({ stub: true });
export const initializeFirestore = () => ({ stub: true });
export const persistentLocalCache = () => ({}); export const persistentMultipleTabManager = () => ({});
export const terminate = async () => {}; export const clearIndexedDbPersistence = async () => {};
export const collection = (db, name) => ({ kind: "col", name });
export const doc = (db, col, id) => ({ kind: "doc", col, id });
export const where = (f, op, v) => ({ f, op, v });
export const query = (c, ...cs) => ({ kind: "q", col: c.name, cs });
const val = v => (v && v.toMillis ? v.toMillis() : v);
const matches = (d, cs) => cs.every(c => {
  const a = d[c.f]; if (c.op === "==") return a === c.v;
  if (c.op === ">") { const kt = a && a.toMillis ? "ts" : typeof a, kv = c.v && c.v.toMillis ? "ts" : typeof c.v; return kt === kv && val(a) > val(c.v); }
  return true; });
const snapOf = (name, cs, prevIds) => {
  const docs = [...colOf(name)].filter(([, d]) => matches(d, cs)).map(([id, d]) => ({ id, data: () => ({ ...d }), metadata: { hasPendingWrites: false } }));
  return { empty: !docs.length, docs, metadata: { fromCache: false }, docChanges: () => docs.map(d => ({ type: "added", doc: d })) };
};
export const getDoc = async ref => { LOG.docGets.push(ref.col + "/" + ref.id); const d = colOf(ref.col).get(ref.id); return { exists: () => !!d, data: () => d && { ...d }, id: ref.id }; };
export const getDocs = async q => { const name = q.kind === "col" ? q.name : q.col; LOG.reads.push({ col: name, cs: [] }); return snapOf(name, q.cs || []); };
export const getDocsFromCache = async q => ({ empty: true, docs: [] });
const listeners = [];
export const onSnapshot = (q, a, b, c) => {
  const cb = typeof a === "function" ? a : b; const name = q.kind === "col" ? q.name : q.col; const cs = q.cs || [];
  LOG.reads.push({ col: name, cs: cs.map(x => x.f + x.op + (x.v && x.v.toMillis ? "ts" : x.v)) });
  setTimeout(() => cb(snapOf(name, cs)), 0);
  const l = { name, cs, cb }; listeners.push(l); return () => {};
};
export const setDoc = async (ref, data) => {
  LOG.writes.push({ col: ref.col, id: ref.id, data: JSON.parse(JSON.stringify(data)) });
  colOf(ref.col).set(ref.id, data); return;
};
export const updateDoc = async (ref, data) => { LOG.writes.push({ col: ref.col, id: ref.id, update: true }); };
export const deleteDoc = async ref => { LOG.writes.push({ col: ref.col, id: ref.id, del: true }); };
`;
export const authStub = `
const role = (() => { try { return localStorage.getItem("__testrole") || "master"; } catch (_) { return "master"; } })();
const auth = { currentUser: { uid: role === "master" ? "boss" : role === "volunteer2" ? "vic" : "vera" } };
export const getAuth = () => auth;
export const onAuthStateChanged = (a, cb) => setTimeout(() => cb(auth.currentUser), 0);
export const signInWithEmailAndPassword = async () => {}; export const signOut = async () => {};
export const createUserWithEmailAndPassword = async () => ({}); export const updatePassword = async () => {}; export const deleteUser = async () => {};
`;
export const appStub = `export const initializeApp = () => ({});`;
