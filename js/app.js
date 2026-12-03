/* Am I selling my first born? — the whole site, in one tab.
   Nothing here sends anything anywhere: the only network reads are this site's own static files
   (the catalogue, the translation file, and the OCR engine when you open screenshots). */
(() => {
"use strict";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ALL_LANGS = ["en", "fr", "de"];   // translations live in i18n.js
const LANGS = ["en"];                   // shown on the site; add "fr", "de" back once checked
const SAVE_KEY = "firstborn.saved.v1";
const SAVE_DAYS = 30;
const WPM = 200;
const GRADES = ["A", "B", "C", "D", "E"];

const S = {
  lang: "en",
  cat: null,
  names: [],          // [{name, norm, pid}]
  list: [],           // [{pid|null, name, key, src}]
  apr: null,          // {apps: {bundle: {sensors:{cat:{n,night}}, domains:{d:hits}}}, from, to}
  pendingOcr: null,
};

/* ---------- i18n ---------- */
function t(key, vars) {
  const L = window.I18N[S.lang] || window.I18N.en;
  let s = key.split(".").reduce((o, k) => (o == null ? o : o[k]), L);
  if (s == null) s = key.split(".").reduce((o, k) => (o == null ? o : o[k]), window.I18N.en);
  if (s == null) return key;
  if (typeof s === "function") return s(vars || {});
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
  return s;
}
function fmtDate(iso) {
  if (!iso) return t("common.unknown");
  const m = String(iso).match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  if (!m) return iso;
  const d = new Date(+m[1], +m[2] - 1, +(m[3] || 1));
  const loc = { en: "en-GB", fr: "fr-FR", de: "de-DE" }[S.lang];
  return d.toLocaleDateString(loc, m[3] ? { day: "numeric", month: "short", year: "numeric" } : { month: "long", year: "numeric" });
}
const num = n => n.toLocaleString({ en: "en-GB", fr: "fr-FR", de: "de-DE" }[S.lang]);

/* ---------- routing: #/{lang}/{page}/{arg} ---------- */
function parseHash() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  let lang = ALL_LANGS.includes(parts[0]) ? parts.shift() : null;
  if (lang && !LANGS.includes(lang)) lang = LANGS[0];   // old /fr/ or /de/ links fall back to English
  if (!lang) {
    const nav = (navigator.languages || [navigator.language || "en"]).map(l => l.slice(0, 2));
    lang = nav.find(l => LANGS.includes(l)) || "en";
  }
  return { lang, page: parts[0] || "", arg: parts.slice(1).join("/") };
}
const href = (page = "", arg = "") => `#/${S.lang}/${page}${arg ? "/" + encodeURIComponent(arg) : ""}`;
function go(page, arg) { location.hash = href(page, arg); }

/* ---------- catalogue ---------- */
const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/&/g, " and ").replace(/[^a-z0-9+]+/g, " ").trim();

async function loadCatalogue() {
  const r = await fetch("data/catalogue.json", { cache: "no-cache", credentials: "omit" });
  S.cat = await r.json();
  const seen = new Set();
  for (const [pid, p] of Object.entries(S.cat.policies)) {
    for (const name of p.apps) {
      const variants = [name, name.replace(/\s*\(.*?\)\s*/g, " ").trim(), ...(name.match(/\(([^)]+)\)/g) || []).map(x => x.slice(1, -1))];
      for (const v of variants) {
        const n = norm(v);
        if (!n || seen.has(n + "|" + pid)) continue;
        seen.add(n + "|" + pid);
        S.names.push({ name, norm: n, pid, rank: p.rank });
      }
    }
  }
}
const P = pid => S.cat.policies[pid];

function searchCatalogue(q) {
  const raw = q.trim();
  if (!raw) return [];
  // a domain or URL?
  const dm = raw.toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/^www\./, "").split(/[\/?#]/)[0];
  const out = new Map();
  if (dm.includes(".")) {
    let d = dm;
    while (d.includes(".")) {
      if (S.cat.domains[d]) out.set(S.cat.domains[d], { pid: S.cat.domains[d], hit: d, score: 0 });
      d = d.slice(d.indexOf(".") + 1);
    }
    for (const [pid, p] of Object.entries(S.cat.policies))
      if (p.sites.some(s => s === dm || dm.endsWith("." + s))) out.set(pid, { pid, hit: dm, score: 0 });
  }
  const nq = norm(raw);
  if (nq) {
    for (const n of S.names) {
      let sc = n.norm === nq ? 1 : n.norm.startsWith(nq) ? 2 : n.norm.includes(nq) ? 3 : 0;
      if (sc && (!out.has(n.pid) || out.get(n.pid).score > sc)) out.set(n.pid, { pid: n.pid, hit: n.name, score: sc });
    }
    for (const [pid, p] of Object.entries(S.cat.policies)) {
      const np = norm(p.publisher);
      if (np.includes(nq) && !out.has(pid)) out.set(pid, { pid, hit: p.publisher, score: 4 });
    }
    // bundle / package id
    for (const k of ["ios:", "android:"]) if (S.cat.apps[k + raw]) out.set(S.cat.apps[k + raw], { pid: S.cat.apps[k + raw], hit: raw, score: 0 });
  }
  return [...out.values()].sort((a, b) => a.score - b.score || P(a.pid).rank - P(b.pid).rank).slice(0, 12);
}

/* ---------- plain-language verdicts from criterion scores ---------- */
const sc = (p, id) => (p.scores && p.scores[id]) || null;
function aiVerdict(p) {
  const d1 = sc(p, "D1"), d2 = sc(p, "D2");
  const s1 = d1 ? d1.s : 0, s2 = d2 ? d2.s : 0;
  if (s2 === 3) return { key: "no", tone: "ok" };
  if (s1 === 0) return { key: "silent", tone: "warn" };
  if (s2 === 2) return { key: "toggle", tone: "warn" };
  if (s2 === 1) return { key: "hard", tone: "bad" };
  return { key: "noway", tone: "bad" };
}
function receiptLines(p) {
  const tone = (s, max) => (s >= max ? "ok" : s === 0 ? "bad" : "warn");
  const A1 = sc(p, "A1"), A5 = sc(p, "A5"), C4 = sc(p, "C4"), B1 = sc(p, "B1");
  const ai = aiVerdict(p);
  return [
    { id: "give", crit: ["A1"], text: t("rc.give." + (A1?.s ?? 0)), tone: tone(A1?.s ?? 0, 2) },
    { id: "to", crit: ["A5"], text: t("rc.to." + (A5?.s ?? 0)), tone: tone(A5?.s ?? 0, 2) },
    { id: "long", crit: ["C4"], text: t("rc.long." + (C4?.s ?? 0)), tone: tone(C4?.s ?? 0, 1) },
    { id: "ai", crit: ["D1", "D2"], text: t("rc.ai." + ai.key), tone: ai.tone },
    { id: "no", crit: ["B1"], text: t("rc.no." + (B1?.s ?? 0)), tone: tone(B1?.s ?? 0, 2) },
  ];
}
// concrete facts for the receipt: what the policy says it handles, and who it names
const DATA_FLAGS = ["F1", "F2", "F3", "F5", "F6", "F7", "F8"];
function receiptTags(p, id) {
  if (id === "give") {
    const det = p.detection || {};
    // F8 marks a service type (chat, social…): only a tag when the policy is silent about that content (F-RL7)
    const hard = DATA_FLAGS.filter(f => det[f]?.a === "yes" && (f !== "F8" || (p.red_lines_applied || []).includes("F-RL7"))).map(f => ({ label: t("rc.tag." + f) }));
    const sensors = (p.sensors || []).filter(x => !(x === "location" && det.F5?.a === "yes")).map(x => ({ label: t("rc.sensor." + x), soft: true }));
    return [...hard, ...sensors];
  }
  if (id === "to") {
    const applied = p.red_lines_applied || [];
    const out = (p.named || []).map(c => ({ label: c }));
    if (applied.includes("F-RL2")) out.push({ label: t("rc.tag.ads") });
    if (applied.includes("F-RL3")) out.push({ label: t("rc.tag.others") });
    return out;
  }
  return [];
}
const isSensitive = p => p && p.status === "scored" && (p.tier === "art9" || p.detection?.F0?.a === "yes");
const readMinutes = p => (p && p.words ? p.words / WPM : 0);
const daysAgo = iso => {
  if (!iso) return Infinity;
  const m = String(iso).match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/); if (!m) return Infinity;
  return (Date.now() - new Date(+m[1], +m[2] - 1, +(m[3] || 15)).getTime()) / 864e5;
};

/* ---------- components ---------- */
function quoteBlock(c, lang) {
  if (!c) return `<p class="q-none">${t("rc.noquote")}</p>`;
  if (c.q === "silent") return `<p class="q-none">${t("rc.silent")}</p>`;
  if (!c.ok) return `<p class="q-none">${t("rc.unverified")}</p>`;
  // footnote marks copied from the policy ("[57]") mean nothing here: hide them (display only)
  const fn = x => String(x || "").replace(/\s?\[\d{1,3}\]/g, "");
  const cx = c.cx && { lead: fn(c.cx.lead), pre: fn(c.cx.pre).replace(/^\s*[•▪◦·–-]\s*/, ""), post: fn(c.cx.post) };
  c = { ...c, q: fn(c.q) };
  if (!cx) return `<blockquote lang="${esc(lang || "en")}">“${esc(c.q)}”</blockquote>`;
  // the whole sentence from the policy, with the part the grade rests on highlighted
  return `<blockquote lang="${esc(lang || "en")}">${cx.lead ? `<span class="q-lead">${esc(cx.lead)}</span>` : ""}“${esc(cx.pre)}<mark>${esc(c.q)}</mark>${esc(cx.post)}”</blockquote>`;
}
function gradeBadge(g, size = "") {
  if (!g) return `<span class="grade g-none ${size}" aria-label="${esc(t("grade.none"))}">?</span>`;
  return `<span class="grade g-${g} ${size}" aria-label="${esc(t("grade.word"))} ${g}">${g}</span>`;
}
function datesLine(p) {
  return `<p class="dates">${t("rc.dates", { company: esc(p.company_last_updated ? fmtDate(p.company_last_updated) : t("common.notsaid")), us: esc(fmtDate(p.last_checked)) })}</p>`;
}

/* ---------- views ---------- */
const V = {};

