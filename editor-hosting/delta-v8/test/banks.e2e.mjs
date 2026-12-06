// Browser test of delta-v8 with the Firebase SDK replaced by in-memory stubs (no network to Firebase, no live data touched).
//   node editor-hosting/delta-v8/test/banks.e2e.mjs     (needs Playwright + Chromium: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { firestoreStub, authStub, appStub } from "./firebase-stubs.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, new URL(req.url, "http://x").pathname.replace(/^\/$/, "/index.html"));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": p.endsWith(".js") ? "text/javascript" : "text/html" }); res.end(fs.readFileSync(p));
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

const P6 = [
  { id: "2023_A_P2_Q01", chapter: "Fractions", subtopic: "Of a whole", difficulty: "LV2", access_key: "Fractions|LV2", year: 2023, paper: "Paper 2", question_type: "short", question: "P6 fractions q", answer: 3, source: "(A) 2023", last_edited_at: "2026-01-01T00:00:00.000Z" },
  { id: "2023_A_P2_Q02", chapter: "Algebra", subtopic: "Simplify", difficulty: "LV1", access_key: "Algebra|LV1", year: 2023, paper: "Paper 2", question_type: "short", question: "P6 algebra q", answer: 4, source: "(A) 2023", last_edited_at: "2026-01-01T00:00:00.000Z" },
];
const P3 = [
  { id: "2025_P3_HenryPark_EOY_Q01", grade: "P3", year: "2025", school: "Henry Park", exam: "EOY", source: "(Henry Park) (EOY) (2025)", source_pdf: "x.pdf", source_pdf_page: 2, paper: "Section A", question_no: 1, marks: 1, question_type: "mcq", question: "In 7321, the digit 3 is in the ____ place.", options: { 1: "ones", 2: "tens", 3: "hundreds", 4: "thousands" }, answer_key: "3", topic_primary: "Whole Numbers", topics: ["Whole Numbers"], difficulty: "LV1", access_key: "Whole Numbers|LV1", last_edited_by: "p3-import", last_edited_at: "2026-11-28T00:00:00.000Z" },
  { id: "2022_P3_ACSJ_EOY_Q05", grade: "P3", year: "2022", school: "ACS Junior", exam: "EOY", source: "(ACSJ) (EOY) (2022)", paper: "Booklet B", question_no: 5, marks: 2, question_type: "short", question: "Find 5 + 6.", answer: "11", unit: "m", topic_primary: "Fractions", topics: ["Fractions"], difficulty: "LV2", access_key: "Fractions|LV2", last_edited_by: "p3-import", last_edited_at: "2026-11-28T00:00:00.000Z" },
];
const JR = (g, n, topic, extra = {}) => ({ id: `2024_${g}_Sch_EOY_Q${n}`, grade: g, year: "2024", school: "Sch", exam: "EOY", paper: "Section A", question_no: +n, marks: 1, question_type: "short", question: `${g} question ${n}`, answer: "7", topic_primary: topic, topics: [topic], difficulty: "LV1", access_key: topic + "|LV1", last_edited_by: "import", last_edited_at: "2026-12-01T00:00:00.000Z", ...extra });
const P4 = [JR("P4", "01", "Factors and Multiples"), JR("P4", "02", "Line Symmetry", { year: "2021" })];
const P5 = [JR("P5", "01", "Percentage"), JR("P5", "02", "Average", { year: "2025" })];
const TOPICS = {
  P3: ["Whole Numbers", "Addition and Subtraction", "Multiplication and Division", "Money", "Length, Mass and Volume", "Time", "Fractions", "Area and Perimeter", "Angles", "Perpendicular and Parallel Lines", "Bar Graphs"],
  P4: ["Whole Numbers", "Factors and Multiples", "Four Operations", "Fractions", "Decimals", "Money", "Time", "Area and Perimeter", "Angles", "Rectangles and Squares", "Line Symmetry", "Tables and Line Graphs"],
  P5: ["Whole Numbers", "Fractions", "Decimals", "Percentage", "Ratio", "Rate", "Area of Triangle", "Volume of Cube and Cuboid", "Angles", "Triangles", "Parallelogram, Rhombus and Trapezium", "Average"],
};
const IDS = { P6: ["2023_A_P2_Q01", "2023_A_P2_Q02"], P3: P3.map(q => q.id), P4: P4.map(q => q.id), P5: P5.map(q => q.id) };
const COLS = { P6: "questions", P3: "questions_p3", P4: "questions_p4", P5: "questions_p5" };
const store = () => ({ questions_p4: Object.fromEntries(P4.map(q => [q.id, q])), questions_p5: Object.fromEntries(P5.map(q => [q.id, q])), questions: Object.fromEntries(P6.map(q => [q.id, q])), questions_p3: Object.fromEntries(P3.map(q => [q.id, q])),
  admins: { boss: { username: "boss" } }, volunteers: { vera: { username: "vera", active: true, keys: ["Fractions|LV2"], topics: ["Fractions"], levels: ["LV2"] }, vic: { username: "vic", active: true, keys: ["Algebra|LV1"], topics: ["Algebra"], levels: ["LV1"] } },
  meta: { topics: { topics: ["Old tag A", "Old tag B"] }, structure: { chapters: [{ no: 1, name: "Fractions", subtopics: ["Of a whole"] }, { no: 2, name: "Algebra", subtopics: ["Simplify"] }], removed_reasons: [] } } });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