const PRAM = `<svg class="pram" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <defs><linearGradient id="pram-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--accent)"/><stop offset="1" style="stop-color:var(--hi)"/></linearGradient></defs>
  <path d="M8 29 A21 21 0 0 1 29 8 V29 Z" fill="url(#pram-g)"/>
  <path d="M5 33 H55 C55 43 46 49 30 49 C14 49 5 43 5 33 Z" fill="url(#pram-g)"/>
  <path d="M55 33 L59 17 H63" fill="none" stroke="url(#pram-g)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="17" cy="56" r="5" fill="none" stroke="url(#pram-g)" stroke-width="3.5"/>
  <circle cx="43" cy="56" r="5" fill="none" stroke="url(#pram-g)" stroke-width="3.5"/>
</svg>`;
V[""] = () => `
<section class="hero">
  <div class="title-row"><h1>${t("site.name")}</h1>${PRAM}</div>
  <p class="lede">${t("home.lede")}</p>
</section>
<section class="doors">
  <a class="door card main" href="${href("check")}"><h2>${t("home.door1")} <span aria-hidden="true">→</span></h2><p>${t("home.door1p")}</p></a>
  <a class="door card" href="${href("phone")}"><h2>${t("home.door2")} <span aria-hidden="true">→</span></h2><p>${t("home.door2p")}</p></a>
</section>
<section class="card origin">
  <h2>${t("home.whyTitle")}</h2>
  <p>${t("home.why", { m: href("method") })}</p>
  <p class="small">${t("home.promise")} <a href="${href("keep")}">${t("nav.keep")} →</a></p>
</section>
<section class="card scale">
  <h2>${t("home.scaleTitle")}</h2>
  <ol class="ladder">${GRADES.map(g => `<li>${gradeBadge(g)}<span><b>${esc(t("grade.l." + g))}*</b><small>${esc(t("grade.m." + g))}</small></span></li>`).join("")}</ol>
  <p class="small muted">${t("grade.asterisk")} <a href="${href("method")}">${t("nav.method")} →</a></p>
</section>`;

function searchForm(q) {
  return `<form class="search" role="search" data-search>
  <label for="q" class="vh">${t("search.label")}</label>
  <input id="q" name="q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(t("search.ph"))}" value="${esc(q)}">
  <button type="submit">${t("search.go")}</button>
</form>
<div id="results" aria-live="polite"></div>`;
}
function resultsHTML(q) {
  if (!q.trim()) return "";
  const rs = searchCatalogue(q);
  if (!rs.length) return `<div class="card notfound"><h3>${t("search.none", { q: esc(q) })}</h3><p>${t("search.noneP")}</p></div>`;
  return `<ul class="results">${rs.map(r => {
    const p = P(r.pid);
    return `<li><a href="${href("p", r.pid)}" class="result">
      ${p.status === "scored" ? gradeBadge(p.grade, "sm") : `<span class="grade g-none sm">…</span>`}
      <span><b>${esc(r.hit)}</b><small>${esc(p.publisher)} · ${p.status === "scored" ? esc(t("grade.l." + p.grade)) + "*" : t("search.pending")}</small></span></a></li>`;
  }).join("")}</ul>`;
}

V.check = arg => `
<section class="hero slim"><h1>${t("home.door1")}</h1><p class="lede">${t("check.lede")}</p>${searchForm(arg || "")}</section>
<section class="card scored-list">${(() => {
  const all = popular(), total = Object.keys(S.cat.policies).length, SHOW = 18;
  const chip = pid => `<a class="chip" href="${href("p", pid)}">${gradeBadge(P(pid).grade, "xs")}${esc(P(pid).apps[0] || P(pid).publisher)}</a>`;
  return `<h2 class="h3">${t("check.popular", { n: all.length, total })}</h2><p class="small muted">${t("check.popularP")}</p>
  <div class="chips">${all.slice(0, SHOW).map(chip).join("")}<span class="more" data-more hidden>${all.slice(SHOW).map(chip).join("")}</span></div>
  ${all.length > SHOW ? `<button type="button" class="ghost sm" data-more-btn>${t("check.showAll", { n: all.length })}</button>` : ""}`;
})()}</section>`;
const popular = () => Object.entries(S.cat.policies).filter(([, p]) => p.status === "scored").sort((a, b) => a[1].rank - b[1].rank).map(([k]) => k);

V.p = pid => {
  const p = P(pid);
  if (!p) return `<section class="card notfound"><h1>${t("search.none", { q: esc(pid) })}</h1><p>${t("search.noneP")}</p></section>`;
  if (p.status !== "scored") return `
<section class="card receipt pending">
  <p class="kicker">${esc(p.publisher)}</p>
  <h1>${esc(p.apps.slice(0, 4).join(" · ") || p.publisher)}</h1>
  <div class="stamp pend">${t("pending.stamp")}</div>
  <p>${t("pending.p", { rank: p.rank })}</p>
  <p class="small">${t("pending.p2")}</p>
  <p><a href="${href("check")}">← ${t("pending.back")}</a></p>
</section>`;
  const lines = receiptLines(p);
  const lang = p.language;
  const crit = S.cat.criteria;
  const blocks = ["A", "B", "C", "D", "E"];
  const fired = p.red_lines.filter(r => (p.red_lines_applied || []).includes(r.id));
  return `
<article class="receipt card" data-pid="${esc(pid)}">
  <header class="rc-head">
    <div class="rc-title">
      <p class="kicker">${esc(p.publisher)}</p>
      <h1>${esc(p.apps.slice(0, 5).join(" · "))}${p.apps.length > 5 ? ` <small>+${p.apps.length - 5}</small>` : ""}</h1>
      ${datesLine(p)}
    </div>
    <div class="stamp g-${p.grade}" role="img" aria-label="${esc(t("grade.word"))} ${p.grade}: ${esc(t("grade.l." + p.grade))}">
      <big>${p.grade}</big><span>${esc(t("grade.l." + p.grade))}*</span>
    </div>
  </header>
  ${p.headline ? `<p class="headline" lang="en">${esc(p.headline)}${S.lang !== "en" ? ` <small class="muted">(${t("rc.inEnglish")})</small>` : ""}</p>` : ""}
  ${p.would_be && p.would_be !== p.grade ? `<p class="wouldbe">${t("rc.wouldbe", { g: p.would_be })}</p>` : ""}

  <h2 class="h3">${t("rc.youSigned")}</h2>
  <dl class="lines">${lines.map(l => {
    const tags = receiptTags(p, l.id);
    const qs = l.crit.map(c => sc(p, c)).filter((v, i, all) => v && v.q && v.q !== "silent" && v.ok && all.findIndex(w => w && w.q === v.q) === i);
    // "You give": each sensitive-data tag rests on its own sentence; show it too, labelled with the tag(s)
    const tagQs = [];
    if (l.id === "give") {
      const det = p.detection || {};
      for (const f of DATA_FLAGS) {
        const d = det[f];
        if (d?.a !== "yes" || !d.q || (f === "F8" && !(p.red_lines_applied || []).includes("F-RL7"))) continue;
        const same = tagQs.find(x => x.q.slice(0, 80) === d.q.slice(0, 80)) || (qs.some(v => v.q === d.q) ? { skip: true } : null);
        if (same?.skip) continue;
        if (same) same.labels.push(t("rc.tag." + f));
        else tagQs.push({ q: d.q, cx: d.cx, ok: true, labels: [t("rc.tag." + f)] });
      }
    }
    const nq = qs.length + tagQs.length;
    return `
    <div class="line tone-${l.tone}">
      <dt>${t("rc.l." + l.id)}</dt>
      <dd>${p.plain?.[l.id] ? `<p class="plainline">${esc(p.plain[l.id][S.lang] || p.plain[l.id].en)}</p><p class="verdict small"><span>${l.text}</span></p>` : `<p class="verdict"><span>${l.text}</span></p>`}
        ${tags.length ? `<p class="tagnote">${t("rc.tagnote." + l.id)}</p><div class="tags">${tags.map(x => `<span class="${x.soft ? "soft" : ""}">${esc(x.label)}</span>`).join("")}</div>` : ""}
        ${nq ? `<details class="qtoggle"><summary>${nq > 1 ? t("rc.seeN", { n: nq }) : t("rc.seeWhy")}</summary>${qs.map(v => quoteBlock(v, lang)).join("")}${tagQs.map(v => `<p class="q-tag">${v.labels.map(esc).join(" · ")}</p>${quoteBlock(v, lang)}`).join("")}</details>` : `<p class="q-none">${t("rc.silent")}</p>`}
      </dd>
    </div>`;
  }).join("")}
  </dl>

  ${fired.length ? `<section class="redlines"><h2 class="h3">${t("rc.redlines")}</h2>${fired.map(r => `
    <div class="rl"><span class="rl-k">${t("rc.rlOne")}</span><b>${esc(t("rl." + r.id))}</b><p class="rl-x">${esc(t("rlx." + r.id))}</p>
      <details class="qtoggle"><summary>${t("rc.seeWhy")}</summary>${quoteBlock(r, lang)}</details></div>`).join("")}</section>` : ""}

  <h2 class="h3">${t("rc.score")}</h2>
  <p class="small">${t("rc.points", { raw: num(p.raw), weighted: num(Math.round(p.weighted * 10) / 10), pg: p.points_grade })}${p.weight > 1 ? " " + t("rc.weighted", { w: num(p.weight) }) : ""}</p>
  <div class="blocks">${blocks.map(b => {
    const got = p.blockscores[b] ?? 0, max = S.cat.blocks[b];
    const ids = Object.keys(crit).filter(c => crit[c].block === b);
    return `<details class="block"><summary>
        <span class="bname">${t("block." + b)}</span>
        <span class="bar" aria-hidden="true"><i style="width:${Math.round(100 * got / max)}%"></i></span>
        <span class="bnum">${got}/${max}</span></summary>
      <ul class="crits">${ids.map(c => { const v = sc(p, c); return `<li><details><summary><span>${t("crit." + c)}</span><b>${v?.s ?? 0}/${crit[c].max}</b></summary>${quoteBlock(v, lang)}</details></li>`; }).join("")}</ul>
    </details>`;
  }).join("")}</div>

  <div class="facts">
    <div><b>${p.form ?? "–"}/100</b><span>${t("rc.form")}</span></div>
    <div><b>${p.words ? t("common.min", { n: num(Math.round(readMinutes(p))) }) : "–"}</b><span>${t("rc.readtime", { n: p.words ? num(p.words) : "?" })}</span></div>
  </div>
  <p class="small">${p.policy_url ? `<a href="${esc(p.policy_url)}" rel="noopener noreferrer nofollow" referrerpolicy="no-referrer" target="_blank">${t("rc.readPolicy")} ↗</a> · ` : ""}${t("rc.fingerprint")} <code>${esc(p.sha)}</code></p>
  <p class="disclaimer">${t("rc.automated")} ${t("grade.asterisk")} <a href="${href("method")}">${t("nav.method")} →</a></p>
</article>
<section class="card act">
  <h2 class="h3">${t("act.title")}</h2>
  ${gdprTool([pid])}
</section>`;
};