let failed = 0;
async function run(name, role, bank, fn) {
  const ctx = await browser.newContext(); const page = await ctx.newPage(); const errors = [];
  page.on("pageerror", e => errors.push(String(e))); page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  const js = body => ({ status: 200, contentType: "text/javascript", body });
  await page.route(/gstatic\.com\/firebasejs\/.*firebase-firestore\.js/, r => r.fulfill(js(firestoreStub)));
  await page.route(/gstatic\.com\/firebasejs\/.*firebase-auth\.js/, r => r.fulfill(js(authStub)));
  await page.route(/gstatic\.com\/firebasejs\/.*firebase-app\.js/, r => r.fulfill(js(appStub)));
  await page.route(/cdnjs\.cloudflare\.com/, r => r.fulfill(js("window.katex={render:(s,el)=>{el.textContent=s}};window.Cropper=function(){};window.JSZip=function(){};window.pdfjsLib={GlobalWorkerOptions:{}};")));
  await page.addInitScript(([role, bank, data]) => {
    try { localStorage.setItem("__testrole", role); if (bank && !localStorage.getItem("editor_bank")) localStorage.setItem("editor_bank", bank); } catch (_) {}
    if (!window.__store) { window.__store = {}; for (const [c, docs] of Object.entries(data)) window.__store[c] = new Map(Object.entries(docs)); }
  }, [role, bank, store()]);
  try { await fn(page); assert.deepEqual(errors, [], "JS errors: " + errors.join(" | ")); console.log("ok  ", name); }
  catch (e) { failed++; console.log("FAIL", name, "\n   ", e.message.split("\n").slice(0, 12).join("\n    ")); }
  await ctx.close();
}
const open = async page => { await page.goto(base + "/"); await page.waitForSelector("#app.on"); await page.waitForTimeout(300); };
const log = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__log, (k, v) => v)));
const items = page => page.$$eval("#qlist .qitem .qid", els => els.map(e => e.textContent.trim().split(" ")[0]));

await run("P6 default: switch renders, P6 list + meta reads, P6 collection only", "master", null, async page => {
  await open(page);
  assert.equal(await page.$$eval("#bankSwitch button", b => b.map(x => x.textContent + (x.classList.contains("on") ? "*" : "")).join(",")), "P6*,P3,P4,P5");
  assert.deepEqual((await items(page)).sort(), ["2023_A_P2_Q01", "2023_A_P2_Q02"]);
  const l = await log(page);
  assert.ok(l.reads.every(r => r.col === "questions" || r.col === "question_reports"), JSON.stringify(l.reads));
  assert.ok(l.docGets.includes("meta/topics") && l.docGets.includes("meta/structure"));
  assert.equal(await page.textContent("#topbar h1"), "P6 Maths Question Bank");
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("qsync:"))), ["qsync:boss:all"]);
  assert.equal(await page.isVisible("#accessBtn"), true);
  assert.match(await page.textContent(".qmeta"), /\(No Calc\)/);
  assert.equal(await page.$$eval("#yearFilter option", o => o.map(x => x.value).join(",")), ",2021,2022,2023,2024,2025,2026");
});