/* ---------- GDPR request templates (user sends them; we never do) ---------- */
function gdprTool(pids) {
  const opts = pids.filter(pid => P(pid)).map(pid => `<option value="${esc(pid)}">${esc(P(pid).publisher)}</option>`).join("");
  return `<div class="gdpr" data-gdpr>
  <p class="small">${t("act.p")}</p>
  <div class="row">
    ${pids.length > 1 ? `<label>${t("act.company")} <select data-g-company>${opts}</select></label>` : `<input type="hidden" data-g-company value="${esc(pids[0])}">`}
    <label>${t("act.which")} <select data-g-art>
      <option value="15">${t("act.a15")}</option><option value="17">${t("act.a17")}</option><option value="21">${t("act.a21")}</option>
    </select></label>
  </div>
  <p class="g-contact" data-g-contact aria-live="polite"></p>
  <textarea data-g-text rows="12" spellcheck="false" aria-label="${esc(t("act.textLabel"))}"></textarea>
  <div class="row"><button type="button" data-g-copy>${t("act.copy")}</button><a class="btn ghost" data-g-mail href="#">${t("act.mail")}</a><span class="small muted" data-g-msg aria-live="polite"></span></div>
</div>`;
}
function fillGdpr(root) {
  const pid = $("[data-g-company]", root).value, art = $("[data-g-art]", root).value, p = P(pid);
  const L = window.I18N[S.lang].letters;
  const apps = p.apps.slice(0, 6).join(", ");
  const text = L["a" + art]({ company: p.publisher, apps, date: new Date().toLocaleDateString({ en: "en-GB", fr: "fr-FR", de: "de-DE" }[S.lang]) });
  $("[data-g-text]", root).value = text;
  const subj = L.subject[art];
  const c = p.contact || {};
  const ext = u => `<a href="${esc(u)}" rel="noopener noreferrer nofollow" referrerpolicy="no-referrer" target="_blank">`;
  $("[data-g-contact]", root).innerHTML = c.email ? t("act.toEmail", { email: `<b>${esc(c.email)}</b>` })
    : c.form ? t("act.toForm", { a: ext(c.form) })
    : t("act.toNone", { a: p.policy_url ? ext(p.policy_url) : "<a>" });
  $("[data-g-mail]", root).hidden = !c.email && !!c.form;
  $("[data-g-mail]", root).href = `mailto:${c.email ? encodeURIComponent(c.email).replace("%40", "@") : ""}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(text)}`;
}

/* ---------- check my phone ---------- */
V.phone = () => `
<section class="hero slim"><h1>${t("home.door2")}</h1><p class="lede">${t("phone.lede")}</p>
  <p class="promise">${t("phone.promise")}</p></section>
<div class="phone-grid">
  <div class="inputs">
    <div class="tabs" role="tablist">
      ${["tick", "shots", "apr", "takeout", "reopen"].map((k, i) => `<button role="tab" id="tab-${k}" aria-controls="pane-${k}" aria-selected="${i === 0}" data-tab="${k}">${t("phone.tab." + k)}</button>`).join("")}
    </div>
    <section class="card pane" id="pane-tick" role="tabpanel" aria-labelledby="tab-tick">
      <p class="small">${t("phone.tick.p")}</p>
      <input type="search" data-tick-filter placeholder="${esc(t("phone.tick.ph"))}" aria-label="${esc(t("phone.tick.ph"))}">
      <ul class="ticklist" data-ticklist></ul>
    </section>
    <section class="card pane" id="pane-shots" role="tabpanel" aria-labelledby="tab-shots" hidden>
      <p>${t("phone.shots.p")}</p>
      <ol class="small steps"><li>${t("phone.shots.ios")}</li><li>${t("phone.shots.android")}</li><li>${t("phone.shots.tip")}</li></ol>
      <label class="drop"><input type="file" accept="image/*,video/*" multiple data-shots><span>${t("phone.shots.pick")}</span></label>
      <p class="small muted">${t("phone.shots.local")}</p>
      <div data-ocr-status aria-live="polite"></div>
      <div data-ocr-confirm></div>
    </section>
    <section class="card pane" id="pane-apr" role="tabpanel" aria-labelledby="tab-apr" hidden>
      <p>${t("phone.apr.p")}</p>
      <ol class="small steps"><li>${t("phone.apr.s1")}</li><li>${t("phone.apr.s2")}</li><li>${t("phone.apr.s3")}</li></ol>
      <label class="drop"><input type="file" accept=".ndjson,.json,application/x-ndjson,application/json,text/plain" data-apr><span>${t("phone.apr.pick")}</span></label>
      <div data-apr-status aria-live="polite"></div>
    </section>
    <section class="card pane" id="pane-takeout" role="tabpanel" aria-labelledby="tab-takeout" hidden>
      <p>${t("phone.takeout.p")}</p>
      <ol class="small steps"><li>${t("phone.takeout.s1")}</li><li>${t("phone.takeout.s2")}</li></ol>
      <label class="drop"><input type="file" accept=".zip,.json,application/zip,application/json" multiple data-takeout><span>${t("phone.takeout.pick")}</span></label>
      <div data-takeout-status aria-live="polite"></div>
    </section>
    <section class="card pane" id="pane-reopen" role="tabpanel" aria-labelledby="tab-reopen" hidden>
      <p>${t("phone.reopen.p")}</p>
      <label class="drop"><input type="file" accept=".html,text/html" data-reopen><span>${t("phone.reopen.pick")}</span></label>
      <div data-reopen-status aria-live="polite"></div>
    </section>
  </div>
  <aside class="card mylist" aria-labelledby="mylist-h">
    <h2 class="h3" id="mylist-h">${t("phone.list.title")}</h2>
    <div data-mylist></div>
  </aside>
</div>
<div class="listbar no-print" data-listbar hidden></div>`;

function listKey(it) { return it.pid ? "p:" + it.name + "|" + it.pid : "u:" + (it.key || it.name); }
function addToList(items) {
  const have = new Set(S.list.map(listKey));
  let n = 0;
  for (const it of items) { const k = listKey(it); if (!have.has(k)) { have.add(k); S.list.push(it); n++; } }
  renderMyList(); syncTicks(); autoSaveIfKept();
  return n;
}
function renderMyList() {
  const el = $("[data-mylist]"); if (!el) return;
  // bar pinned to the bottom of the screen: count + report button, whatever tab you're on
  const bar = $("[data-listbar]"), nKnown = S.list.filter(i => i.pid).length;
  if (bar) { bar.hidden = !S.list.length; bar.innerHTML = S.list.length ? `<div class="listbar-in"><a href="${href("phone")}" data-to-list>${t("phone.list.inList", { n: S.list.length })}</a><a class="btn" href="${href("report")}">${t("phone.list.build", { n: nKnown })} →</a></div>` : ""; }
  if (!S.list.length) { el.innerHTML = `<p class="small muted">${t("phone.list.empty")}</p>`; return; }
  const known = S.list.filter(i => i.pid), unknown = S.list.filter(i => !i.pid);
  el.innerHTML = `
    <p class="small">${t("phone.list.count", { n: known.length })}${unknown.length ? " " + t("phone.list.unknown", { n: unknown.length }) : ""}</p>
    <ul class="chips mine">${S.list.map((it, i) => `<li class="chip ${it.pid ? "" : "unk"}">${it.pid && P(it.pid).status === "scored" ? gradeBadge(P(it.pid).grade, "xs") : ""}<span>${esc(it.name)}</span><button type="button" data-remove="${i}" aria-label="${esc(t("phone.list.remove", { name: it.name }))}">×</button></li>`).join("")}</ul>
    <div class="row"><a class="btn" href="${href("report")}">${t("phone.list.build", { n: known.length })}</a><button type="button" class="ghost" data-clear>${t("phone.list.clear")}</button></div>`;
}
function tickEntries() {
  const seen = new Set(), out = [];
  const pols = Object.entries(S.cat.policies).sort((a, b) => a[1].rank - b[1].rank);
  for (const [pid, p] of pols) for (const name of p.apps) {
    if (seen.has(name + pid)) continue; seen.add(name + pid);
    out.push({ pid, name, p });
  }
  return out;
}
function renderTickList(filter = "") {
  const el = $("[data-ticklist]"); if (!el) return;
  const nf = norm(filter);
  const entries = tickEntries().filter(e => !nf || norm(e.name).includes(nf) || norm(e.p.publisher).includes(nf));
  const chosen = new Set(S.list.filter(i => i.pid).map(i => i.name + "|" + i.pid));
  el.innerHTML = entries.slice(0, nf ? 120 : 400).map(e => `<li><label>
    <input type="checkbox" data-tick="${esc(e.pid)}" data-name="${esc(e.name)}" ${chosen.has(e.name + "|" + e.pid) ? "checked" : ""}>
    <span>${esc(e.name)}</span><small>${esc(e.p.publisher)}</small>${e.p.status === "scored" ? gradeBadge(e.p.grade, "xs") : `<span class="grade g-none xs" title="${esc(t("search.pending"))}">…</span>`}</label></li>`).join("")
    || `<li class="small muted">${t("phone.tick.none")}</li>`;
}
function syncTicks() { $$("[data-tick]").forEach(cb => { cb.checked = S.list.some(i => i.pid === cb.dataset.tick && i.name === cb.dataset.name); }); }

/* --- name matching for OCR text --- */
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function matchLines(lines) {
  const found = new Map();
  for (const raw of lines) {
    // drop sizes, dates and "last used" bits that sit next to names on storage screens
    const line = norm(raw.replace(/\d+([.,]\d+)?\s*(kb|mb|gb|ko|mo|go|bytes?|octets?)\b.*$/i, "").replace(/\b(last used|dernière utilisation|zuletzt verwendet|never used|jamais utilisée|nie verwendet).*$/i, ""));
    if (!line) continue;
    for (const n of S.names) {
      const ok = line === n.norm
        || (n.norm.length >= 4 && (line.startsWith(n.norm + " ") && line.length - n.norm.length < 16))
        || (n.norm.length >= 6 && lev(line, n.norm) <= 1);
      if (ok && !found.has(n.name + "|" + n.pid)) found.set(n.name + "|" + n.pid, { pid: n.pid, name: n.name, src: "ocr", seen: raw.trim() });
    }
  }
  return [...found.values()];
}

// Store titles are long ("Clue Period & Cycle Tracker"): match the longest catalogue name the title starts with.
function matchTitle(title) {
  const tn = norm(title);
  let best = null;
  for (const n of S.names) {
    const ok = tn === n.norm || (n.norm.length >= 3 && tn.startsWith(n.norm + " "));
    if (ok && (!best || n.norm.length > best.norm.length)) best = n;
  }
  return best ? { pid: best.pid, name: best.name } : null;
}

/* --- OCR: Tesseract.js, self-hosted, runs in a worker in this tab --- */
let tessLoading = null;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve();
  if (!tessLoading) tessLoading = new Promise((res, rej) => {
    const s = document.createElement("script"); s.src = "vendor/tesseract/tesseract.min.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
  return tessLoading;
}
async function videoFrames(file, onProgress) {
  const url = URL.createObjectURL(file);
  const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.src = url;
  await new Promise((r, j) => { v.onloadedmetadata = r; v.onerror = () => j(new Error("video")); });
  const frames = [], step = 0.8, dur = Math.min(v.duration || 0, 120);
  const c = document.createElement("canvas"), ctx = c.getContext("2d");
  for (let tm = 0.1; tm < dur; tm += step) {
    await new Promise(r => { v.onseeked = r; v.currentTime = tm; });
    c.width = v.videoWidth; c.height = v.videoHeight; ctx.drawImage(v, 0, 0);
    frames.push(await new Promise(r => c.toBlob(r, "image/png")));
    onProgress && onProgress(tm / dur);
  }
  URL.revokeObjectURL(url);
  return frames;
}
async function runOcr(files) {
  const st = $("[data-ocr-status]"), cf = $("[data-ocr-confirm]");
  cf.innerHTML = "";
  st.innerHTML = `<p class="small">${t("ocr.loading")}</p>`;
  try {
    await loadTesseract();
    const worker = await Tesseract.createWorker("eng", 1, {
      workerPath: "vendor/tesseract/worker.min.js", corePath: "vendor/tesseract/core", langPath: "vendor/tesseract/lang",
      workerBlobURL: false, gzip: true, cacheMethod: "none",
    });
    let images = [];
    for (const f of files) {
      if (f.type.startsWith("video/")) {
        st.innerHTML = `<p class="small">${t("ocr.video")}</p>`;
        images = images.concat(await videoFrames(f));
      } else images.push(f);
    }
    const lines = [];
    for (let i = 0; i < images.length; i++) {
      st.innerHTML = `<p class="small">${t("ocr.reading", { i: i + 1, n: images.length })}</p><progress max="${images.length}" value="${i}"></progress>`;
      const { data } = await worker.recognize(images[i]);
      lines.push(...data.text.split(/\n+/));
    }
    await worker.terminate();
    const found = matchLines(lines);
    st.innerHTML = "";
    S.pendingOcr = found;
    cf.innerHTML = found.length ? `
      <h3>${t("ocr.found", { n: found.length })}</h3>
      <p class="small">${t("ocr.untick")}</p>
      <ul class="ticklist confirm">${found.map((f, i) => `<li><label><input type="checkbox" data-ocr="${i}" checked><span>${esc(f.name)}</span><small>${t("ocr.readAs")} “${esc(f.seen)}”</small></label></li>`).join("")}</ul>
      <div class="row"><button type="button" data-ocr-add>${t("ocr.add")}</button></div>
      <p class="small muted">${t("ocr.missing")}</p>`
      : `<p>${t("ocr.nothing")}</p>`;
  } catch (e) {
    console.error(e);
    st.innerHTML = `<p class="warn">${t("ocr.fail")}</p>`;
  }
}

/* --- iPhone App Privacy Report (.ndjson) --- */
function parseApr(text) {
  const apps = {};
  let from = null, to = null, lines = 0;
  const A = b => (apps[b] ||= { sensors: {}, domains: {} });
  for (const ln of text.split(/\r?\n/)) {
    if (!ln.trim()) continue;
    let o; try { o = JSON.parse(ln); } catch { continue; }
    lines++;
    const ts = o.timeStamp || o.firstTimeStamp;
    if (ts) { if (!from || ts < from) from = ts; if (!to || ts > to) to = ts; }
    if (o.type === "access" && o.accessor?.identifier) {
      if (o.kind && o.kind !== "intervalBegin") continue;
      const a = A(o.accessor.identifier), c = o.category || "other";
      const s = (a.sensors[c] ||= { n: 0, night: 0 });
      s.n++;
      const h = new Date(o.timeStamp).getHours();
      if (h >= 0 && h < 6) s.night++;
    } else if (o.type === "networkActivity" && o.bundleID && o.domain) {
      const a = A(o.bundleID);
      a.domains[o.domain] = (a.domains[o.domain] || 0) + (o.hits || 1);
    }
  }
  if (!lines) throw new Error("empty");
  return { apps, from, to };
}
function bundleToItem(bundle) {
  let pid = S.cat.apps["ios:" + bundle];
  if (!pid && /^com\.apple\./.test(bundle)) pid = "apple";
  if (pid) {
    const p = P(pid);
    return { pid, name: nameForBundle(bundle, p), key: "ios:" + bundle, src: "apr" };
  }
  return { pid: null, name: bundle, key: "ios:" + bundle, src: "apr" };
}
function nameForBundle(bundle, p) {
  const b = bundle.toLowerCase();
  const hit = p.apps.find(a => b.includes(norm(a).split(" ")[0]) && norm(a).split(" ")[0].length > 2);
  return hit || (p.apps.length === 1 ? p.apps[0] : p.apps[0] + (p.apps.length > 1 ? " (" + p.publisher + ")" : ""));
}

/* --- Google Takeout (zip or JSON) --- */
async function unzipJson(file, want) {
  const buf = new Uint8Array(await file.arrayBuffer()), dv = new DataView(buf.buffer);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("zip");
  let n = dv.getUint16(eocd + 10, true), off = dv.getUint32(eocd + 16, true);
  const out = [];
  const td = new TextDecoder();
  for (let k = 0; k < n; k++) {
    if (dv.getUint32(off, true) !== 0x02014b50) break;
    const method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true);
    const fnl = dv.getUint16(off + 28, true), exl = dv.getUint16(off + 30, true), cml = dv.getUint16(off + 32, true);
    const lho = dv.getUint32(off + 42, true);
    const name = td.decode(buf.subarray(off + 46, off + 46 + fnl));
    off += 46 + fnl + exl + cml;
    if (!want(name)) continue;
    const lfnl = dv.getUint16(lho + 26, true), lexl = dv.getUint16(lho + 28, true);
    const data = buf.subarray(lho + 30 + lfnl + lexl, lho + 30 + lfnl + lexl + csize);
    let txt;
    if (method === 0) txt = td.decode(data);
    else if (method === 8) txt = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
    else continue;
    out.push({ name, txt });
  }
  return out;
}
function takeoutItems(json) {
  const items = [];
  const walk = (o, ctx) => {
    if (Array.isArray(o)) return o.forEach(x => walk(x, ctx));
    if (!o || typeof o !== "object") return;
    const doc = o.doc || (o.install && o.install.doc) || (o.libraryDoc && o.libraryDoc.doc);
    if (doc && doc.title && (!doc.documentType || /app/i.test(doc.documentType))) items.push({ title: doc.title, pkg: findPkg(o) });
    for (const v of Object.values(o)) if (v && typeof v === "object") walk(v);
  };
  const findPkg = o => { let f = null; JSON.stringify(o, (k, v) => { if (!f && typeof v === "string" && /^[a-z][\w]*(\.[\w]+){1,}$/i.test(v) && S.cat.apps["android:" + v]) f = v; return v; }); return f; };
  walk(json);
  const out = [], seen = new Set();
  for (const it of items) {
    if (seen.has(it.title)) continue; seen.add(it.title);
    let pid = it.pkg ? S.cat.apps["android:" + it.pkg] : null;
    let name = it.title;
    if (!pid) { const m = matchTitle(it.title); if (m) { pid = m.pid; name = m.name; } }
    out.push({ pid: pid || null, name, key: it.pkg ? "android:" + it.pkg : "title:" + it.title, src: "takeout" });
  }
  return out;
}

/* --- re-open a downloaded report --- */
function readReportFile(text) {
  const m = text.match(/<script type="application\/json" id="firstborn-list">([\s\S]*?)<\/script>/);
  if (!m) throw new Error("nolist");
  const data = JSON.parse(m[1].replace(/\\u003c/g, "<"));
  if (!Array.isArray(data.items)) throw new Error("nolist");
  return data;
}

/* ---------- the custody report ---------- */
function analyse() {
  const items = S.list;
  const known = items.filter(i => i.pid && P(i.pid));
  const scored = known.filter(i => P(i.pid).status === "scored");
  const grades = Object.fromEntries(GRADES.map(g => [g, 0]));
  scored.forEach(i => grades[P(i.pid).grade]++);
  const pending = known.length - scored.length;
  const unknown = items.length - known.length;

  // who's at the table
  const table = new Map();
  const edges = [];
  const bump = (co, app, how) => {
    if (!co) return;
    if (!edges.some(x => x.co === co && x.app === app && x.how === how)) edges.push({ co, app, how });
    const e = table.get(co) || { apps: new Set(), how: new Set() };
    e.apps.add(app); e.how.add(how); table.set(co, e);
  };
  for (const i of known) {
    const p = P(i.pid);
    bump(p.group, i.name, "runs");
    (p.named || []).forEach(c => bump(c, i.name, "named"));
  }
  const aprRows = [];
  if (S.apr) for (const [bundle, a] of Object.entries(S.apr.apps)) {
    const bi = bundleToItem(bundle);            // same app may have come in by OCR or ticking: match by policy, not by key
    const it = bi.pid ? (items.find(x => x.pid === bi.pid && x.name === bi.name) || bi) : null;
    const appName = bi.name;
    const own = bi.pid ? P(bi.pid).group : null;
    const contacted = new Set();
    for (const d of Object.keys(a.domains)) { const co = trackerOwner(d); if (co && co !== own) { contacted.add(co); bump(co, appName, "contacted"); } }
    aprRows.push({ bundle, appName, it, a, contacted: [...contacted] });
  }
  const tableRows = [...table.entries()].map(([co, e]) => ({ co, n: e.apps.size, apps: [...e.apps], how: [...e.how] }))
    .sort((a, b) => b.n - a.n || a.co.localeCompare(b.co)).slice(0, 10);

  // AI training
  const ai = { may: 0, def: 0, toggle: 0, silent: 0, no: 0, apps: [], by: { noway: [], hard: [], toggle: [], silent: [], no: [] } };
  for (const i of scored) {
    const v = aiVerdict(P(i.pid));
    if (ai.by[v.key]) ai.by[v.key].push(i);
    if (v.key === "no") ai.no++;
    else if (v.key === "silent") ai.silent++;
    else { ai.may++; ai.def++; if (v.key === "toggle") ai.toggle++; ai.apps.push(i); }
  }
  const sensitive = scored.filter(i => isSensitive(P(i.pid)));
  const recent = scored.filter(i => daysAgo(P(i.pid).company_last_updated) <= 90);
  // reading time: count each policy once (many apps share one)
  const pols = [...new Set(scored.map(i => i.pid))];
  const minutes = pols.reduce((s, pid) => s + readMinutes(P(pid)), 0);
  const words = pols.reduce((s, pid) => s + (P(pid).words || 0), 0);
  return { items, known, scored, grades, pending, unknown, tableRows, edges, aprRows, ai, sensitive, recent, minutes, words, pols };
}