await run("switch to P3: reloads, only questions_p3, no meta reads, P3 topics/years", "master", null, async page => {
  await open(page);
  await page.click('#bankSwitch button[data-bank="P3"]');
  await page.waitForSelector("#app.on"); await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => localStorage.getItem("editor_bank")), "P3");
  assert.deepEqual((await items(page)).sort(), ["2022_P3_ACSJ_EOY_Q05", "2025_P3_HenryPark_EOY_Q01"]);
  const l = await log(page);
  assert.ok(l.reads.length && l.reads.every(r => r.col === "questions_p3"), JSON.stringify(l.reads));
  assert.deepEqual(l.docGets.filter(d => d.startsWith("meta/")), []);
  assert.equal(await page.$$eval("#topicFilter option", o => o.map(x => x.textContent).join("|")), "All topics|1. Whole Numbers|2. Addition and Subtraction|3. Multiplication and Division|4. Money|5. Length, Mass and Volume|6. Time|7. Fractions|8. Area and Perimeter|9. Angles|10. Perpendicular and Parallel Lines|11. Bar Graphs");
  assert.equal(await page.$$eval("#yearFilter option", o => o.map(x => x.value).join(",")), ",2021,2022,2023,2024,2025");
  assert.equal(await page.isVisible("#accessBtn"), false);
  assert.equal(await page.isVisible("#subtopicFilter"), false);
  assert.match(await page.textContent(".qmeta"), /^P3 · /);
  assert.equal(await page.$$eval("#paperFilter option", o => o.map(x => x.value).join("|")), "|Booklet B|Section A");
  assert.equal(await page.textContent("#topbar h1"), "P3 Maths Question Bank");
  const mk = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("qsync:")));
  assert.deepEqual(mk.sort(), ["qsync:boss:all", "qsync:boss:p3:all"], "P3 marker is separate from the P6 one: " + mk);
  // topic filter
  await page.selectOption("#topicFilter", "Fractions");
  assert.deepEqual(await items(page), ["2022_P3_ACSJ_EOY_Q05"]);
  // remembered after reload
  await page.reload(); await page.waitForSelector("#app.on");
  assert.equal(await page.$eval('#bankSwitch button.on', b => b.dataset.bank), "P3");
  // and back to P6
  await page.click('#bankSwitch button[data-bank="P6"]'); await page.waitForSelector("#app.on"); await page.waitForTimeout(300);
  assert.equal((await items(page)).length, 2); assert.ok((await items(page))[0].startsWith("2023_A"));
});