const TRACKERS = [
  [/(^|\.)(facebook\.(com|net)|fbcdn\.net|fbsbx\.com|instagram\.com|cdninstagram\.com|whatsapp\.(net|com)|meta\.com)$/, "Meta"],
  [/(^|\.)(google-analytics\.com|doubleclick\.net|googlesyndication\.com|googleadservices\.com|app-measurement\.com|firebaseio\.com|firebase(app|installations|logging|remoteconfig)?[\w-]*\.googleapis\.com|crashlytics\.com|googletagmanager\.com|admob\.com|google\.com|googleapis\.com|gstatic\.com|youtube\.com)$/, "Google"],
  [/(^|\.)(amazon-adsystem\.com|amazonaws\.com|amazon\.com|media-amazon\.com)$/, "Amazon"],
  [/(^|\.)(tiktok(v|cdn)?\.com|byteoversea\.com|ibytedtos\.com|pangle(-global)?\.(io|com)|bytedance\.com|tiktokcdn-[\w]+\.com)$/, "ByteDance"],
  [/(^|\.)(appsflyer(sdk)?\.com|appsflyer\.com)$/, "AppsFlyer"],
  [/(^|\.)adjust\.(com|io|net|world)$/, "Adjust"],
  [/(^|\.)(branch\.io|app\.link)$/, "Branch"],
  [/(^|\.)(braze\.(com|eu)|appboy\.com)$/, "Braze"],
  [/(^|\.)amplitude\.com$/, "Amplitude"],
  [/(^|\.)mixpanel\.com$/, "Mixpanel"],
  [/(^|\.)segment\.(io|com)$/, "Segment (Twilio)"],
  [/(^|\.)sentry\.io$/, "Sentry"],
  [/(^|\.)onesignal\.com$/, "OneSignal"],
  [/(^|\.)criteo\.(com|net)$/, "Criteo"],
  [/(^|\.)(applovin\.com|applvn\.com|mopub\.com)$/, "AppLovin"],
  [/(^|\.)(unity3d\.com|unityads\.unity3d\.com)$/, "Unity"],
  [/(^|\.)(supersonicads\.com|ironsrc\.(com|mobi)|is\.com)$/, "ironSource"],
  [/(^|\.)(snapchat\.com|sc-static\.net|snapkit\.com)$/, "Snap"],
  [/(^|\.)(twitter\.com|twimg\.com|x\.com)$/, "X (Twitter)"],
  [/(^|\.)(microsoft\.com|bing\.com|clarity\.ms|azure\.com|msn\.com|linkedin\.com|live\.com|office\.com|azureedge\.net)$/, "Microsoft"],
  [/(^|\.)(scorecardresearch\.com|comscore\.com)$/, "Comscore"],
  [/(^|\.)hotjar\.(com|io)$/, "Hotjar"],
  [/(^|\.)intercom\.(io|com)$/, "Intercom"],
  [/(^|\.)(mapbox\.com)$/, "Mapbox"],
  [/(^|\.)(vungle\.com|liftoff\.io)$/, "Liftoff"],
  [/(^|\.)inmobi\.com$/, "InMobi"],
  [/(^|\.)(yandex\.(ru|net|com)|appmetrica\.yandex\.com)$/, "Yandex"],
  [/(^|\.)(qq\.com|tencent\.com|gtimg\.com)$/, "Tencent"],
  [/(^|\.)(pinterest\.com|pinimg\.com)$/, "Pinterest"],
  [/(^|\.)(reddit\.com|redditstatic\.com)$/, "Reddit"],
  [/(^|\.)(taboola\.com)$/, "Taboola"],
  [/(^|\.)(outbrain\.com)$/, "Outbrain"],
  [/(^|\.)(openai\.com|chatgpt\.com)$/, "OpenAI"],
  [/(^|\.)(anthropic\.com|claude\.ai)$/, "Anthropic"],
];
function trackerOwner(domain) {
  const d = domain.toLowerCase();
  for (const [rx, co] of TRACKERS) if (rx.test(d)) return co;
  return null;
}

V.report = () => {
  if (!S.list.length) return `<section class="card"><h1>${t("rep.emptyT")}</h1><p>${t("rep.empty")}</p><p><a class="btn" href="${href("phone")}">${t("home.door2")} →</a></p></section>`;
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  return `<div class="rtbar no-print"><a class="backlink" href="${href("phone")}">← ${t("rep.edit")}</a>
    <span class="ticons"><button type="button" class="tic" data-dl title="${esc(t("rep.dl"))}" aria-label="${esc(t("rep.dl"))}">${icon("M12 4v11M7 10l5 5 5-5M5 20h14")}</button><button type="button" class="tic" data-print title="${esc(t("rep.pdf"))}" aria-label="${esc(t("rep.pdf"))}">${icon("M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M7 14h10v6H7z")}</button></span>
  </div>
  ${reportBody(analyse(), false)}`;
};

function keepBox() {
  const saved = readSaved();
  // one quiet line; the warning and the sensitive-apps option only once it's ticked
  return `<div class="keep no-print">
    <label class="tick small"><input type="checkbox" data-keep ${saved ? "checked" : ""}> <span>${t("keep.line", { days: SAVE_DAYS })}</span></label>
    ${saved ? `<p class="small warnbox">${t("keep.warn", { days: SAVE_DAYS })}</p>
    <label class="tick small"><input type="checkbox" data-keep-hide ${saved.hideSensitive ? "checked" : ""}> <span>${t("keep.hide")}</span></label>
    <p class="small">${t("keep.until", { d: fmtDate(new Date(saved.expires).toISOString().slice(0, 10)) })} <button type="button" class="danger sm" data-delete>${t("keep.delete")}</button></p>` : ""}
  </div>`;
}

/* "Who knows what about you": the report grouped by part of your life */
const REQUEST_EMAIL = "biopics-mosaique5a@icloud.com";   // the site's one contact address: "Ask us to add it" + "Corrections and right of reply" (Method page). Empty = both hidden. Set it before going online.
function whoKnows(R, standalone) {
  const apps = [];
  const seen = new Set();
  for (const i of R.scored) { const k = i.pid + "|" + i.name; if (!seen.has(k)) { seen.add(k); apps.push(i); } }
  const yes = (i, f) => P(i.pid).detection?.[f]?.a === "yes";
  const rl = (i, id) => (P(i.pid).red_lines_applied || []).includes(id);
  const ai = i => aiVerdict(P(i.pid)).key;
  const chip = i => standalone ? `<span>${esc(i.name)}</span>` : `<a href="${href("p", i.pid)}">${esc(i.name)}</a>`;
  const names = list => list.map(i => `<b>${esc(i.name)}</b>`).join(", ");
  const note = (key, list) => list.length ? `<p>${t("wk.n." + key, { apps: names(list), n: list.length })}</p>` : "";
  const T = [
    { id: "sex", in: i => yes(i, "F1"), notes: m => note("ads", m.filter(i => rl(i, "F-RL2"))) + note("ai", m.filter(i => rl(i, "F-RL4"))) + note("others", m.filter(i => rl(i, "F-RL3"))) },
    { id: "health", in: i => yes(i, "F2"), notes: m => note("ads", m.filter(i => rl(i, "F-RL2"))) + note("ai", m.filter(i => rl(i, "F-RL4"))) + note("others", m.filter(i => rl(i, "F-RL3"))) },
    { id: "where", in: i => yes(i, "F5"), notes: m => note("sold", m.filter(i => rl(i, "F-RL8"))) + note("others", m.filter(i => rl(i, "F-RL3"))) },
    { id: "face", in: i => yes(i, "F3"), notes: m => note("ai", m.filter(i => rl(i, "F-RL4"))) },
    { id: "beliefs", in: i => yes(i, "F7"), notes: m => note("ads", m.filter(i => rl(i, "F-RL2"))) },
    { id: "words", in: i => yes(i, "F8") || ["noway", "hard", "toggle"].includes(ai(i)),
      notes: m => note("aiNoway", m.filter(i => ai(i) === "noway")) + note("aiHard", m.filter(i => ai(i) === "hard")) + note("aiToggle", m.filter(i => ai(i) === "toggle")) + note("silentRl7", m.filter(i => rl(i, "F-RL7"))) + note("aiAsk", apps.filter(i => ai(i) === "no")) },
    { id: "kids", in: i => rl(i, "F-RL6"), notes: m => note("kids", m) },
  ];
  const cards = T.map(tp => ({ tp, m: apps.filter(tp.in) })).filter(x => x.m.length).map(({ tp, m }) => `
    <div class="topic">
      <h3><span>${t("wk.t." + tp.id)}</span><em>${t("rep.nApps", { n: m.length })}</em></h3>
      <p class="tl">${t("wk.l." + tp.id)}</p>
      ${tp.notes(m)}
      <div class="tags">${m.map(chip).join("")}</div>
    </div>`).join("");
  if (!cards) return "";
  return `<section class="card whoknows">
    <h2>${t("wk.title")}</h2>
    <p class="small">${t("wk.p")}${standalone ? "" : " " + t("wk.tap")}</p>
    ${cards}
  </section>`;
}