// every bank: switch to it by clicking, check it reads only its own collection (and no meta/*), topics, years, markers, switch back
for (const g of ["P3", "P4", "P5"]) {
  await run(`switch P6 -> ${g}: only ${COLS[g]} is read, ${g} topics/years, own marker, remembered, back to P6`, "master", null, async page => {
    await open(page);
    await page.click(`#bankSwitch button[data-bank="${g}"]`);
    await page.waitForSelector("#app.on"); await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => localStorage.getItem("editor_bank")), g);
    assert.deepEqual((await items(page)).sort(), IDS[g].slice().sort());
    const l = await log(page);
    assert.ok(l.reads.length && l.reads.every(r => r.col === COLS[g]), JSON.stringify(l.reads));
    assert.deepEqual(l.docGets.filter(d => d.startsWith("meta/")), []);
    assert.equal(await page.$$eval("#bankSwitch button", b => b.map(x => x.dataset.bank + (x.classList.contains("on") ? "*" : "")).join(",")), ["P6", "P3", "P4", "P5"].map(x => x + (x === g ? "*" : "")).join(","));
    assert.equal(await page.$$eval("#topicFilter option", o => o.slice(1).map(x => x.textContent).join("|")), TOPICS[g].map((t, i) => `${i + 1}. ${t}`).join("|"));
    assert.equal(await page.$$eval("#yearFilter option", o => o.map(x => x.value).join(",")), ",2021,2022,2023,2024,2025");
    assert.equal(await page.isVisible("#accessBtn"), false);
    assert.equal(await page.isVisible("#subtopicFilter"), false);
    assert.equal(await page.textContent("#topbar h1"), `${g} Maths Question Bank`);
    assert.equal(await page.title(), `${g} Maths Question Bank Editor`);
    assert.match(await page.textContent(".qmeta"), new RegExp(`^${g} · `));
    assert.match(await page.textContent("#countLbl"), new RegExp(`^${g} · `));
    const mk = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("qsync:")).sort());
    assert.deepEqual(mk, ["qsync:boss:all", `qsync:boss:${g.toLowerCase()}:all`], "own marker next to the untouched P6 one: " + mk);   // visited P6 first
    await page.selectOption("#topicFilter", { P3: "Fractions", P4: "Line Symmetry", P5: "Average" }[g]);
    assert.equal((await items(page)).length, 1);
    await page.reload(); await page.waitForSelector("#app.on");
    assert.equal(await page.$eval("#bankSwitch button.on", b => b.dataset.bank), g);
    await page.click('#bankSwitch button[data-bank="P6"]'); await page.waitForSelector("#app.on"); await page.waitForTimeout(300);
    assert.deepEqual((await items(page)).sort(), IDS.P6);
    assert.equal(await page.textContent("#topbar h1"), "P6 Maths Question Bank");
  });
  await run(`?bank=${g} in the URL selects ${g}; invalid ?bank falls back to stored/P6`, "master", null, async page => {
    await page.goto(base + `/?bank=${g}`); await page.waitForSelector("#app.on"); await page.waitForTimeout(300);
    assert.deepEqual((await items(page)).sort(), IDS[g].slice().sort());
    assert.ok((await log(page)).reads.every(r => r.col === COLS[g]));
    await page.goto(base + "/?bank=P9"); await page.waitForSelector("#app.on"); await page.waitForTimeout(300);
    assert.equal(await page.$eval("#bankSwitch button.on", b => b.dataset.bank), g);   // stored choice kept
  });
  if (g !== "P3") await run(`${g} edit + save: writes ${COLS[g]} only, access_key follows topic, string types`, "master", g, async page => {
    await open(page);
    await page.click("#qlist .qitem >> text=" + IDS[g][0]);
    assert.match(await page.textContent(".sourcemeta"), new RegExp(`^${g} · Sch EOY 2024 — Section A Q1 \\(1 marks\\)`));
    assert.equal(await page.$$eval("#f_chapter option", o => o.length), TOPICS[g].length);
    await page.fill("#f_answer", "9"); await page.selectOption("#f_chapter", "Angles"); await page.selectOption("#f_diff", "LV3");
    await page.click("#saveBtn"); await page.waitForTimeout(200);
    const w = (await log(page)).writes;
    assert.equal(w.length, 1); assert.equal(w[0].col, COLS[g]); assert.equal(w[0].id, IDS[g][0]);
    const d = w[0].data;
    assert.equal(d.access_key, "Angles|LV3"); assert.equal(d.topic_primary, "Angles"); assert.deepEqual(d.topics, ["Angles"]);
    assert.equal(d.answer, "9"); assert.equal(d.year, "2024"); assert.equal(d.last_edited_by, "boss");
    assert.ok(!("chapter" in d) && !("excluded" in d) && !("subtopic" in d));
  });
  await run(`volunteer on ${g} without matching keys: empty list + message, reads only ${COLS[g]}`, "volunteer2", g, async page => {
    await open(page);
    assert.deepEqual(await items(page), []);
    assert.match(await page.textContent("#qlist"), new RegExp(`No ${g} questions in your access`));
    assert.ok((await log(page)).reads.every(r => r.col === COLS[g] && r.cs[0] === "access_key==Algebra|LV1"));
  });
}