function missingBox(R, standalone) {
  const pend = [...new Set(R.known.filter(i => P(i.pid).status !== "scored").map(i => i.name))];
  const unk = [...new Set(R.items.filter(i => !(i.pid && P(i.pid))).map(i => i.name))];
  if (!pend.length && !unk.length) return "";
  return `<section class="card missing">
    <h2>${t("miss.title", { n: pend.length + unk.length })}</h2>
    ${pend.length ? `<p>${t("miss.pending", { apps: pend.map(esc).join(", "), n: pend.length })}</p>` : ""}
    ${unk.length ? `<p>${t("miss.unknown", { apps: unk.map(esc).join(", "), n: unk.length })}</p>` : ""}
    ${standalone ? "" : `<div class="row no-print">
      ${REQUEST_EMAIL && unk.length ? `<a class="btn ghost" href="mailto:${REQUEST_EMAIL}?subject=${encodeURIComponent(t("miss.mailSubject"))}&body=${encodeURIComponent(unk.join("\n"))}">${t("miss.ask")}</a>` : ""}
      <button type="button" class="ghost" data-scan-open>${t("miss.scan")}</button>
    </div>
    <div class="scan" data-scan hidden>
      <p class="small">${t("miss.scanP")}</p>
      <textarea data-scan-text rows="8" spellcheck="false" aria-label="${esc(t("miss.scanLabel"))}" placeholder="${esc(t("miss.scanPh"))}"></textarea>
      <div data-scan-out aria-live="polite"></div>
    </div>`}
  </section>`;
}

/* quick scan of a pasted policy: finds alarming sentences by keyword. Not a grade. */
const SCAN = [
  ["ai", /\b(train(s|ed|ing)?\b[^.]{0,60}\b(model|AI|algorithm)|machine learning|artificial intelligence|generative AI|large language model|entra[iî]n(er|ement)[^.]{0,40}(mod[eè]le|IA)|intelligence artificielle|KI-Training|künstliche[rn]? Intelligenz|maschinelle[sn]? Lernen)/i],
  ["sell", /\b(sell|sale of|sold)\b[^.]{0,40}\b(data|information)|\bshare\b[^.]{0,60}\b(advertis|marketing partners|third part)|vend(re|ons)[^.]{0,40}donn[ée]es|partag(er|eons)[^.]{0,60}(annonceurs|partenaires|tiers)|verkauf|weitergeben[^.]{0,60}(Werbe|Dritte)|an Dritte/i],
  ["long", /as long as (is )?(necessary|needed|required)|aussi longtemps que n[ée]cessaire|so lange (wie )?(erforderlich|notwendig)/i],
  ["sens", /\b(health|sexual|sex life|biometric|face (scan|geometry)|precise (location|geolocation)|religio|ethnic|political)|sant[ée]|vie sexuelle|biom[ée]tri|g[ée]olocalisation pr[ée]cise|Gesundheit|Sexualleben|biometrisch|genauer Standort/i],
  ["basis", /legitimate interest|int[ée]r[eê]t l[ée]gitime|berechtigte[sn]? Interesse/i],
];
function scanPolicy(text) {
  const sentences = text.replace(/\s+/g, " ").split(/(?<=[.!?;])\s+(?=[A-ZÀ-Ü“"(])/);
  const found = {};
  for (const s of sentences) for (const [k, rx] of SCAN) if (rx.test(s) && (found[k] ||= []).length < 3) found[k].push(s.length > 300 ? s.slice(0, 297) + "…" : s);
  return found;
}

/* "Who your apps let in": apps on the left, the companies they let in on the right */
function invitedGraph(R, standalone) {
  const cos = R.tableRows.map(r => r.co);
  const E = R.edges.filter(e => cos.includes(e.co));
  if (!E.length) return "";
  let apps = [...new Set(E.map(e => e.app))];
  // order companies by the average position of the apps that let them in (fewer crossings)
  const pos = co => { const ys = E.filter(e => e.co === co).map(e => apps.indexOf(e.app)); return ys.reduce((x, y) => x + y, 0) / ys.length; };
  const C = cos.filter(co => E.some(e => e.co === co)).sort((x, y) => pos(x) - pos(y));
  // then line each app up with the company that runs it (or the first one it names)
  const home = app => { const own = E.find(e => e.app === app && e.how === "runs") || E.find(e => e.app === app); return C.indexOf(own.co) + apps.indexOf(app) / 1000; };
  apps = apps.slice().sort((x, y) => home(x) - home(y));
  const ROW = 30, H = Math.max(apps.length, C.length) * ROW + 10;
  const spread = (i, n) => n === 1 ? H / 2 : 18 + i * (H - 30) / (n - 1);
  const L = 126, RX = 232, cut = (x, n) => x.length > n ? x.slice(0, n - 1) + "…" : x;
  const style = { runs: 'stroke="var(--accent)" stroke-width="4.5"', named: 'stroke="var(--hi)" stroke-width="1.8" stroke-dasharray="5 4"', contacted: 'stroke="#ff9f43" stroke-width="1.8" stroke-dasharray="1.5 4"' };
  const lines = E.map(e => {
    const y1 = spread(apps.indexOf(e.app), apps.length), y2 = spread(C.indexOf(e.co), C.length), mx = (L + RX) / 2;
    return `<path data-co="${esc(e.co)}" data-app="${esc(e.app)}" d="M${L} ${y1} C${mx} ${y1} ${mx} ${y2} ${RX} ${y2}" fill="none" stroke-linecap="round" ${style[e.how]}/>`;
  }).join("");
  const how = co => ["runs", "named", "contacted"].map(h => {
    const a = [...new Set(E.filter(e => e.co === co && e.how === h).map(e => e.app))];
    return a.length ? t("rep.inv." + h, { apps: a.join(", ") }) : "";
  }).filter(Boolean).join(" · ");
  const appT = apps.map((x, i) => `<text class="ap" data-app="${esc(x)}" data-say="${esc(t("rep.inv.app", { app: x, cos: [...new Set(E.filter(e => e.app === x).map(e => e.co))].join(", ") }))}" x="${L - 8}" y="${spread(i, apps.length) + 4}" text-anchor="end" font-size="11.5" fill="currentColor">${esc(cut(x, 18))}</text>`).join("");
  const coT = C.map((co, i) => `<text class="co" data-co="${esc(co)}" data-say="${esc(co + " " + how(co))}" x="${RX + 8}" y="${spread(i, C.length) + 4}" font-size="13" font-weight="800" fill="currentColor">${esc(cut(co, 14))}</text>`).join("");
  return `<section class="card invited">
    <h2>${t("rep.table")}</h2>
    <p class="small">${t("rep.tableP")}</p>
    <svg viewBox="0 0 340 ${H}" role="img" aria-label="${esc(t("rep.table"))}">${lines}${appT}${coT}</svg>
    ${standalone ? "" : `<p class="invcap" data-invcap aria-live="polite" data-default="${esc(t("rep.tableTap"))}">${t("rep.tableTap")}</p>`}
    <p class="legend3"><span><i class="l-runs"></i>${t("rep.how.runs")}</span><span><i class="l-named"></i>${t("rep.how.named")}</span>${E.some(e => e.how === "contacted") ? `<span><i class="l-cont"></i>${t("rep.how.contacted")}</span>` : ""}</p>
    ${standalone ? `<ul class="invlist">${C.map(co => `<li><b>${esc(co)}</b> ${how(co)}</li>`).join("")}</ul>` : ""}
  </section>`;
}

function sumLine(badge, sentence, items, meaning) {
  const names = [...new Set(items.map(i => i.name))];
  return `<div class="sumline">${badge}<p>${esc(sentence)}${meaning ? `<em class="gmean">${esc(meaning)}</em>` : ""}<small>${names.map(esc).join(", ")}</small></p></div>`;
}

function reportBody(R, standalone) {
  const link = pid => standalone ? "" : ` href="${href("p", pid)}"`;
  const tag = standalone ? "span" : "a";
  const total = R.items.length;
  const hours = R.minutes / 60;
  const sortedScored = [...R.known].sort((a, b) => (GRADES.indexOf(P(b.pid).grade) - GRADES.indexOf(P(a.pid).grade)) || a.name.localeCompare(b.name));
  return `
<article class="report">
  <header class="card rep-head">
    <p class="kicker">${t("rep.kicker", { d: fmtDate(new Date().toISOString().slice(0, 10)) })}</p>
    <h1>${t("rep.title", { n: total })}</h1>
    <div class="sumlines">
      ${GRADES.slice().reverse().filter(g => R.grades[g]).map(g => sumLine(gradeBadge(g, "sm"), t("rep.say." + g, { n: R.grades[g] }) + "*", R.scored.filter(i => P(i.pid).grade === g), t("grade.m." + g))).join("")}
      ${R.pending ? sumLine(`<span class="grade g-none sm">…</span>`, t("rep.say.pending", { n: R.pending }), R.known.filter(i => P(i.pid).status !== "scored")) : ""}
      ${R.unknown ? sumLine(`<span class="grade g-none sm">?</span>`, t("rep.say.unknown", { n: R.unknown }), R.items.filter(i => !(i.pid && P(i.pid)))) : ""}
      ${R.scored.length && !R.grades.A && !R.pending && !R.unknown ? `<p class="sum-none">${t("rep.say.none")}</p>` : ""}
    </div>
    ${standalone ? "" : keepBox()}
  </header>

  ${whoKnows(R, standalone)}
  ${missingBox(R, standalone)}

  ${invitedGraph(R, standalone)}

  <section class="card">
    <h2>${t("rep.ai")}</h2>
    <p class="big">${t("rep.aiLine", { may: R.ai.may, n: R.ai.may + R.ai.silent + R.ai.no })}</p>
    <div class="aigroups">${["noway", "hard", "toggle", "silent", "no"].filter(k => R.ai.by[k].length).map(k => `<div class="aigroup ai-${k}"><p>${t("rep.aiBy." + k, { n: R.ai.by[k].length })}</p><div class="tags">${R.ai.by[k].map(i => `<${tag}${link(i.pid)}>${esc(i.name)}</${tag}>`).join("")}</div></div>`).join("")}</div>
  </section>

  <section class="card ${R.sensitive.length ? "hot" : ""}">
    <h2>${t("rep.sens")}</h2>
    ${R.sensitive.length ? `<p class="small">${t("rep.sensP")}</p><ul class="applist">${R.sensitive.map(i => sensRow(i, link, tag)).join("")}</ul>
    <div class="rights"><h3>${t("rep.rights.title")}</h3><ul>${t("rep.rights.items").map(x => `<li>${x}</li>`).join("")}</ul><p class="small">${t("rep.rights.note")}</p></div>` : `<p class="small">${t("rep.sensNone")}</p>`}
  </section>

  <section class="card">
    <h2>${t("rep.recent")}</h2>
    ${R.recent.length ? `<p>${t("rep.recentP", { n: R.recent.length })}</p><ul class="applist">${R.recent.map(i => appRow(i, link, tag, fmtDate(P(i.pid).company_last_updated))).join("")}</ul>` : `<p class="small">${t("rep.recentNone")}</p>`}
  </section>

  <section class="card thesis">
    <h2>${t("rep.read")}</h2>
    <p class="huge">${hours >= 1 ? t("rep.hours", { n: num(Math.round(hours * 10) / 10) }) : t("common.min", { n: num(Math.round(R.minutes)) })}</p>
    <p class="small">${t("rep.readP", { words: num(R.words), n: R.pols.length, wpm: WPM })}${R.pending + R.unknown ? " " + t("rep.readMissing") : ""}</p>
  </section>

  ${S.apr ? saidVsDid(R, standalone) : ""}

  <section class="card">
    <h2>${t("rep.all")}</h2>
    ${standalone ? "" : `<p class="small">${t("rep.allP")}</p>`}
    <div class="appchips">${sortedScored.map(i => { const g = P(i.pid).status === "scored" ? P(i.pid).grade : null; return `<${tag} class="appchip"${link(i.pid)}>${g ? gradeBadge(g, "xs") : `<span class="grade g-none xs">…</span>`}${esc(i.name)}</${tag}>`; }).join("")}</div>
    ${R.unknown ? `<p class="small">${t("rep.unknownList")} ${R.items.filter(i => !i.pid).map(i => esc(i.name)).join(", ")}</p>` : ""}
  </section>

  ${standalone ? "" : `<section class="card act no-print"><h2>${t("act.title")}</h2>${gdprTool([...new Set(R.known.map(i => i.pid))])}</section>`}
  <p class="disclaimer">${t("rep.foot", { v: esc(S.cat.rubric_version), d: esc(fmtDate(S.cat.built)) })} ${t("grade.asterisk")}</p>
</article>`;
}
/* sensitive apps: say which special-category data the policy covers */
const ART9_FLAGS = ["F1", "F2", "F3", "F7", "F6"];
function sensRow(i, link, tag) {
  const p = P(i.pid), det = p.detection || {};
  const why = ART9_FLAGS.filter(f => det[f]?.a === "yes").map(f => `<span>${esc(t("rc.tag." + f))}</span>`).join("");
  return `<li><${tag} class="approw"${link(i.pid)}>${gradeBadge(p.grade, "sm")}
    <span><b>${esc(i.name)}</b>${why ? `<span class="tags">${why}</span>` : `<small>${t("rep.sensBuilt")}</small>`}</span></${tag}></li>`;
}
function appRow(i, link, tag, extra) {
  const p = P(i.pid);
  const g = p.status === "scored" ? p.grade : null;
  return `<li><${tag} class="approw"${link(i.pid)}>${g ? gradeBadge(g, "sm") : `<span class="grade g-none sm">…</span>`}
    <span><b>${esc(i.name)}</b><small>${esc(p.publisher)} · ${g ? esc(t("grade.l." + g)) + "*" : t("search.pending")}${extra ? " · " + esc(extra) : ""}</small></span></${tag}></li>`;
}
function saidVsDid(R, standalone) {
  const rows = R.aprRows.filter(r => Object.keys(r.a.sensors).length || r.contacted.length)
    .sort((a, b) => sumN(b.a.sensors) - sumN(a.a.sensors)).slice(0, 25);
  const period = S.apr.from ? t("svd.period", { from: fmtDate(S.apr.from.slice(0, 10)), to: fmtDate(S.apr.to.slice(0, 10)) }) : "";
  return `<section class="card svd">
    <h2>${t("svd.title")}</h2>
    <p class="small">${t("svd.p")} ${period}</p>
    <div class="svd-rows">${rows.map(r => {
      const p = r.it && r.it.pid ? P(r.it.pid) : null;
      const scored = p && p.status === "scored";
      const sensors = Object.entries(r.a.sensors).sort((a, b) => b[1].n - a[1].n);
      return `<div class="svd-row">
        <h3>${esc(r.appName)} ${scored ? gradeBadge(p.grade, "xs") : ""}</h3>
        <div class="cols">
          <div><p class="lab">${t("svd.did")}</p><ul>
            ${sensors.map(([c, v]) => `<li>${t("svd.used", { what: t("sensor." + c), n: v.n })}${v.night ? ` <b class="warn">${t("svd.night", { n: v.night })}</b>` : ""}</li>`).join("")}
            ${r.contacted.length ? `<li>${t("svd.contacted", { list: esc(r.contacted.join(", ")) })}</li>` : ""}
          </ul></div>
          <div><p class="lab">${t("svd.said")}</p><ul>
            ${!scored ? `<li class="muted">${p ? t("svd.notScored") : t("svd.notInCat")}</li>` : ""}
            ${scored ? sensors.map(([c]) => { const cc = sensorKey(c); return cc ? `<li>${p.sensors.includes(cc) ? t("svd.mentions", { what: t("sensor." + c) }) : `<b class="warn">${t("svd.noMention", { what: t("sensor." + c) })}</b>`}</li>` : ""; }).join("") : ""}
            ${scored ? r.contacted.map(co => `<li>${(p.named || []).includes(co) ? t("svd.named", { co: esc(co) }) : (p.mentions || []).includes(co) ? t("svd.mentioned", { co: esc(co) }) : `<b class="warn">${t("svd.notNamed", { co: esc(co) })}</b>`}</li>`).join("") : ""}
          </ul></div>
        </div></div>`;
    }).join("")}</div>
    <p class="small muted">${t("svd.caveat")}</p>
  </section>`;
}
const sumN = o => Object.values(o).reduce((s, v) => s + v.n, 0);
const sensorKey = c => ({ location: "location", camera: "camera", microphone: "microphone", contacts: "contacts", photos: "photos" }[c] || null);

/* ---------- download & print (both made in this tab) ---------- */
async function downloadReport() {
  const css = await (await fetch("css/style.css", { credentials: "omit" })).text();
  const data = { v: 1, created: new Date().toISOString(), lang: S.lang, items: S.list.map(({ pid, name, key, src }) => ({ pid, name, key, src })), apr: S.apr };
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  const html = `<!doctype html>
<html lang="${S.lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<meta name="referrer" content="no-referrer">
<title>${esc(t("site.name"))} — ${esc(t("rep.fileTitle"))}</title>
<style>${css}</style></head>
<body class="standalone"><main class="wrap">
<p class="small standalone-note">${t("rep.fileNote")}</p>
${reportBody(analyse(), true)}
</main>
<script type="application/json" id="firstborn-list">${json}</script>
</body></html>`;
  const blob = new Blob([html], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = t("rep.fileName", { d: new Date().toISOString().slice(0, 10) });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---------- keep on this device (opt-in, 30 days) ---------- */
function readSaved() {
  try {
    const raw = localStorage.getItem(SAVE_KEY); if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s.expires || Date.now() > s.expires) { localStorage.removeItem(SAVE_KEY); return null; }
    return s;
  } catch { return null; }
}
function writeSaved(hideSensitive) {
  const prev = readSaved();
  const items = S.list.filter(i => !(hideSensitive && i.pid && isSensitive(P(i.pid))));
  const s = { savedAt: Date.now(), expires: prev ? prev.expires : Date.now() + SAVE_DAYS * 864e5, hideSensitive: !!hideSensitive, items, apr: hideSensitive ? null : S.apr };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); return true; } catch { return false; }
}
function deleteSaved() { try { localStorage.removeItem(SAVE_KEY); } catch {} }
function autoSaveIfKept() { const s = readSaved(); if (s) writeSaved(s.hideSensitive); }
function savedBar() {
  const el = $("#savedbar"); const s = readSaved();
  if (!s) { el.hidden = true; el.innerHTML = ""; return; }
  el.hidden = false;
  el.innerHTML = `<span>${t("keep.bar", { n: s.items.length, d: fmtDate(new Date(s.expires).toISOString().slice(0, 10)) })}</span>
    <span class="row"><a href="${href("report")}">${t("keep.open")}</a><button type="button" class="danger sm" data-delete>${t("keep.delete")}</button></span>`;
}

/* ---------- static pages ---------- */
V.keep = () => `<article class="card prose">${t("pages.keep")}</article>`;
V.method = () => {
  const c = S.cat.criteria;
  return `<article class="card prose">${t("pages.method", { v: esc(S.cat.rubric_version), built: esc(fmtDate(S.cat.built)), n: Object.values(S.cat.policies).filter(p => p.status === "scored").length, total: Object.keys(S.cat.policies).length })}
  <h2>${t("method.gradesT")}</h2>
  <table class="gtable"><thead><tr><th>${t("grade.word")}</th><th>${t("method.points")}</th><th>${t("method.label")}</th></tr></thead><tbody>
  ${[["A", "36–45"], ["B", "28–35.5"], ["C", "19–27.5"], ["D", "10–18.5"], ["E", "0–9.5"]].map(([g, r]) => `<tr><td>${gradeBadge(g, "xs")}</td><td>${r}</td><td>${esc(t("grade.l." + g))}*<br><small>${t("grade.m." + g)}</small></td></tr>`).join("")}
  </tbody></table>
  <p class="small">${t("grade.asterisk")}</p>
  <h2>${t("method.critT")}</h2>
  ${["A", "B", "C", "D", "E"].map(b => `<h3>${t("block." + b)} <small>/${S.cat.blocks[b]}</small></h3><ul>${Object.keys(c).filter(k => c[k].block === b).map(k => `<li>${t("crit." + k)} <small>(${c[k].max})</small></li>`).join("")}</ul>`).join("")}
  <h2>${t("method.rlT")}</h2><ul>${["F-RL1", "F-RL2", "F-RL3", "F-RL4", "F-RL5", "F-RL6", "F-RL7", "F-RL8"].map(r => `<li>${r} · ${t("rl." + r)}</li>`).join("")}</ul>
  ${t("pages.method2")}
  ${REQUEST_EMAIL ? `<h2>${t("method.contactT")}</h2><p>${t("method.contactP", { mail: `<a href="mailto:${REQUEST_EMAIL}">${REQUEST_EMAIL}</a>` })}</p>` : ""}
  </article>`;
};

/* ---------- render & events ---------- */
function render() {
  const { lang, page, arg } = parseHash();
  // remember when a receipt was opened from the phone report, so it can lead back there (to the same spot)
  const prev = S.page;
  if (prev === "report") S.reportY = window.scrollY;
  if (page === "p") S.fromReport = prev === "report" || (prev === "p" && S.fromReport);
  else if (page !== "report") S.fromReport = false;
  S.page = page;
  S.lang = lang;
  document.documentElement.lang = lang;
  document.title = (page && page !== "" ? t("nav." + (page === "p" ? "check" : page)) + " · " : "") + t("site.name");
  // no title row: the pram is the home link, at the start of the menu (the home page has the big title itself)
  $("#brand").innerHTML = "";
  $(".top-in").hidden = LANGS.length < 2;
  $("#nav").innerHTML = `<a class="navhome" href="${href("")}" title="${esc(t("site.name"))}" aria-label="${esc(t("site.name"))}">${PRAM.replaceAll("pram-g", "pram-nav")}</a>` + [["check", "check"], ["phone", "phone"], ["keep", "keep"], ["method", "method"]].map(([k, p]) =>
    `<a href="${href(p)}" ${page === p || (p === "check" && page === "p") ? 'aria-current="page"' : ""}>${t("nav." + k)}</a>`).join("");
  $("#nav").hidden = !V[page] || page === "";   // home page: no top navigation, the two choices are the navigation
  $("#langs").hidden = LANGS.length < 2;
  $("#langs").innerHTML = LANGS.map(l => `<a href="#/${l}/${page}${arg ? "/" + encodeURIComponent(arg) : ""}" hreflang="${l}" lang="${l}" ${l === lang ? 'aria-current="true"' : ""}>${l.toUpperCase()}</a>`).join("");
  $("#foot").innerHTML = t("foot", { v: esc(S.cat.rubric_version), d: esc(fmtDate(S.cat.built)) });
  const view = V[page] || V[""];
  $("#view").innerHTML = view(arg);
  if (page === "p" && S.fromReport && S.list.some(i => i.pid)) $("#view").insertAdjacentHTML("afterbegin", `<p class="backbar"><a href="${href("report")}">← ${t("rep.back")}</a></p>`);
  savedBar();
  if (page === "phone") { renderTickList(); renderMyList(); }
  $$("[data-gdpr]").forEach(fillGdpr);
  const q = $("#q");
  if (q && q.value) $("#results").innerHTML = resultsHTML(q.value);
  window.scrollTo(0, page === "report" && prev === "p" && S.reportY ? S.reportY : 0);
}

document.addEventListener("submit", e => {
  if (e.target.matches("[data-search]")) {
    e.preventDefault();
    const q = $("#q").value;
    const rs = searchCatalogue(q);
    if (rs.length === 1) go("p", rs[0].pid);
    else $("#results").innerHTML = resultsHTML(q);
  }
});
document.addEventListener("input", e => {
  if (e.target.id === "q") $("#results").innerHTML = resultsHTML(e.target.value);
  if (e.target.matches("[data-tick-filter]")) renderTickList(e.target.value);
});
document.addEventListener("change", async e => {
  const el = e.target;
  if (el.matches("[data-tick]")) {
    if (el.checked) addToList([{ pid: el.dataset.tick, name: el.dataset.name, key: "tick:" + el.dataset.name, src: "tick" }]);
    else { S.list = S.list.filter(i => !(i.pid === el.dataset.tick && i.name === el.dataset.name)); renderMyList(); autoSaveIfKept(); }
  }
  if (el.matches("[data-g-company],[data-g-art]")) fillGdpr(el.closest("[data-gdpr]"));
  if (el.matches("[data-shots]") && el.files.length) runOcr([...el.files]);
  if (el.matches("[data-apr]") && el.files[0]) {
    const st = $("[data-apr-status]");
    try {
      S.apr = parseApr(await el.files[0].text());
      const items = Object.keys(S.apr.apps).map(bundleToItem);
      const n = addToList(items);
      st.innerHTML = `<p class="okmsg">${t("apr.ok", { n: Object.keys(S.apr.apps).length, k: items.filter(i => i.pid).length, added: n })}</p>`;
    } catch (err) { st.innerHTML = `<p class="warn">${t("apr.fail")}</p>`; }
  }
  if (el.matches("[data-takeout]") && el.files.length) {
    const st = $("[data-takeout-status]");
    try {
      let items = [];
      for (const f of el.files) {
        if (/\.zip$/i.test(f.name) || f.type === "application/zip") {
          const files = await unzipJson(f, n => /(Installs|Library)\.json$/i.test(n));
          if (!files.length) throw new Error("nofile");
          files.forEach(x => { items = items.concat(takeoutItems(JSON.parse(x.txt))); });
        } else items = items.concat(takeoutItems(JSON.parse(await f.text())));
      }
      const n = addToList(items);
      st.innerHTML = `<p class="okmsg">${t("takeout.ok", { n: items.length, k: items.filter(i => i.pid).length, added: n })}</p>`;
    } catch (err) { console.error(err); st.innerHTML = `<p class="warn">${t("takeout.fail")}</p>`; }
  }
  if (el.matches("[data-reopen]") && el.files[0]) {
    const st = $("[data-reopen-status]");
    try {
      const d = readReportFile(await el.files[0].text());
      if (d.apr) S.apr = d.apr;
      const n = addToList(d.items.filter(i => !i.pid || P(i.pid)));
      st.innerHTML = `<p class="okmsg">${t("reopen.ok", { n: d.items.length, added: n })} <a href="${href("report")}">${t("keep.open")} →</a></p>`;
    } catch { st.innerHTML = `<p class="warn">${t("reopen.fail")}</p>`; }
  }
  if (el.matches("[data-keep]")) {
    if (el.checked) writeSaved($("[data-keep-hide]")?.checked); else deleteSaved();
    $(".keep").outerHTML = keepBox(); savedBar();
  }
  if (el.matches("[data-keep-hide]") && readSaved()) { writeSaved(el.checked); $(".keep").outerHTML = keepBox(); savedBar(); }
});
document.addEventListener("input", e => {
  if (!e.target.matches("[data-scan-text]")) return;
  const txt = e.target.value, out = $("[data-scan-out]");
  if (txt.trim().length < 200) { out.innerHTML = txt.trim() ? `<p class="small">${t("miss.scanShort")}</p>` : ""; return; }
  const f = scanPolicy(txt), keys = Object.keys(f);
  out.innerHTML = keys.length ? `<p class="small"><b>${t("miss.scanNot")}</b></p>` + keys.map(k => `<div class="scanhit"><h3>${t("miss.k." + k)}</h3>${f[k].map(q => `<blockquote>“${esc(q)}”</blockquote>`).join("")}</div>`).join("")
    : `<p>${t("miss.scanNone")}</p>`;
});
/* "Who your apps let in": hover (mouse) or tap (touch) a company or an app to follow its lines */
function invPick(sec, el) {
  const cap = sec.querySelector("[data-invcap]");
  const key = el ? (el.dataset.co != null && el.matches(".co") ? ["co", el.dataset.co] : ["app", el.dataset.app]) : null;
  sec.classList.toggle("picking", !!key);
  sec.querySelectorAll("path, text.co, text.ap").forEach(x => x.classList.toggle("hit", !!key && x.dataset[key[0]] === key[1]));
  if (cap) cap.textContent = el ? el.dataset.say : cap.dataset.default;
}
document.addEventListener("pointerover", e => {
  const el = e.target.closest?.(".invited text.co, .invited text.ap"); if (!el || e.pointerType === "touch") return;
  const sec = el.closest(".invited"); if (!sec.dataset.stuck) invPick(sec, el);
});
document.addEventListener("pointerout", e => {
  const sec = e.target.closest?.(".invited svg")?.closest(".invited");
  if (!sec || sec.dataset.stuck || (e.relatedTarget && sec.querySelector("svg").contains(e.relatedTarget))) return;
  invPick(sec, null);
});
document.addEventListener("click", e => {
  const sec = e.target.closest?.(".invited"); if (!sec) return;
  const el = e.target.closest("text.co, text.ap");
  const same = el && sec.dataset.stuck === (el.dataset.co || "") + "|" + (el.dataset.app || "");
  sec.dataset.stuck = el && !same ? (el.dataset.co || "") + "|" + (el.dataset.app || "") : "";
  invPick(sec, el && !same ? el : null);
});
document.addEventListener("click", async e => {
  const b = e.target.closest("button,[data-tab]");
  if (!b) return;
  if (b.matches("[data-more-btn]")) { $("[data-more]").hidden = false; b.remove(); }
  if (b.matches("[data-scan-open]")) { const sc = $("[data-scan]"); sc.hidden = !sc.hidden; if (!sc.hidden) $("[data-scan-text]").focus(); }
  if (b.dataset.tab) {
    $$("[data-tab]").forEach(x => x.setAttribute("aria-selected", x === b));
    $$(".pane").forEach(p => p.hidden = p.id !== "pane-" + b.dataset.tab);
  }
  if (b.dataset.remove != null) { S.list.splice(+b.dataset.remove, 1); renderMyList(); syncTicks(); autoSaveIfKept(); }
  if (b.matches("[data-clear]")) { S.list = []; S.apr = null; renderMyList(); syncTicks(); autoSaveIfKept(); }
  if (b.matches("[data-ocr-add]")) {
    const keep = $$("[data-ocr]").filter(x => x.checked).map(x => S.pendingOcr[+x.dataset.ocr]);
    const n = addToList(keep.map(k => ({ pid: k.pid, name: k.name, key: "ocr:" + k.name, src: "ocr" })));
    $("[data-ocr-confirm]").innerHTML = `<p class="okmsg">${t("ocr.added", { n })}</p>`;
  }
  if (b.matches("[data-g-copy]")) {
    const root = b.closest("[data-gdpr]");
    try { await navigator.clipboard.writeText($("[data-g-text]", root).value); $("[data-g-msg]", root).textContent = t("act.copied"); }
    catch { $("[data-g-text]", root).select(); }
  }
  if (b.matches("[data-dl]")) downloadReport();
  if (b.matches("[data-print]")) window.print();
  if (b.matches("[data-delete]")) {
    deleteSaved(); savedBar();
    const k = $(".keep"); if (k) k.outerHTML = keepBox();
  }
});
document.addEventListener("click", e => {
  const a = e.target.closest?.("[data-to-list]"); if (!a) return;
  e.preventDefault(); $("#mylist-h")?.scrollIntoView({ behavior: "smooth", block: "start" });
});
// printing a receipt: open the quotes so they're on paper
window.addEventListener("beforeprint", () => $$("details.qtoggle").forEach(d => d.open = true));
window.addEventListener("hashchange", render);

(async () => {
  try {
    await loadCatalogue();
  } catch (e) {
    $("#view").innerHTML = `<p class="card warn">Catalogue could not be loaded.</p>`; return;
  }
  const saved = readSaved();
  if (saved) { S.list = saved.items || []; S.apr = saved.apr || null; }
  if (!/^#\/(en|fr|de)\b/.test(location.hash)) {
    const { lang, page, arg } = parseHash();
    history.replaceState(null, "", `#/${lang}/${page}${arg ? "/" + encodeURIComponent(arg) : ""}`);
  }
  render();
})();
})();