await run("P3 edit + save: writes questions_p3, access_key follows topic, string types kept", "master", "P3", async page => {
  await open(page);
  await page.click("#qlist .qitem >> text=2022_P3_ACSJ_EOY_Q05");
  assert.match(await page.textContent(".sourcemeta"), /^P3 · ACS Junior EOY 2022 — Booklet B Q5 \(2 marks\)/);
  assert.equal(await page.$$eval("#f_chapter option", o => o.length), 11);
  await page.fill("#f_answer", "12"); await page.selectOption("#f_chapter", "Addition and Subtraction"); await page.selectOption("#f_diff", "LV3");
  await page.click("#saveBtn"); await page.waitForTimeout(200);
  const w = (await log(page)).writes;
  assert.equal(w.length, 1); assert.equal(w[0].col, "questions_p3"); assert.equal(w[0].id, "2022_P3_ACSJ_EOY_Q05");
  const d = w[0].data;
  assert.equal(d.access_key, "Addition and Subtraction|LV3"); assert.equal(d.topic_primary, "Addition and Subtraction");
  assert.deepEqual(d.topics, ["Addition and Subtraction"]); assert.equal(d.multitopic, false);
  assert.equal(d.answer, "12"); assert.equal(d.year, "2022"); assert.equal(d.last_edited_by, "boss"); assert.ok(d.last_edited_at);
  assert.ok(!("chapter" in d) && !("excluded" in d) && !("subtopic" in d), "no P6-only fields on a P3 doc");
  // MCQ keeps string key
  await page.click("#qlist .qitem >> text=2025_P3_HenryPark_EOY_Q01");
  await page.click('input[name="f_answer_key"][value="2"]'); await page.click("#saveBtn"); await page.waitForTimeout(200);
  const d2 = (await log(page)).writes[1].data; assert.equal(d2.answer_key, "2"); assert.equal(d2.year, "2025"); assert.equal(d2.access_key, "Whole Numbers|LV1");
});

await run("P6 edit + save unchanged: questions, chapter access_key, numeric types", "master", null, async page => {
  await open(page);
  await page.click("#qlist .qitem >> text=2023_A_P2_Q01");
  await page.fill("#f_answer", "5"); await page.click("#saveBtn"); await page.waitForTimeout(200);
  const w = (await log(page)).writes; assert.equal(w.length, 1); assert.equal(w[0].col, "questions");
  assert.equal(w[0].data.access_key, "Fractions|LV2"); assert.equal(w[0].data.answer, 5); assert.equal(w[0].data.year, 2023); assert.equal(w[0].data.excluded, false);
});

await run("volunteer on P3 without P3 keys: empty list with a message, switch still there", "volunteer2", "P3", async page => {
  await open(page);
  assert.deepEqual(await items(page), []);
  assert.match(await page.textContent("#qlist"), /No P3 questions in your access/);
  const l = await log(page);
  assert.ok(l.reads.every(r => r.col === "questions_p3" && r.cs[0] === "access_key==Algebra|LV1"), JSON.stringify(l.reads));
});
await run("volunteer on P3 with a matching key sees only that key and may save in scope", "volunteer", "P3", async page => {
  await open(page);  // vera's key Fractions|LV2 matches the ACSJ question
  assert.deepEqual(await items(page), ["2022_P3_ACSJ_EOY_Q05"]);
  await page.click("#qlist .qitem");
  assert.equal(await page.isDisabled("#f_chapter"), true);
  await page.click("#saveBtn"); await page.waitForTimeout(200);
  const w = (await log(page)).writes; assert.equal(w[0].col, "questions_p3"); assert.equal(w[0].data.last_edited_by, "vera");
});
await run("volunteer on P6 unchanged", "volunteer", null, async page => {
  await open(page);
  assert.deepEqual(await items(page), ["2023_A_P2_Q01"]);
});
await browser.close(); server.close();
if (failed) { console.log(failed + " failed"); process.exit(1); } console.log("all e2e checks passed");
