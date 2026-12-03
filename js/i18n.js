/* One translation file for the whole site: English, French, German.
   German: plain Du-form; legal terms as in the official German GDPR text (DSGVO):
   Verantwortlicher, Empfänger, Einwilligung, berechtigtes Interesse, Rechtsgrundlage, Speicherdauer,
   Auskunftsrecht (Art. 15), Recht auf Löschung (Art. 17), Widerspruchsrecht (Art. 21), Aufsichtsbehörde,
   besondere Kategorien personenbezogener Daten (Art. 9), Drittland, Profiling.
   French: RGPD terms as in the official French text (responsable du traitement, destinataires, consentement,
   intérêt légitime, base juridique, durée de conservation, droit d'accès, droit à l'effacement, droit d'opposition,
   autorité de contrôle, catégories particulières de données). */
(function () {
const plural = (n, one, many) => (n === 1 ? one : many);

const en = {
  site: { name: "Am I selling my first born?" },
  common: { unknown: "unknown", notsaid: "not given", min: v => `${v.n} min` },
  nav: { check: "Check one app", phone: "Check my phone", keep: "We keep nothing", method: "Method", report: "Your report", p: "Receipt" },
  foot: v => `<p><b>We keep nothing.</b> No login, no cookies, no analytics, no trackers. Everything you open here stays in this tab.</p><p>Grading system ${v.v} · catalogue built ${v.d} · grades are an automated reading of each written policy, with the quote behind every point.</p><p>This is an educational website, not legal advice, and it can make mistakes. Policies change: each app's page says when we last checked its policy. We re-check every policy twice a month, but we can't guarantee that what you see matches today's version.</p><p><a href="https://solennelaz.github.io/impressum.html">Impressum</a></p>`,
  home: {
    scaleTitle: "How bad is it? The custody scale",
    kicker: "Privacy policies, translated into what you actually gave away",
    lede: "Probably not your baby. But maybe your location, your cycle, your face and your chats. We read the privacy policies you clearly did not read so you know what you agreed to.",
    door1: "Check one app or site",
    door1p: "One app, one receipt: what you give, to whom, for how long, with the quotes.",
    door2: "Check my phone",
    door2p: "All your apps at once: who knows what about you. Nothing is uploaded.",
    whyTitle: "Why the name?",
    why: v => `In a 2016 study, researchers Obar and Oeldorf-Hirsch had 543 students sign up to a social network that didn't exist. Hidden in its terms: a clause handing over their first-born child. It was a trap, set to prove that nobody reads the terms. It worked: 98% of them missed it. Real policies rarely ask for your baby. They ask for your location, your cycle and your chats, then pass them to “trusted partners”. This site reads them for you, against <a href="${v.m}">a public grading system</a> that grew out of Solenne Lazare's 2020 thesis on consent in sex-tech.`,
    promise: "We don't keep your list, your files or your name. We couldn't hand them over if asked.",
  },
  search: { label: "App, company or website", ph: "Instagram, Tinder, tinder.com…", go: "Check", none: v => `Nothing called “${v.q}” in our catalogue yet`, noneP: "We only show grades we've actually read and scored. We don't guess, and this site can't send your search anywhere to ask for it.", pending: "not scored yet" },
  check: { lede: "Search by app name, company or website. Every grade links to the sentences it comes from.", popular: v => `Already scored: ${v.n} of the ${v.total} policies we know`, popularP: "Most used first. We read and score a few more every night.", showAll: v => `Show all ${v.n}` },
  pending: { stamp: "Not scored yet", p: v => `We know this policy and it's in the reading queue (number ${v.rank}). We score a few every night and don't publish a grade until every point has a quote that really exists in the text.`, p2: "So: no grade yet, and we won't guess one.", back: "Search another" },
  grade: {
    word: "Grade", none: "no grade yet",
    l: { A: "Your first born is safe", B: "Babysitting only", C: "They've asked to be godparents", D: "You get weekends", E: "Sold: your first born" },
    m: { A: "Collects little, asks properly, shares nothing you didn't choose.", B: "Mostly fair, a few gaps or vague spots.", C: "Real gaps: you're giving more than you think.", D: "Broad collection, weak choice, wide sharing.", E: "You are the product: the policy lets sensitive data be used or passed on without naming a lawful basis." },
    asterisk: "*Grade names are a joke, inspired by the study behind our name. They follow our grading of the written policy: not an accusation, not a legal finding, and not a test of what the app really does.",
  },
  rc: {
    tagnote: { give: "Sensitive data and phone access this policy covers:", to: "Who it names, or allows:" },
    tag: { F1: "Sex life & orientation", F2: "Health", F3: "Face or voice scan", F5: "Exact location", F6: "Guesses about sensitive traits", F7: "Ethnicity, politics or religion", F8: "What you type, say or upload", ads: "Advertising partners", others: "Other companies, for their own purposes" },
    sensor: { location: "Location", contacts: "Contacts", photos: "Photos", camera: "Camera", microphone: "Microphone" },
    dates: v => `Policy last updated by the company: <b>${v.company}</b> · Last checked by us: <b>${v.us}</b>`,
    inEnglish: "summary in English",
    wouldbe: v => `Would be ${v.g} on points alone. A red line (below) pulls it down.`,
    youSigned: "By tapping “I agree”, you signed up for this",
    l: { give: "You give", to: "To", long: "For how long", ai: "AI training", no: "Can you say no and still use it?" },
    see: "see the quote", seeWhy: "the sentence it rests on", seeN: v => `the ${v.n} sentences it rests on`,
    give: { 0: "Unclear: just “information you provide”", 1: "A list, but open-ended (“such as…”)", 2: "A closed, item-by-item list" },
    to: { 0: "Unnamed “partners” and “service providers”", 1: "Types of companies, or only a few names", 2: "Named companies, and what each one gets" },
    long: { 0: "“As long as necessary”, i.e. as long as they like", 1: "A real period, or a clear trigger" },
    ai: { no: "No, not without your yes", silent: "They don't say", toggle: "Yes, on by default. You can switch it off in settings", hard: "Yes, on by default. Saying no takes an email or a form, or costs you features", noway: "Yes, and there's no way to say no" },
    no: { 0: "No: take it or leave it", 1: "Only partly, or if you pay", 2: "Yes, it works without the extras" },
    redlines: "Red lines: what the policy allows", rlOne: "Red line",
    score: "The score, block by block",
    points: v => `${v.raw} of 45 points (weighted: ${v.weighted}), which on points alone is a ${v.pg}.`,
    weighted: v => `Choice and AI count ×${v.w} here because the app touches sensitive data.`,
    form: "Form score: how readable and honest the layout is (never changes the grade)",
    readtime: v => `to read all ${v.n} words at 200 words a minute`,
    rubric: "Grading system version",
    readPolicy: "Read the policy itself",
    fingerprint: "Text fingerprint:",
    automated: "This is an automated reading of the written policy. Every point above shows the exact sentence it rests on, checked word for word against the stored text; a point with no checkable quote is never shown as fact.",
    noquote: "No quote stored for this point.",
    silent: "The policy says nothing about this. Silence counts against the company.",
    unverified: "The quote for this point couldn't be matched word for word, so we don't show it as fact.",
  },
  block: { A: "Specificity and transparency", B: "Minimisation and your choices", C: "Required GDPR information", D: "AI and your data", E: "Change control" },
  crit: {
    A1: "Personal data listed specifically", A2: "Derived and “anonymised” data described honestly", A3: "Purposes specific and linked to the data", A4: "Where the data comes from", A5: "Recipients named, with what each gets", A6: "Links to the recipients' own policies",
    B1: "Using it doesn't depend on agreeing to extra data use", B2: "A choice per purpose, off by default", B3: "Withdrawing consent is as easy as giving it", B4: "Marketing: asked first, easy to stop", B5: "Sensitive data kept to the minimum", B6: "Credible anonymisation, and a way to refuse research or sale", B7: "Usable without an account or app", B8: "No selling or sharing for advertising",
    C1: "Who the controller is and how to reach them", C2: "Your rights, how to use them, where to complain", C3: "Legal basis for each use", C4: "How long data is kept", C5: "Transfers outside the EU, and who answers for them here",
    D1: "Says whether your content trains AI, and on what legal basis", D2: "AI training off by default, easy to refuse", D3: "Outside AI providers named and bound", D4: "Chat retention and human review", D5: "Automated decisions explained",
    E1: "Warns you before changes", E2: "New purposes need fresh notice and choice", E3: "Effective date and version history",
  },
  rl: {
    "F-RL1": "Sensitive data without explicit consent", "F-RL2": "Using sensitive data for advertising", "F-RL3": "Selling or sharing sensitive data for other companies' purposes",
    "F-RL4": "Training AI on sensitive data without a separate yes", "F-RL5": "Sending sensitive data outside the EU with no safeguard named", "F-RL6": "Using children's data for ad profiling",
    "F-RL7": "Silent about the intimate things you type or say", "F-RL8": "Selling or sharing precise location",
  },
  rlx: {
    "F-RL1": "The policy covers sensitive data, like your health or sex life, without asking you for a clear, separate yes.",
    "F-RL2": "Sensitive data, like your health or sex life, can be used to pick the ads you see.",
    "F-RL3": "Sensitive data can be passed to other companies, who then use it for their own purposes.",
    "F-RL4": "Sensitive data can be used to train their AI, and you aren't asked separately first.",
    "F-RL5": "Sensitive data can leave the EU, and the policy names no legal safeguard for it.",
    "F-RL6": "Data about children can be used to build advertising profiles.",
    "F-RL7": "The policy says you share photos, chats, voice and other content, then never says what happens to it: who can read it, how long it's kept, or whether it trains AI.",
    "F-RL8": "Your exact location can be sold or shared with other companies.",
  },
  act: {
    title: "Do something about it",
    p: "A ready-made GDPR request. Send it to the company's privacy contact yourself (below). We never send anything, and we never see what you send.",
    toEmail: v => `Send it to ${v.email}, the privacy address their policy gives.`,
    toForm: v => `They take requests through a form, not by email: ${v.a}open their privacy form ↗</a> and paste the text there.`,
    toNone: v => `We haven't found their privacy address yet: it's in ${v.a}their policy ↗</a>.`,
    company: "Company", which: "Request",
    a15: "Art. 15: show me what you have on me", a17: "Art. 17: delete my data", a21: "Art. 21: stop using my data (including for AI training)",
    textLabel: "Request text", copy: "Copy the text", mail: "Open in my email app", copied: "Copied.",
  },
  letters: {
    subject: { 15: "Request for access under Article 15 GDPR", 17: "Request for erasure under Article 17 GDPR", 21: "Objection under Article 21 GDPR" },
    a15: v => `To: ${v.company}, data protection officer / privacy team
Date: ${v.date}

Request for access under Article 15 GDPR

Dear Sir or Madam,

I use ${v.apps}. Under Article 15 GDPR, please confirm whether you process personal data about me and, if so, send me:

1. a copy of all personal data you hold about me (Art. 15(3)), including data you have inferred or derived;
2. the purposes and the legal basis for each processing;
3. the recipients you have disclosed my data to, named individually (CJEU C-154/21);
4. how long each category of data will be stored;
5. where you obtained data that I did not give you myself;
6. whether my data has been used for profiling, automated decisions, or to train or improve AI models, and the logic involved;
7. any transfers to countries outside the EU/EEA and the safeguards used.

Please reply within one month, as Article 12(3) GDPR requires.

To identify me: [the email address or user name on my account]

Kind regards,
[your name]`,
    a17: v => `To: ${v.company}, data protection officer / privacy team
Date: ${v.date}

Request for erasure under Article 17 GDPR

Dear Sir or Madam,

I use ${v.apps}. Under Article 17 GDPR, please erase all personal data you hold about me without undue delay. To the extent any processing is based on my consent, I withdraw that consent (Art. 7(3)).

Please also tell every recipient you have disclosed my data to about this erasure (Art. 19), and confirm in writing which data you deleted and which, if any, you must keep, with the legal reason.

Please reply within one month, as Article 12(3) GDPR requires.

To identify me: [the email address or user name on my account]

Kind regards,
[your name]`,
    a21: v => `To: ${v.company}, data protection officer / privacy team
Date: ${v.date}

Objection under Article 21 GDPR

Dear Sir or Madam,

I use ${v.apps}. Under Article 21 GDPR, I object to the processing of my personal data based on legitimate interests, in particular:

- profiling and personalised advertising, including direct marketing (Art. 21(2) and (3));
- using my content or data to train, fine-tune or improve AI models;
- sharing my data with third parties for their own purposes.

Please stop this processing and confirm in writing that you have done so. Where you believe you have compelling legitimate grounds to continue, please state them.

Please reply within one month, as Article 12(3) GDPR requires.

To identify me: [the email address or user name on my account]

Kind regards,
[your name]`,
  },
  phone: {
    lede: "Find out what you've agreed to across your whole phone. Use any of the ways below, or several: they all add to one list.",
    promise: "Everything below is read inside this tab. Nothing is uploaded, ever.",
    tab: { tick: "Tick from a list", shots: "Screenshots or video", apr: "iPhone App Privacy Report", takeout: "Google Takeout (Android)", reopen: "Open a saved report" },
    tick: { p: "The most common apps come first. Type to search.", ph: "Search apps or companies", none: "No match in our catalogue." },
    shots: {
      p: "Take screenshots (or a screen recording while you scroll) of the screen that lists every app. Text is read by software running in this tab; the images never leave your device.",
      ios: "iPhone: Settings → General → iPhone Storage. Scroll the whole list.",
      android: "Android: Settings → Apps (See all apps).",
      tip: "Crop out notifications if you like. Wallpapers and messages are never sent anywhere either way.",
      pick: "Choose screenshots or a screen recording",
      local: "The first time, the reading engine (about 7 MB) loads from this site, not from anyone else.",
    },
    apr: {
      p: "The richest source: it shows what your apps actually did over 7 days (location, camera, microphone, contacts, and which servers they talked to).",
      s1: "Turn it on first: Settings → Privacy & Security → App Privacy Report. It needs about a week of use.",
      s2: "Then tap “Save App Privacy Report” at the bottom and save the file.",
      s3: "Open that .ndjson file here.",
      pick: "Open my App Privacy Report (.ndjson)",
    },
    takeout: {
      p: "Google can send you the list of apps you installed from the Play Store.",
      s1: "Go to takeout.google.com, deselect all, tick “Google Play Store”, and request the export. It can take hours or days.",
      s2: "Open the .zip here as it is (or the Installs.json / Library.json inside it).",
      pick: "Open my Takeout .zip or JSON",
    },
    reopen: { p: "Downloaded a report earlier? Open the file here to reload your list. It's read in this tab like everything else.", pick: "Open a downloaded report (.html)" },
    list: {
      title: "Your list", empty: "Nothing yet. Add apps with any of the tabs.",
      count: v => `${v.n} ${plural(v.n, "app", "apps")} we know.`,
      unknown: v => `${v.n} not in our catalogue yet.`,
      remove: v => `Remove ${v.name}`,
      build: v => `See my report (${v.n})`, clear: "Clear the list",
      inList: v => `${v.n} ${plural(v.n, "app", "apps")} in your list`,
    },
  },
  ocr: {
    loading: "Loading the text reader (stays on this device)…", video: "Taking frames from the video…",
    reading: v => `Reading image ${v.i} of ${v.n}…`,
    found: v => `We found ${v.n} ${plural(v.n, "app", "apps")}. Correct?`,
    untick: "Untick anything we got wrong, then add them to your list.",
    readAs: "read as", add: "Add the ticked apps", added: v => `${v.n} added to your list.`,
    missing: "Missing one? We only recognise apps in our catalogue. Add others from the “Tick from a list” tab.",
    nothing: "We couldn't recognise any app names. Try clearer screenshots of the storage list, or tick them from the list.",
    fail: "The text reader couldn't start in this browser. Tick your apps from the list instead.",
  },
  apr: { ok: v => `Read: ${v.n} apps in the report, ${v.k} in our catalogue. ${v.added} added to your list.`, fail: "That doesn't look like an App Privacy Report (.ndjson). Nothing was sent anywhere; try the file again." },
  takeout: { ok: v => `Read: ${v.n} apps, ${v.k} in our catalogue. ${v.added} added to your list.`, fail: "We couldn't find the Play Store app list in that file. Look for Installs.json or Library.json in the “Google Play Store” folder." },
  reopen: { ok: v => `Reloaded ${v.n} apps from your file (${v.added} new).`, fail: "That file isn't a report downloaded from this site." },
  wk: {
    title: "Who knows what about you",
    p: "What your apps' policies cover, grouped by part of your life. It's what the written policies allow, not proof of what each app does.",
    tap: "Tap an app to see its receipt.",
    t: { sex: "Your sex life", health: "Your body and health", where: "Where you are", face: "Your face and voice", beliefs: "Your origins and beliefs", words: "What you type and say", kids: "Your children" },
    l: { sex: "Sex life or sexual orientation.", health: "Health, cycle, fitness or medical data.", where: "Your exact location, not just your city.", face: "Face or voice scans that can identify you.", beliefs: "Ethnicity, politics or religion.", words: "Chats, posts, voice, what you search or ask.", kids: "Data about children." },
    n: {
      ads: v => `${v.apps}: the policy allows using sensitive data like this for ads.`,
      ai: v => `${v.apps}: the policy allows training AI on sensitive data like this without a separate yes.`,
      others: v => `${v.apps}: the policy allows passing sensitive data like this to other companies, for their own use.`,
      sold: v => `${v.apps}: the policy allows selling or sharing your exact location.`,
      aiNoway: v => `${v.apps}: can train their AI on it, with no way to say no.`,
      aiHard: v => `${v.apps}: can train their AI on it; saying no takes an email or a form.`,
      aiToggle: v => `${v.apps}: can train their AI on it; you can switch it off in settings.`,
      silentRl7: v => `${v.apps}: the policy says nothing about what happens to the intimate things you type or say.`,
      aiAsk: v => `${v.apps}: ${plural(v.n, "asks", "ask")} before training AI on it.`,
      kids: v => `${v.apps}: the policy allows using children's data for ad profiling.`,
    },
  },
  miss: {
    title: v => `${v.n} ${plural(v.n, "app", "apps")} we haven't read yet`,
    pending: v => `${v.apps}: in our reading queue. We score a few every night.`,
    unknown: v => `${v.apps}: not in our catalogue yet.`,
    ask: "Ask us to add it", mailSubject: "Please add these apps",
    scan: "Paste a policy for a quick scan",
    scanP: "Copy the app's privacy policy from its website and paste it here. We look for alarming phrases right here in this tab; nothing is sent. This is a quick scan, not a grade.",
    scanLabel: "Privacy policy text", scanPh: "Paste the policy text here…",
    scanShort: "Paste the whole policy: this is too short to scan.",
    scanNot: "Quick scan, not a grade: sentences worth reading, found by keywords.",
    scanNone: "No alarming phrases found by the quick scan. That doesn't make it safe: it may just use other words.",
    k: { ai: "AI and machine learning", sell: "Selling or sharing with advertisers and third parties", long: "Kept “as long as necessary”", sens: "Sensitive data", basis: "“Legitimate interest” (you have to object, not opt in)" },
  },
  rep: {
    say: {
      A: v => `${v.n} ${plural(v.n, "app keeps", "apps keep")} your first born safe.`,
      B: v => `${v.n} ${plural(v.n, "app only gets", "apps only get")} to babysit.`,
      C: v => `${v.n} ${plural(v.n, "app has", "apps have")} asked to be godparents.`,
      D: v => `${v.n} ${plural(v.n, "app has", "apps have")} your first born; you get weekends.`,
      E: v => `${v.n} ${plural(v.n, "app has", "apps have")} sold your first born.`,
      pending: v => `${v.n} ${plural(v.n, "app isn't", "apps aren't")} scored yet.`,
      unknown: v => `${v.n} ${plural(v.n, "app isn't", "apps aren't")} in our catalogue yet.`,
      none: "None of them keeps your first born safe.",
    },
    emptyT: "No apps yet", empty: "Your list is empty. Add apps first; it takes a minute and nothing leaves this tab.",
    edit: "Change my list", dl: "Download (HTML)", pdf: "Save as PDF",
    kicker: v => `Custody report · ${v.d} · made on your device`,
    title: v => `Your ${v.n} ${plural(v.n, "app", "apps")}`,
    counts: v => `${v.a} A · ${v.b} B · ${v.c} C · ${v.d} D · ${v.e} E.`,
    notInCat: "not in our catalogue yet", pending: v => `${v.n} not scored yet.`, unknown: v => `${v.n} not in our catalogue.`,
    table: "Who your apps let in",
    tableP: "Your apps on the left, the companies they let in on the right.",
    tableTap: "Point at (or tap) a company or an app to see who gets in, and how.",
    inv: { app: v => `${v.app} lets in ${v.cos}.`, runs: v => `runs ${v.apps}`, named: v => `named in the policy of ${v.apps}`, contacted: v => `contacted by ${v.apps}` },
    nApps: v => `${v.n} ${plural(v.n, "app", "apps")}`,
    how: { runs: "runs it", named: "named in the policy", contacted: "contacted (App Privacy Report)" },
    ai: "AI training",
    aiLine: v => v.may ? `${v.may} of your ${v.n} graded apps can train AI on what you give them, without asking first.` : `None of your ${v.n} graded apps trains AI on what you give them without asking first.`,
    aiBy: {
      noway: v => `Train AI on it, and you can't say no`,
      hard: v => `Train AI on it by default. Saying no takes an email or a form, or costs you features`,
      toggle: v => `Train AI on it by default. You can switch it off in the settings`,
      silent: v => `Don't say whether they train AI on it`,
      no: v => `Don't train AI on it without your yes`,
    },
    sens: "Sensitive apps (GDPR Art. 9)",
    sensP: "Health, sex life, sexual orientation, face or fingerprint scans, ethnicity, religion and politics are what the GDPR calls “special categories” (Article 9). By default, nobody may process them. An app needs a narrow exception, which for apps is usually your explicit consent. Below: the special-category data each policy covers. We read these apps' grades more strictly.",
    sensBuilt: "The app itself is built around sensitive data",
    rights: {
      title: "What the GDPR gives you for this data",
      items: [
        "<b>A separate, clear yes.</b> Accepting the terms is not enough: they need your explicit consent for this data in particular (Art. 9).",
        "<b>Taking it back.</b> You can withdraw that consent at any time, and it must be as easy as giving it (Art. 7).",
        "<b>No automatic decisions on it.</b> No decision that seriously affects you may be made by a machine alone from this data, unless you explicitly agreed (Art. 22).",
      ],
      letter: "“Do something about it”, further down, writes the request for your copy.",
      note: "A short summary, not legal advice.",
    },
    sensNone: "None of your scored apps is built around sensitive data.",
    recent: "Recent changes",
    recentP: v => `${v.n} of your apps changed their policy in the last 90 days.`,
    recentNone: "None of your scored apps changed its policy in the last 90 days.",
    read: "Time to read everything you agreed to",
    hours: v => `${v.n} hours`,
    readP: v => `${v.words} words across ${v.n} policies, at ${v.wpm} words a minute.`,
    readMissing: "Policies we haven't scored yet aren't counted, so the real number is higher.",
    back: "Back to your phone report",
    all: "Each app in detail", allP: "Tap one to see its receipt: what you give, to whom, for how long, with the quotes.", unknownList: "Not in our catalogue yet:",
    foot: v => `Built in your browser from catalogue ${v.d}, grading system ${v.v}. Nothing in this report was sent to us.`,
    fileTitle: "my custody report", fileName: v => `first-born-report-${v.d}.html`,
    fileNote: "Your saved report. To update it, open this file again on the site's “Check my phone” page: it reloads your list. This file contains your app list, so keep it somewhere private.",
  },
  keep: {
    box: "Keep this report on this device",
    line: v => `<b>Keep on this device</b> for ${v.days} days · only in this browser, never sent to us`,
    warn: v => `Anyone using this device could see it. It deletes itself after ${v.days} days.`,
    hide: "Leave sensitive apps (health, sex, dating) out of the saved copy",
    until: v => `Saved until ${v.d}.`, delete: "Delete now",
    bar: v => `A report with ${v.n} apps is saved in this browser until ${v.d}.`, open: "Open it",
  },
  svd: {
    title: "Said vs. did",
    p: "What your App Privacy Report shows next to what the policy says.",
    period: v => `Report period: ${v.from} – ${v.to}.`,
    did: "Your phone saw", said: "The policy",
    used: v => `${v.what}: used ${v.n} ${plural(v.n, "time", "times")}`,
    night: v => `(${v.n} at night, 00:00–06:00)`,
    contacted: v => `Contacted servers of: ${v.list}`,
    notScored: "Not scored yet.", notInCat: "Not in our catalogue yet.",
    mentions: v => `mentions ${v.what.toLowerCase()}`,
    noMention: v => `never mentions ${v.what.toLowerCase()}`,
    named: v => `names ${v.co} as a recipient`,
    mentioned: v => `mentions ${v.co}, but not clearly as a recipient`,
    notNamed: v => `never names ${v.co}`,
    caveat: "Contacting a company's server doesn't prove what was sent. Treat a mismatch as a question worth asking (an Art. 15 request does that), not as proof.",
  },
  sensor: { location: "Location", camera: "Camera", microphone: "Microphone", contacts: "Contacts", photos: "Photos", mediaLibrary: "Media library", calendars: "Calendar", reminders: "Reminders", screenRecording: "Screen recording", other: "Other" },
  method: {
    contactT: "Corrections and right of reply",
    contactP: v => `Think we misread a policy, or run one of these apps and want to answer? Write to ${v.mail} with the app and the sentence in question. We check it against the policy text and correct the page if we got it wrong.`, gradesT: "Grades", points: "Points /45", label: "Name", critT: "What we check", rlT: "Red lines (they can only lower a grade)" },
  pages: {
    keep: `<h1>What we keep: nothing</h1>
<p class="lede">This isn't a promise. It's how the site is built, and you can check it.</p>
<h2>On our side</h2>
<ul><li>Public things only: the privacy policies we read, their versions and dates, and the scores with their quotes.</li>
<li>No accounts, no login, no cookies, no analytics, no ads, no error tracking, no fonts or scripts from anyone else.</li>
<li>Every visitor downloads the same catalogue file, so even loading it says nothing about which apps you use.</li></ul>
<h2>On your device</h2>
<ul><li>Your list exists only in this browser tab. Close the tab and it's gone.</li>
<li>Only if you tick “Keep this report on this device” is it saved, in this browser alone, for 30 days at most, with a Delete button on every page. Anyone using this device could see it.</li>
<li>Downloaded reports are made inside your browser and saved where you choose. They're yours.</li></ul>
<h2>What we never receive</h2>
<ul><li>Your app list, your screenshots, your App Privacy Report, your Takeout file, or your name.</li>
<li>Screenshots are read by a text reader that runs inside this page. Exports are read inside this page too.</li></ul>
<h2>Check it yourself</h2>
<p>Open your browser's developer tools, go to the Network tab, and open a screenshot or export on “Check my phone”. You'll see no upload: the only requests are this site's own files. The page also carries a security rule (<code>connect-src 'self'</code>) that stops it from sending data to any other address, even by mistake.</p>
<h2>What our host sees</h2>
<p>This site is hosted on GitHub Pages (GitHub belongs to Microsoft). Like any web host, GitHub sees your IP address when your browser asks for the site's files, and keeps it in its logs for security. That's all it can see: everyone gets the same files, so it can't tell which apps you check or what's in your report. We don't get these logs.</p>
<h2>This site's own receipt</h2>
<div class="receiptbox"><dl class="lines">
<div class="line tone-ok"><dt>You give</dt><dd>Nothing to us. Your list stays in your tab. Your IP address reaches our host when the page loads, as on any website.</dd></div>
<div class="line tone-ok"><dt>To</dt><dd>Nobody, except our host GitHub, which keeps IP addresses in its security logs.</dd></div>
<div class="line tone-ok"><dt>For how long</dt><dd>Until you close the tab, or 30 days if you choose to keep it on your device.</dd></div>
<div class="line tone-ok"><dt>AI training</dt><dd>No. No AI ever sees anything of yours. AI only reads the public policies.</dd></div>
<div class="line tone-ok"><dt>Can you say no?</dt><dd>Yes. Everything is optional, and searching works without giving us anything.</dd></div>
</dl><p class="small">Self-assessed against our own grading system, not scored by the same process as the catalogue.</p></div>`,
    method: v => `<h1>Method</h1>
<p class="lede">How a policy becomes a grade, what a grade means, and what it doesn't.</p>
<p><b>Grading system ${v.v}</b> · catalogue built ${v.built} · ${v.n} of ${v.total} known policies scored so far.</p>
<h2>Where the grading system comes from</h2>
<p>The method started in Solenne Lazare's 2020 HEC Paris thesis, which graded ten sex-tech privacy policies on specificity, minimisation and choice, and the information the GDPR requires. The 2026 version keeps that grid and adds AI training, change control, and stricter reading for sensitive data. The full grading system (researchers call it a rubric), with every criterion, its legal basis and its scoring scale, is public.</p>
<h2>How a score is made</h2>
<ol><li>We fetch the policy the app or site shows EU users, store the text, and give it a fingerprint (a hash). Same fingerprint, same score.</li>
<li>An AI model (Claude) reads the stored text against each criterion and must copy the exact sentence behind each score. Silence counts against the company.</li>
<li>Code, not AI, checks every quote word for word against the stored text. A quote that doesn't match is marked unverified and never shown as fact.</li>
<li>Code adds up the points, applies the stricter reading for sensitive data, and applies red lines.</li>
<li>Twice a month we check every policy for changes. A changed text is scored again.</li></ol>
<h2>What a grade means</h2>
<p>A grade says how clearly and fairly the <b>written policy</b> treats you: what it says it collects, who it says gets it, whether you can say no. Content points are out of 45. A red line, for example sensitive data used for advertising, can only lower the grade, never raise it.</p>
<h2>What a grade doesn't mean</h2>
<ul><li>It isn't a test of what the app really does. (The App Privacy Report comparison in “Check my phone” is a first step towards that.)</li>
<li>It isn't a legal finding. We write “the policy doesn't say X”, never “illegal”.</li>
<li>A readable policy doesn't earn a better grade. Readability is shown separately and never changes the grade.</li></ul>`,
    method2: `<h2>Right of reply and corrections</h2>
<p>If you represent a company and think a score misreads your policy, tell us which point and why. We check it against the quote, correct genuine errors, and keep a public log of every correction. A changed policy is scored again on our next check.</p>
<p class="small">Contact address for replies and corrections: to be added before launch.</p>
<h2>Versions and dates</h2>
<p>Every receipt shows the date the company last updated its policy, the date we last checked it, the grading-system version, and the text's fingerprint, so you always know how fresh it is.</p>`,
  },
};

const fr = {
  site: { name: "Suis-je en train de vendre mon premier‑né ?" },
  common: { unknown: "inconnue", notsaid: "non indiquée", min: v => `${v.n} min` },
  nav: { check: "Vérifier une appli", phone: "Vérifier mon téléphone", keep: "On ne garde rien", method: "Méthode", report: "Ton rapport", p: "Reçu" },
  foot: v => `<p><b>On ne garde rien.</b> Pas de compte, pas de cookies, pas de mesure d'audience, pas de traceurs. Tout ce que tu ouvres ici reste dans cet onglet.</p><p>Grille ${v.v} · catalogue du ${v.d} · les notes sont une lecture automatisée de chaque politique écrite, avec la citation derrière chaque point.</p>`,
  home: {
    scaleTitle: "C'est grave ? L'échelle de la garde",
    kicker: "Les politiques de confidentialité, traduites en ce que tu as vraiment cédé",
    lede: "Sans doute pas ton bébé. Mais peut-être ta position, ton cycle, ton visage et tes conversations. On lit les politiques de confidentialité que tu n'as clairement pas lues, pour que tu saches ce que tu as accepté.",
    door1: "Vérifier une appli ou un site",
    door1p: "Une appli, un reçu : ce que tu donnes, à qui, pour combien de temps, avec les citations.",
    door2: "Vérifier mon téléphone",
    door2p: "Toutes tes applis d'un coup : qui sait quoi sur toi. Rien n'est envoyé.",
    whyTitle: "Pourquoi ce nom ?",
    why: v => `Dans une étude de 2016, les chercheurs Obar et Oeldorf-Hirsch ont fait s'inscrire 543 étudiants sur un réseau social qui n'existait pas. Caché dans ses conditions : une clause qui cédait leur premier‑né. C'était un piège, posé pour prouver que personne ne lit les politiques de confidentialité. Ça a marché : presque aucun ne l'a remarquée. Les vraies politiques demandent rarement ton bébé. Elles demandent ta position, ton cycle et tes conversations, puis les transmettent à des « partenaires de confiance ». Ce site les lit pour toi, selon <a href="${v.m}">une grille publique</a> née du mémoire de Solenne Lazare sur le consentement dans la sex-tech (2020).`,
    promise: "On ne garde ni ta liste, ni tes fichiers, ni ton nom. On ne pourrait pas les remettre même si on nous les demandait.",
  },
  search: { label: "Appli, entreprise ou site web", ph: "Instagram, Tinder, tinder.com…", go: "Vérifier", none: v => `Rien qui s'appelle « ${v.q} » dans notre catalogue pour l'instant`, noneP: "On n'affiche que des notes qu'on a vraiment lues et notées. On ne devine pas, et ce site ne peut envoyer ta recherche nulle part pour la demander.", pending: "pas encore notée" },
  check: { lede: "Cherche par nom d'appli, d'entreprise ou de site. Chaque note renvoie aux phrases dont elle vient.", popular: "Déjà notées" },
  pending: { stamp: "Pas encore notée", p: v => `On connaît cette politique, elle est dans la file de lecture (numéro ${v.rank}). On en note quelques-unes chaque nuit, et on ne publie une note que lorsque chaque point s'appuie sur une citation qui existe vraiment dans le texte.`, p2: "Donc : pas encore de note, et on n'en inventera pas.", back: "Chercher autre chose" },
  grade: {
    word: "Note", none: "pas encore de note",
    l: { A: "Ton premier‑né est en sécurité", B: "Juste du baby-sitting", C: "Ils veulent être parrain et marraine", D: "Tu as les week-ends", E: "Vendu : ton premier‑né" },
    m: { A: "Collecte peu, demande correctement, ne partage rien que tu n'aies choisi.", B: "Plutôt correct, quelques trous ou zones floues.", C: "De vrais trous : tu donnes plus que tu ne crois.", D: "Collecte large, peu de choix, partage étendu.", E: "Le produit, c'est toi : la politique permet d'utiliser ou de transmettre des données sensibles sans indiquer de base juridique." },
    asterisk: "*Les noms des notes sont une blague et notre avis sur la politique écrite : ni une accusation, ni une décision juridique, ni un test de ce que fait réellement l'appli.",
  },
  rc: {
    tagnote: { give: "Données sensibles et accès au téléphone que couvre cette politique :", to: "Qui elle nomme, ou autorise :" },
    tag: { F1: "Vie sexuelle et orientation", F2: "Santé", F3: "Scan du visage ou de la voix", F5: "Position exacte", F6: "Déductions sur des traits sensibles", F7: "Origine, opinions politiques ou religion", F8: "Ce que tu écris, dis ou envoies", ads: "Partenaires publicitaires", others: "D'autres entreprises, pour leurs propres fins" },
    sensor: { location: "Position", contacts: "Contacts", photos: "Photos", camera: "Appareil photo", microphone: "Micro" },
    dates: v => `Politique mise à jour par l'entreprise : <b>${v.company}</b> · Dernière vérification par nous : <b>${v.us}</b>`,
    inEnglish: "résumé en anglais",
    wouldbe: v => `Ce serait ${v.g} sur les seuls points. Une ligne rouge (plus bas) la fait baisser.`,
    youSigned: "En appuyant sur « J'accepte », tu as signé pour ça",
    l: { give: "Tu donnes", to: "À qui", long: "Pour combien de temps", ai: "Entraînement d'IA", no: "Peux-tu dire non et l'utiliser quand même ?" },
    see: "voir la citation",
    give: { 0: "Flou : juste « les informations que vous fournissez »", 1: "Une liste, mais ouverte (« notamment… »)", 2: "Une liste fermée, élément par élément" },
    to: { 0: "Des « partenaires » et « prestataires » sans nom", 1: "Des types d'entreprises, ou quelques noms seulement", 2: "Des entreprises nommées, et ce que chacune reçoit" },
    long: { 0: "« Aussi longtemps que nécessaire », autrement dit tant qu'ils veulent", 1: "Une vraie durée, ou un déclencheur clair" },
    ai: { no: "Non, pas sans ton accord", silent: "Ils ne le disent pas", toggle: "Oui, activé par défaut. Tu peux le désactiver dans les réglages", hard: "Oui, activé par défaut. Refuser demande un e-mail ou un formulaire, ou te coûte des fonctions", noway: "Oui, et aucun moyen de refuser" },
    no: { 0: "Non : c'est à prendre ou à laisser", 1: "En partie seulement, ou en payant", 2: "Oui, ça marche sans les extras" },
    redlines: "Lignes rouges : ce que la politique permet",
    score: "La note, bloc par bloc",
    points: v => `${v.raw} points sur 45 (pondéré : ${v.weighted}), soit ${v.pg} sur les seuls points.`,
    weighted: v => `Le choix et l'IA comptent ×${v.w} ici, car l'appli touche à des données sensibles.`,
    form: "Note de forme : lisibilité et honnêteté de la présentation (ne change jamais la note)",
    readtime: v => `pour lire les ${v.n} mots à 200 mots par minute`,
    rubric: "Version de la grille",
    readPolicy: "Lire la politique elle-même",
    fingerprint: "Empreinte du texte :",
    automated: "Ceci est une lecture automatisée de la politique écrite. Chaque point ci-dessus montre la phrase exacte sur laquelle il repose, vérifiée mot pour mot dans le texte conservé ; un point sans citation vérifiable n'est jamais présenté comme un fait.",
    noquote: "Pas de citation conservée pour ce point.",
    silent: "La politique ne dit rien à ce sujet. Le silence compte contre l'entreprise.",
    unverified: "La citation de ce point n'a pas pu être retrouvée mot pour mot, donc on ne la présente pas comme un fait.",
  },
  block: { A: "Précision et transparence", B: "Minimisation et tes choix", C: "Informations obligatoires du RGPD", D: "L'IA et tes données", E: "Gestion des changements" },
  crit: {
    A1: "Données personnelles listées précisément", A2: "Données dérivées et « anonymisées » décrites honnêtement", A3: "Finalités précises et reliées aux données", A4: "Origine des données indiquée", A5: "Destinataires nommés, avec ce que chacun reçoit", A6: "Liens vers les politiques des destinataires",
    B1: "L'utilisation ne dépend pas d'usages superflus de tes données", B2: "Un choix par finalité, désactivé par défaut", B3: "Retirer son consentement est aussi simple que le donner", B4: "Marketing : demandé d'abord, facile à arrêter", B5: "Données sensibles limitées au minimum", B6: "Anonymisation crédible, et possibilité de refuser la recherche ou la vente", B7: "Utilisable sans compte ni appli", B8: "Pas de vente ni de partage pour la publicité",
    C1: "Qui est le responsable du traitement et comment le joindre", C2: "Tes droits, comment les exercer, où porter plainte", C3: "Base juridique de chaque usage", C4: "Durée de conservation des données", C5: "Transferts hors UE, et qui en répond ici",
    D1: "Dit si tes contenus entraînent une IA, et sur quelle base juridique", D2: "Entraînement d'IA désactivé par défaut, facile à refuser", D3: "Fournisseurs d'IA externes nommés et encadrés", D4: "Conservation des conversations et relecture humaine", D5: "Décisions automatisées expliquées",
    E1: "Te prévient avant les changements", E2: "Nouvelle finalité : nouvelle information et nouveau choix", E3: "Date d'effet et historique des versions",
  },
  rl: {
    "F-RL1": "Données sensibles sans consentement explicite", "F-RL2": "Utiliser des données sensibles pour la publicité", "F-RL3": "Vendre ou partager des données sensibles pour les fins d'autres entreprises",
    "F-RL4": "Entraîner une IA avec des données sensibles sans accord séparé", "F-RL5": "Envoyer des données sensibles hors UE sans garantie indiquée", "F-RL6": "Utiliser des données d'enfants pour le profilage publicitaire",
    "F-RL7": "Silence sur ce que tu confies d'intime par écrit ou à voix haute", "F-RL8": "Vendre ou partager la localisation précise",
  },
  act: {
    title: "Agir",
    p: "Une demande RGPD toute prête. Envoie-la toi-même au contact vie privée de l'entreprise (ci-dessous). On n'envoie jamais rien, et on ne voit jamais ce que tu envoies.",
    toEmail: v => `Envoie-la à ${v.email}, l'adresse vie privée indiquée dans leur politique.`,
    toForm: v => `Ils prennent les demandes via un formulaire, pas par e-mail : ${v.a}ouvre leur formulaire vie privée ↗</a> et colle le texte dedans.`,
    toNone: v => `On n'a pas encore trouvé leur adresse vie privée : elle est dans ${v.a}leur politique ↗</a>.`,
    company: "Entreprise", which: "Demande",
    a15: "Art. 15 : montrez-moi ce que vous avez sur moi", a17: "Art. 17 : effacez mes données", a21: "Art. 21 : cessez d'utiliser mes données (y compris pour entraîner une IA)",
    textLabel: "Texte de la demande", copy: "Copier le texte", mail: "Ouvrir dans ma messagerie", copied: "Copié.",
  },
  letters: {
    subject: { 15: "Demande d'accès au titre de l'article 15 du RGPD", 17: "Demande d'effacement au titre de l'article 17 du RGPD", 21: "Opposition au titre de l'article 21 du RGPD" },
    a15: v => `À : ${v.company}, délégué à la protection des données / équipe vie privée
Date : ${v.date}

Demande d'accès au titre de l'article 15 du RGPD

Madame, Monsieur,

J'utilise ${v.apps}. En application de l'article 15 du RGPD, je vous prie de me confirmer si vous traitez des données à caractère personnel me concernant et, le cas échéant, de me communiquer :

1. une copie de toutes les données me concernant (art. 15, paragraphe 3), y compris les données déduites ou dérivées ;
2. les finalités et la base juridique de chaque traitement ;
3. les destinataires auxquels mes données ont été communiquées, nommément (CJUE, C-154/21) ;
4. la durée de conservation de chaque catégorie de données ;
5. la source des données que je ne vous ai pas fournies moi-même ;
6. si mes données ont servi au profilage, à des décisions automatisées, ou à entraîner ou améliorer des modèles d'IA, et la logique sous-jacente ;
7. tout transfert vers un pays hors UE/EEE et les garanties appropriées.

Je vous remercie de me répondre dans le délai d'un mois prévu à l'article 12, paragraphe 3, du RGPD.

Pour m'identifier : [l'adresse e-mail ou le nom d'utilisateur de mon compte]

Veuillez agréer, Madame, Monsieur, mes salutations distinguées.
[ton nom]`,
    a17: v => `À : ${v.company}, délégué à la protection des données / équipe vie privée
Date : ${v.date}

Demande d'effacement au titre de l'article 17 du RGPD

Madame, Monsieur,

J'utilise ${v.apps}. En application de l'article 17 du RGPD, je vous prie d'effacer dans les meilleurs délais toutes les données à caractère personnel me concernant. Dans la mesure où un traitement repose sur mon consentement, je retire ce consentement (art. 7, paragraphe 3).

Je vous prie également d'informer de cet effacement chaque destinataire à qui mes données ont été communiquées (art. 19), et de me confirmer par écrit les données effacées et, le cas échéant, celles que vous devez conserver, avec leur fondement juridique.

Je vous remercie de me répondre dans le délai d'un mois prévu à l'article 12, paragraphe 3, du RGPD.

Pour m'identifier : [l'adresse e-mail ou le nom d'utilisateur de mon compte]

Veuillez agréer, Madame, Monsieur, mes salutations distinguées.
[ton nom]`,
    a21: v => `À : ${v.company}, délégué à la protection des données / équipe vie privée
Date : ${v.date}

Opposition au titre de l'article 21 du RGPD

Madame, Monsieur,

J'utilise ${v.apps}. En application de l'article 21 du RGPD, je m'oppose au traitement de mes données à caractère personnel fondé sur l'intérêt légitime, en particulier :

- le profilage et la publicité personnalisée, y compris la prospection (art. 21, paragraphes 2 et 3) ;
- l'utilisation de mes contenus ou données pour entraîner, ajuster ou améliorer des modèles d'IA ;
- la communication de mes données à des tiers pour leurs propres finalités.

Je vous prie de cesser ces traitements et de me le confirmer par écrit. Si vous estimez disposer de motifs légitimes et impérieux pour les poursuivre, merci de les indiquer.

Je vous remercie de me répondre dans le délai d'un mois prévu à l'article 12, paragraphe 3, du RGPD.

Pour m'identifier : [l'adresse e-mail ou le nom d'utilisateur de mon compte]

Veuillez agréer, Madame, Monsieur, mes salutations distinguées.
[ton nom]`,
  },
  phone: {
    lede: "Découvre ce que tu as accepté sur tout ton téléphone. Utilise une ou plusieurs des méthodes ci-dessous : elles alimentent toutes la même liste.",
    promise: "Tout ce qui suit est lu dans cet onglet. Rien n'est jamais envoyé.",
    tab: { tick: "Cocher dans une liste", shots: "Captures ou vidéo", apr: "Rapport de confidentialité des apps (iPhone)", takeout: "Google Takeout (Android)", reopen: "Ouvrir un rapport enregistré" },
    tick: { p: "Les applis les plus courantes d'abord. Tape pour chercher.", ph: "Chercher une appli ou une entreprise", none: "Rien de tel dans notre catalogue." },
    shots: {
      p: "Fais des captures d'écran (ou un enregistrement d'écran en faisant défiler) de l'écran qui liste toutes tes applis. Le texte est lu par un logiciel qui tourne dans cet onglet ; les images ne quittent jamais ton appareil.",
      ios: "iPhone : Réglages → Général → Stockage iPhone. Fais défiler toute la liste.",
      android: "Android : Paramètres → Applications (Voir toutes les applications).",
      tip: "Tu peux rogner les notifications si tu veux. De toute façon, fonds d'écran et messages ne sont envoyés nulle part.",
      pick: "Choisir des captures ou un enregistrement d'écran",
      local: "La première fois, le lecteur de texte (environ 7 Mo) se charge depuis ce site, pas depuis un tiers.",
    },
    apr: {
      p: "La source la plus riche : elle montre ce que tes applis ont vraiment fait pendant 7 jours (localisation, caméra, micro, contacts, et à quels serveurs elles ont parlé).",
      s1: "Active-le d'abord : Réglages → Confidentialité et sécurité → Rapport de confidentialité des apps. Il faut environ une semaine d'utilisation.",
      s2: "Puis touche « Enregistrer le rapport de confidentialité des apps » en bas et enregistre le fichier.",
      s3: "Ouvre ici ce fichier .ndjson.",
      pick: "Ouvrir mon rapport (.ndjson)",
    },
    takeout: {
      p: "Google peut t'envoyer la liste des applis installées depuis le Play Store.",
      s1: "Va sur takeout.google.com, désélectionne tout, coche « Google Play Store » et demande l'export. Cela peut prendre des heures ou des jours.",
      s2: "Ouvre ici le .zip tel quel (ou le fichier Installs.json / Library.json qu'il contient).",
      pick: "Ouvrir mon .zip ou JSON Takeout",
    },
    reopen: { p: "Tu as téléchargé un rapport ? Ouvre le fichier ici pour recharger ta liste. Il est lu dans cet onglet, comme tout le reste.", pick: "Ouvrir un rapport téléchargé (.html)" },
    list: {
      title: "Ta liste", empty: "Rien pour l'instant. Ajoute des applis avec l'un des onglets.",
      count: v => `${v.n} ${plural(v.n, "appli connue", "applis connues")}.`,
      unknown: v => `${v.n} pas encore dans notre catalogue.`,
      remove: v => `Retirer ${v.name}`,
      build: v => `Voir mon rapport (${v.n})`, clear: "Vider la liste",
    },
  },
  ocr: {
    loading: "Chargement du lecteur de texte (il reste sur ton appareil)…", video: "Extraction d'images de la vidéo…",
    reading: v => `Lecture de l'image ${v.i} sur ${v.n}…`,
    found: v => `On a trouvé ${v.n} ${plural(v.n, "appli", "applis")}. C'est juste ?`,
    untick: "Décoche ce qu'on a mal lu, puis ajoute-les à ta liste.",
    readAs: "lu comme", add: "Ajouter les applis cochées", added: v => `${v.n} ${plural(v.n, "ajoutée", "ajoutées")} à ta liste.`,
    missing: "Il en manque une ? On ne reconnaît que les applis de notre catalogue. Ajoute les autres depuis l'onglet « Cocher dans une liste ».",
    nothing: "On n'a reconnu aucun nom d'appli. Essaie des captures plus nettes de la liste de stockage, ou coche-les dans la liste.",
    fail: "Le lecteur de texte n'a pas pu démarrer dans ce navigateur. Coche plutôt tes applis dans la liste.",
  },
  apr: { ok: v => `Lu : ${v.n} applis dans le rapport, ${v.k} dans notre catalogue. ${v.added} ajoutées à ta liste.`, fail: "Ce fichier ne ressemble pas à un rapport de confidentialité des apps (.ndjson). Rien n'a été envoyé ; réessaie avec le fichier." },
  takeout: { ok: v => `Lu : ${v.n} applis, ${v.k} dans notre catalogue. ${v.added} ajoutées à ta liste.`, fail: "On n'a pas trouvé la liste des applis du Play Store dans ce fichier. Cherche Installs.json ou Library.json dans le dossier « Google Play Store »." },
  reopen: { ok: v => `${v.n} applis rechargées depuis ton fichier (${v.added} nouvelles).`, fail: "Ce fichier n'est pas un rapport téléchargé depuis ce site." },
  wk: {
    title: "Qui sait quoi sur toi",
    p: "Ce que couvrent les politiques de tes applis, classé par partie de ta vie. C'est ce que les politiques écrites autorisent, pas la preuve de ce que fait chaque appli.",
    tap: "Touche une appli pour voir son reçu.",
    t: { sex: "Ta vie sexuelle", health: "Ton corps et ta santé", where: "Où tu es", face: "Ton visage et ta voix", beliefs: "Tes origines et tes convictions", words: "Ce que tu écris et dis", kids: "Tes enfants" },
    l: { sex: "Vie sexuelle ou orientation sexuelle.", health: "Santé, cycle, sport ou données médicales.", where: "Ta position exacte, pas seulement ta ville.", face: "Scans du visage ou de la voix qui peuvent t'identifier.", beliefs: "Origine ethnique, opinions politiques ou religion.", words: "Messages, publications, voix, ce que tu cherches ou demandes.", kids: "Données sur des enfants." },
    n: {
      ads: v => `${v.apps} : la politique autorise l'usage de données sensibles comme celles-ci pour la publicité.`,
      ai: v => `${v.apps} : la politique autorise l'entraînement d'IA sur des données sensibles comme celles-ci sans accord séparé.`,
      others: v => `${v.apps} : la politique autorise la transmission de données sensibles comme celles-ci à d'autres entreprises, pour leur propre usage.`,
      sold: v => `${v.apps} : la politique autorise la vente ou le partage de ta position exacte.`,
      aiNoway: v => `${v.apps} : ${plural(v.n, "peut", "peuvent")} entraîner leur IA dessus, sans moyen de refuser.`,
      aiHard: v => `${v.apps} : ${plural(v.n, "peut", "peuvent")} entraîner leur IA dessus ; refuser demande un e-mail ou un formulaire.`,
      aiToggle: v => `${v.apps} : ${plural(v.n, "peut", "peuvent")} entraîner leur IA dessus ; tu peux le désactiver dans les réglages.`,
      silentRl7: v => `${v.apps} : la politique ne dit rien de ce que deviennent les choses intimes que tu écris ou dis.`,
      aiAsk: v => `${v.apps} : ${plural(v.n, "demande", "demandent")} ton accord avant d'entraîner une IA dessus.`,
      kids: v => `${v.apps} : la politique autorise l'usage de données d'enfants pour le profilage publicitaire.`,
    },
  },
  miss: {
    title: v => `${v.n} ${plural(v.n, "appli qu'on n'a pas encore lue", "applis qu'on n'a pas encore lues")}`,
    pending: v => `${v.apps} : dans notre file de lecture. On en note quelques-unes chaque nuit.`,
    unknown: v => `${v.apps} : pas encore dans notre catalogue.`,
    ask: "Nous demander de l'ajouter", mailSubject: "Merci d'ajouter ces applis",
    scan: "Coller une politique pour un scan rapide",
    scanP: "Copie la politique de confidentialité de l'appli depuis son site et colle-la ici. On cherche les formulations inquiétantes ici même, dans cet onglet ; rien n'est envoyé. C'est un scan rapide, pas une note.",
    scanLabel: "Texte de la politique de confidentialité", scanPh: "Colle le texte de la politique ici…",
    scanShort: "Colle toute la politique : c'est trop court pour un scan.",
    scanNot: "Scan rapide, pas une note : des phrases à lire, trouvées par mots-clés.",
    scanNone: "Le scan rapide n'a trouvé aucune formulation inquiétante. Ça ne veut pas dire que c'est sûr : elle utilise peut-être d'autres mots.",
    k: { ai: "IA et apprentissage automatique", sell: "Vente ou partage avec annonceurs et tiers", long: "Conservé « aussi longtemps que nécessaire »", sens: "Données sensibles", basis: "« Intérêt légitime » (c'est à toi de t'y opposer)" },
  },
  rep: {
    say: {
      A: v => `${v.n} ${plural(v.n, "appli garde", "applis gardent")} ton premier‑né en sécurité.`,
      B: v => `${v.n} ${plural(v.n, "appli a", "applis ont")} juste le droit au baby-sitting.`,
      C: v => `${v.n} ${plural(v.n, "appli veut", "applis veulent")} être parrain et marraine.`,
      D: v => `${v.n} ${plural(v.n, "appli a", "applis ont")} ton premier‑né ; tu as les week-ends.`,
      E: v => `${v.n} ${plural(v.n, "appli a", "applis ont")} vendu ton premier‑né.`,
      pending: v => `${v.n} ${plural(v.n, "appli n'est", "applis ne sont")} pas encore ${plural(v.n, "notée", "notées")}.`,
      unknown: v => `${v.n} ${plural(v.n, "appli n'est", "applis ne sont")} pas encore dans notre catalogue.`,
      none: "Aucune ne garde ton premier‑né en sécurité.",
    },
    emptyT: "Pas encore d'applis", empty: "Ta liste est vide. Ajoute d'abord des applis : ça prend une minute et rien ne quitte cet onglet.",
    edit: "Modifier ma liste", dl: "Télécharger (HTML)", pdf: "Enregistrer en PDF",
    kicker: v => `Rapport de garde · ${v.d} · fait sur ton appareil`,
    title: v => `Tes ${v.n} ${plural(v.n, "appli", "applis")}`,
    counts: v => `${v.a} A · ${v.b} B · ${v.c} C · ${v.d} D · ${v.e} E.`,
    notInCat: "pas encore dans notre catalogue", pending: v => `${v.n} pas encore ${plural(v.n, "notée", "notées")}.`, unknown: v => `${v.n} hors de notre catalogue.`,
    table: "Qui est à table",
    tableP: "Les entreprises qui reçoivent des données du plus grand nombre de tes applis : l'entreprise qui fait tourner l'appli, celles que la politique nomme comme destinataires, et (avec un rapport de confidentialité iPhone) celles dont tes applis ont contacté les serveurs.",
    nApps: v => `${v.n} ${plural(v.n, "appli", "applis")}`,
    how: { runs: "la fait tourner", named: "nommée dans la politique", contacted: "contactée (rapport iPhone)" },
    ai: "Entraînement d'IA",
    aiLine: v => `${v.may} de tes applis peuvent entraîner une IA avec ce que tu leur donnes, toutes par défaut. ${v.toggle} te laissent le désactiver dans l'appli.`,
    aiMore: v => `${v.silent} ne disent rien à ce sujet. ${v.no} n'entraînent rien sans ton accord.`,
    sens: "Applis sensibles (RGPD, art. 9)",
    sensP: "Ces applis traitent des données de santé, de vie sexuelle, d'orientation sexuelle, biométriques ou similaires : ce que le RGPD appelle des catégories particulières de données. Leurs notes sont lues plus sévèrement.",
    sensNone: "Aucune de tes applis notées n'est construite autour de données sensibles.",
    recent: "Changements récents",
    recentP: v => `${v.n} de tes applis ont modifié leur politique ces 90 derniers jours.`,
    recentNone: "Aucune de tes applis notées n'a modifié sa politique ces 90 derniers jours.",
    read: "Temps pour lire tout ce que tu as accepté",
    hours: v => `${v.n} heures`,
    readP: v => `${v.words} mots dans ${v.n} politiques, à ${v.wpm} mots par minute.`,
    readMissing: "Les politiques pas encore notées ne sont pas comptées : le vrai chiffre est plus élevé.",
    all: "Toutes tes applis", unknownList: "Pas encore dans notre catalogue :",
    foot: v => `Construit dans ton navigateur à partir du catalogue du ${v.d}, grille ${v.v}. Rien de ce rapport ne nous a été envoyé.`,
    fileTitle: "mon rapport de garde", fileName: v => `rapport-premier-ne-${v.d}.html`,
    fileNote: "Ton rapport enregistré. Pour le mettre à jour, rouvre ce fichier sur la page « Vérifier mon téléphone » du site : ta liste se recharge. Ce fichier contient ta liste d'applis, garde-le en lieu sûr.",
  },
  keep: {
    box: "Garder ce rapport sur cet appareil",
    warn: v => `Enregistré uniquement dans ce navigateur, sur cet appareil, jamais envoyé chez nous. Toute personne qui utilise cet appareil pourrait le voir. Il s'efface tout seul après ${v.days} jours.`,
    hide: "Ne pas inclure les applis sensibles (santé, sexe, rencontres) dans la copie enregistrée",
    until: v => `Enregistré jusqu'au ${v.d}.`, delete: "Supprimer maintenant",
    bar: v => `Un rapport de ${v.n} applis est enregistré dans ce navigateur jusqu'au ${v.d}.`, open: "L'ouvrir",
  },
  svd: {
    title: "Ce qu'ils disent, ce qu'ils font",
    p: "Ce que montre ton rapport de confidentialité iPhone, à côté de ce que dit la politique.",
    period: v => `Période du rapport : ${v.from} – ${v.to}.`,
    did: "Ton téléphone a vu", said: "La politique",
    used: v => `${v.what} : ${v.n} ${plural(v.n, "accès", "accès")}`,
    night: v => `(dont ${v.n} la nuit, 0 h – 6 h)`,
    contacted: v => `A contacté les serveurs de : ${v.list}`,
    notScored: "Pas encore notée.", notInCat: "Pas encore dans notre catalogue.",
    mentions: v => `mentionne : ${v.what.toLowerCase()}`,
    noMention: v => `ne mentionne jamais : ${v.what.toLowerCase()}`,
    named: v => `nomme ${v.co} comme destinataire`,
    mentioned: v => `mentionne ${v.co}, mais pas clairement comme destinataire`,
    notNamed: v => `ne nomme jamais ${v.co}`,
    caveat: "Contacter le serveur d'une entreprise ne prouve pas ce qui a été envoyé. Vois un écart comme une question à poser (une demande au titre de l'art. 15 sert à ça), pas comme une preuve.",
  },
  sensor: { location: "Localisation", camera: "Caméra", microphone: "Micro", contacts: "Contacts", photos: "Photos", mediaLibrary: "Médiathèque", calendars: "Calendrier", reminders: "Rappels", screenRecording: "Enregistrement d'écran", other: "Autre" },
  method: { gradesT: "Les notes", points: "Points /45", label: "Nom", critT: "Ce qu'on vérifie", rlT: "Lignes rouges (elles ne peuvent que baisser une note)" },
  pages: {
    keep: `<h1>Ce qu'on garde : rien</h1>
<p class="lede">Ce n'est pas une promesse. C'est la façon dont le site est construit, et tu peux le vérifier.</p>
<h2>De notre côté</h2>
<ul><li>Uniquement des choses publiques : les politiques de confidentialité qu'on lit, leurs versions et dates, et les notes avec leurs citations.</li>
<li>Pas de compte, pas de connexion, pas de cookies, pas de mesure d'audience, pas de pub, pas de suivi d'erreurs, ni polices ni scripts venant de tiers.</li>
<li>Chaque visiteur télécharge le même fichier de catalogue : même le charger ne dit rien des applis que tu utilises.</li></ul>
<h2>Sur ton appareil</h2>
<ul><li>Ta liste n'existe que dans cet onglet. Ferme l'onglet, elle disparaît.</li>
<li>Seulement si tu coches « Garder ce rapport sur cet appareil », elle est enregistrée, dans ce navigateur uniquement, pour 30 jours au plus, avec un bouton Supprimer sur chaque page. Toute personne qui utilise cet appareil pourrait la voir.</li>
<li>Les rapports téléchargés sont fabriqués dans ton navigateur et enregistrés où tu veux. Ils sont à toi.</li></ul>
<h2>Ce qu'on ne reçoit jamais</h2>
<ul><li>Ta liste d'applis, tes captures d'écran, ton rapport de confidentialité iPhone, ton fichier Takeout, ou ton nom.</li>
<li>Les captures sont lues par un lecteur de texte qui tourne dans cette page. Les exports sont lus dans cette page aussi.</li></ul>
<h2>Vérifie toi-même</h2>
<p>Ouvre les outils de développement de ton navigateur, onglet Réseau, puis ouvre une capture ou un export dans « Vérifier mon téléphone ». Tu ne verras aucun envoi : les seules requêtes sont les fichiers de ce site. La page porte aussi une règle de sécurité (<code>connect-src 'self'</code>) qui l'empêche d'envoyer des données vers toute autre adresse, même par erreur.</p>
<p>Quand le site sera en ligne, l'hébergeur verra ce que voit tout hébergeur web (ton adresse IP qui demande des fichiers publics). On choisira les réglages qui en gardent le moins possible, et on le dira ici.</p>
<h2>Le reçu de ce site</h2>
<div class="receiptbox"><dl class="lines">
<div class="line tone-ok"><dt>Tu donnes</dt><dd>Rien. Ta liste reste dans ton onglet.</dd></div>
<div class="line tone-ok"><dt>À qui</dt><dd>Personne.</dd></div>
<div class="line tone-ok"><dt>Pour combien de temps</dt><dd>Jusqu'à ce que tu fermes l'onglet, ou 30 jours si tu choisis de la garder sur ton appareil.</dd></div>
<div class="line tone-ok"><dt>Entraînement d'IA</dt><dd>Non. Aucune IA ne voit jamais rien de ce qui t'appartient. L'IA ne lit que les politiques publiques.</dd></div>
<div class="line tone-ok"><dt>Peux-tu dire non ?</dt><dd>Oui. Tout est facultatif, et la recherche marche sans rien nous donner.</dd></div>
</dl><p class="small">Auto-évaluation selon notre propre grille, pas notée par le même processus que le catalogue.</p></div>`,
    method: v => `<h1>Méthode</h1>
<p class="lede">Comment une politique devient une note, ce que veut dire une note, et ce qu'elle ne veut pas dire.</p>
<p><b>Grille ${v.v}</b> · catalogue du ${v.built} · ${v.n} politiques notées sur ${v.total} connues à ce jour.</p>
<h2>D'où vient la grille</h2>
<p>La méthode est née de la thèse HEC Paris de Solenne Lazare (2020), qui notait dix politiques de confidentialité de la sex-tech sur la précision, la minimisation et le choix, et les informations exigées par le RGPD. La version 2026 garde cette grille et ajoute l'entraînement d'IA, la gestion des changements et une lecture plus stricte pour les données sensibles. La grille complète, avec chaque critère, sa base juridique et son barème, est publique.</p>
<h2>Comment une note est faite</h2>
<ol><li>On récupère la politique que l'appli ou le site montre aux utilisateurs de l'UE, on conserve le texte et on lui donne une empreinte (un hash). Même empreinte, même note.</li>
<li>Un modèle d'IA (Claude) lit le texte conservé critère par critère et doit recopier la phrase exacte derrière chaque note. Le silence compte contre l'entreprise.</li>
<li>Du code, pas l'IA, vérifie chaque citation mot pour mot dans le texte conservé. Une citation qui ne correspond pas est marquée non vérifiée et n'est jamais présentée comme un fait.</li>
<li>Le code additionne les points, applique la lecture plus stricte pour les données sensibles, puis les lignes rouges.</li>
<li>Deux fois par mois, on vérifie si chaque politique a changé. Un texte modifié est noté à nouveau.</li></ol>
<h2>Ce que veut dire une note</h2>
<p>Une note dit avec quelle clarté et quelle loyauté la <b>politique écrite</b> te traite : ce qu'elle dit collecter, à qui elle dit le donner, si tu peux dire non. Les points de fond sont sur 45. Une ligne rouge, par exemple des données sensibles utilisées pour la publicité, ne peut que baisser la note, jamais la monter.</p>
<h2>Ce qu'une note ne veut pas dire</h2>
<ul><li>Ce n'est pas un test de ce que fait vraiment l'appli. (La comparaison avec le rapport de confidentialité iPhone, dans « Vérifier mon téléphone », est un premier pas dans ce sens.)</li>
<li>Ce n'est pas une décision juridique. On écrit « la politique ne dit pas X », jamais « illégal ».</li>
<li>Une politique lisible n'obtient pas une meilleure note. La lisibilité est affichée à part et ne change jamais la note.</li></ul>`,
    method2: `<h2>Droit de réponse et corrections</h2>
<p>Si tu représentes une entreprise et penses qu'une note lit mal ta politique, dis-nous quel point et pourquoi. On le vérifie à partir de la citation, on corrige les vraies erreurs, et on tient un journal public de chaque correction. Une politique modifiée est notée à nouveau lors de notre vérification suivante.</p>
<p class="small">Adresse de contact pour les réponses et corrections : ajoutée avant le lancement.</p>
<h2>Versions et dates</h2>
<p>Chaque reçu affiche la date de dernière mise à jour de la politique par l'entreprise, la date de notre dernière vérification, la version de la grille et l'empreinte du texte : tu sais toujours de quand date l'information.</p>`,
  },
};

const de = {
  site: { name: "Verkaufe ich gerade mein Erstgeborenes?" },
  common: { unknown: "unbekannt", notsaid: "nicht angegeben", min: v => `${v.n} Min.` },
  nav: { check: "Eine App prüfen", phone: "Mein Handy prüfen", keep: "Wir speichern nichts", method: "Methode", report: "Dein Bericht", p: "Beleg" },
  foot: v => `<p><b>Wir speichern nichts.</b> Kein Login, keine Cookies, keine Reichweitenmessung, keine Tracker. Alles, was du hier öffnest, bleibt in diesem Tab.</p><p>Bewertungsraster ${v.v} · Katalog vom ${v.d} · Die Noten sind eine automatisierte Auswertung der jeweiligen schriftlichen Datenschutzerklärung, mit dem Zitat hinter jedem Punkt.</p>`,
  home: {
    scaleTitle: "Wie schlimm ist es? Die Sorgerechtsskala",
    kicker: "Datenschutzerklärungen, übersetzt in das, was du wirklich hergegeben hast",
    lede: "Wahrscheinlich nicht dein Baby. Aber vielleicht deinen Standort, deinen Zyklus, dein Gesicht und deine Chats. Wir lesen die Datenschutzerklärungen, die du ganz offensichtlich nicht gelesen hast, damit du weißt, wozu du Ja gesagt hast.",
    door1: "Eine App oder Website prüfen",
    door1p: "Eine App, ein Beleg: was du hergibst, an wen, wie lange, mit den Zitaten.",
    door2: "Mein Handy prüfen",
    door2p: "Alle deine Apps auf einmal: wer was über dich weiß. Nichts wird hochgeladen.",
    whyTitle: "Warum dieser Name?",
    why: v => `In einer Studie von 2016 ließen die Forschenden Obar und Oeldorf-Hirsch 543 Studierende sich bei einem sozialen Netzwerk anmelden, das es nicht gab. Versteckt in den Nutzungsbedingungen: eine Klausel, mit der sie ihr erstgeborenes Kind abtraten. Das war eine Falle, um zu beweisen, dass niemand Datenschutzerklärungen liest. Es hat funktioniert: Fast niemandem fiel es auf. Echte Datenschutzerklärungen verlangen selten dein Baby. Sie verlangen deinen Standort, deinen Zyklus und deine Chats und geben sie an „vertrauenswürdige Partner“ weiter. Diese Website liest sie für dich, nach <a href="${v.m}">einem öffentlichen Bewertungsschema</a>, das aus Solenne Lazares Abschlussarbeit von 2020 über Einwilligung bei Sex-Tech hervorging.`,
    promise: "Wir speichern weder deine Liste noch deine Dateien noch deinen Namen. Wir könnten sie nicht herausgeben, selbst wenn man uns danach fragen würde.",
  },
  search: { label: "App, Firma oder Website", ph: "Instagram, Tinder, tinder.com …", go: "Prüfen", none: v => `Noch nichts namens „${v.q}“ in unserem Katalog`, noneP: "Wir zeigen nur Noten, die wir wirklich gelesen und bewertet haben. Wir raten nicht, und diese Website kann deine Suche nirgendwohin schicken, um nachzufragen.", pending: "noch nicht bewertet" },
  check: { lede: "Suche nach App-Name, Firma oder Website. Jede Note verlinkt auf die Sätze, aus denen sie stammt.", popular: "Schon bewertet" },
  pending: { stamp: "Noch nicht bewertet", p: v => `Wir kennen diese Datenschutzerklärung, sie steht in der Lese-Warteschlange (auf Platz ${v.rank}). Wir bewerten jede Nacht ein paar und veröffentlichen eine Note erst, wenn jeder Punkt auf einem Zitat beruht, das wirklich so im Text steht.`, p2: "Also: noch keine Note, und wir raten auch keine.", back: "Etwas anderes suchen" },
  grade: {
    word: "Note", none: "noch keine Note",
    l: { A: "Dein Erstgeborenes ist sicher", B: "Darf nur babysitten", C: "Sie wollen Paten werden", D: "Du hast es nur am Wochenende", E: "Dein Erstgeborenes ist verkauft" },
    m: { A: "Sammelt wenig, fragt richtig, gibt nichts weiter, was du nicht gewählt hast.", B: "Meist fair, ein paar Lücken oder vage Stellen.", C: "Echte Lücken: Du gibst mehr her, als du denkst.", D: "Sammelt viel, lässt dir wenig Wahl, gibt viel weiter.", E: "Du bist das Produkt: Laut Datenschutzerklärung werden sensible Daten genutzt oder weitergegeben, ohne dass eine Rechtsgrundlage genannt wird." },
    asterisk: "*Die Namen der Noten sind ein Witz und unsere Meinung über die schriftliche Datenschutzerklärung: keine Anschuldigung, keine rechtliche Bewertung und kein Test dessen, was die App wirklich tut.",
  },
  rc: {
    tagnote: { give: "Sensible Daten und Handy-Zugriffe, die diese Datenschutzerklärung abdeckt:", to: "Wen sie nennt oder zulässt:" },
    tag: { F1: "Sexualleben & Orientierung", F2: "Gesundheit", F3: "Gesichts- oder Stimmscan", F5: "Genauer Standort", F6: "Rückschlüsse auf sensible Merkmale", F7: "Herkunft, Politik oder Religion", F8: "Was du schreibst, sagst oder hochlädst", ads: "Werbepartner", others: "Andere Firmen, für eigene Zwecke" },
    sensor: { location: "Standort", contacts: "Kontakte", photos: "Fotos", camera: "Kamera", microphone: "Mikrofon" },
    dates: v => `Datenschutzerklärung zuletzt geändert von der Firma: <b>${v.company}</b> · Zuletzt von uns geprüft: <b>${v.us}</b>`,
    inEnglish: "Zusammenfassung auf Englisch",
    wouldbe: v => `Nach Punkten allein wäre es Note ${v.g}. Eine rote Linie (unten) zieht die Note herunter.`,
    youSigned: "Mit „Ich stimme zu“ hast du dich darauf eingelassen",
    l: { give: "Du gibst", to: "An wen", long: "Wie lange", ai: "KI-Training", no: "Kannst du Nein sagen und es trotzdem nutzen?" },
    see: "Zitat ansehen",
    give: { 0: "Unklar: nur „Informationen, die du uns gibst“", 1: "Eine Liste, aber offen („unter anderem …“)", 2: "Eine abschließende Liste, Punkt für Punkt" },
    to: { 0: "Ungenannte „Partner“ und „Dienstleister“", 1: "Arten von Firmen oder nur ein paar Namen", 2: "Namentlich genannte Firmen und was jede bekommt" },
    long: { 0: "„So lange wie erforderlich“, also so lange sie wollen", 1: "Eine echte Frist oder ein klarer Auslöser" },
    ai: { no: "Nein, nicht ohne dein Ja", silent: "Sagen sie nicht", toggle: "Ja, standardmäßig an. Du kannst es in den Einstellungen ausschalten", hard: "Ja, standardmäßig an. Nein sagen geht nur per E-Mail oder Formular oder kostet dich Funktionen", noway: "Ja, und du kannst nicht Nein sagen" },
    no: { 0: "Nein: alles oder nichts", 1: "Nur teilweise oder gegen Bezahlung", 2: "Ja, es funktioniert auch ohne die Extras" },
    redlines: "Rote Linien: Das erlaubt die Datenschutzerklärung",
    score: "Die Bewertung, Block für Block",
    points: v => `${v.raw} von 45 Punkten (gewichtet: ${v.weighted}), nach Punkten allein also Note ${v.pg}.`,
    weighted: v => `Wahlfreiheit und KI zählen hier ×${v.w}, weil die App mit sensiblen Daten zu tun hat.`,
    form: "Lesbarkeit: wie lesbar und ehrlich die Aufmachung ist (zählt nicht zur Note)",
    readtime: v => `Lesezeit für alle ${v.n} Wörter, bei 200 Wörtern pro Minute`,
    rubric: "Version des Bewertungsrasters",
    readPolicy: "Die Datenschutzerklärung selbst lesen",
    fingerprint: "Fingerabdruck des Textes:",
    automated: "Das ist eine automatisierte Auswertung der schriftlichen Datenschutzerklärung. Jeder Punkt oben zeigt den genauen Satz, auf dem er beruht, Wort für Wort mit dem gespeicherten Text abgeglichen; ein Punkt ohne überprüfbares Zitat wird nie als Tatsache dargestellt.",
    noquote: "Für diesen Punkt ist kein Zitat gespeichert.",
    silent: "Die Datenschutzerklärung sagt dazu nichts. Schweigen zählt gegen die Firma.",
    unverified: "Das Zitat für diesen Punkt ließ sich nicht Wort für Wort im Text finden, deshalb zeigen wir es nicht als Tatsache.",
  },
  block: { A: "Genauigkeit und Transparenz", B: "Datenminimierung und deine Wahl", C: "Pflichtangaben nach der DSGVO", D: "KI und deine Daten", E: "Umgang mit Änderungen" },
  crit: {
    A1: "Personenbezogene Daten konkret aufgezählt", A2: "Abgeleitete und „anonymisierte“ Daten ehrlich beschrieben", A3: "Zwecke konkret und den Daten zugeordnet", A4: "Herkunft der Daten angegeben", A5: "Empfänger namentlich genannt, mit den Daten, die jeder bekommt", A6: "Links zu den Datenschutzerklärungen der Empfänger",
    B1: "Kein Kopplungszwang: Die App geht auch ohne Einwilligung in zusätzliche Datennutzung", B2: "Eine Wahl pro Zweck, standardmäßig aus", B3: "Einwilligung widerrufen ist so leicht wie sie zu erteilen", B4: "Werbung: erst gefragt, leicht abzubestellen", B5: "Sensible Daten auf das Nötigste beschränkt", B6: "Glaubwürdige Anonymisierung und ein Nein zu Forschung oder Verkauf", B7: "Nutzbar ohne Konto oder App", B8: "Kein Verkauf und keine Weitergabe für Werbung",
    C1: "Wer der Verantwortliche ist und wie du ihn erreichst", C2: "Deine Rechte, wie du sie nutzt, wo du dich beschwerst", C3: "Rechtsgrundlage für jede Nutzung", C4: "Speicherdauer", C5: "Übermittlung an Drittländer, Garantien und Vertreter in der EU",
    D1: "Sagt, ob mit deinen Inhalten KI trainiert wird, und auf welcher Rechtsgrundlage", D2: "KI-Training standardmäßig aus, leicht abzulehnen", D3: "Externe KI-Anbieter genannt und vertraglich gebunden", D4: "Speicherung von Chats und Mitlesen durch Menschen", D5: "Automatisierte Entscheidungen erklärt",
    E1: "Warnt dich vor Änderungen", E2: "Neue Zwecke: neue Information und neue Wahl", E3: "Gültigkeitsdatum und Versionsverlauf",
  },
  rl: {
    "F-RL1": "Sensible Daten ohne ausdrückliche Einwilligung", "F-RL2": "Nutzung sensibler Daten für Werbung", "F-RL3": "Verkauf oder Weitergabe sensibler Daten für fremde Zwecke",
    "F-RL4": "KI-Training mit sensiblen Daten ohne gesondertes Ja", "F-RL5": "Übermittlung sensibler Daten an Drittländer ohne genannte Garantien", "F-RL6": "Nutzung von Daten Minderjähriger für Werbeprofile",
    "F-RL7": "Schweigt dazu, was mit intimen Dingen passiert, die du eintippst oder sagst", "F-RL8": "Verkauf oder Weitergabe des genauen Standorts",
  },
  act: {
    title: "Etwas dagegen tun",
    p: "Ein fertiger Antrag nach der DSGVO. Schick ihn selbst an die Datenschutz-Adresse der Firma (siehe unten). Wir schicken nie etwas und sehen nie, was du schickst.",
    toEmail: v => `Schick es an ${v.email}, die Datenschutz-Adresse aus ihrer Datenschutzerklärung.`,
    toForm: v => `Sie nehmen Anfragen über ein Formular an, nicht per E-Mail: ${v.a}Datenschutz-Formular öffnen ↗</a> und den Text dort einfügen.`,
    toNone: v => `Ihre Datenschutz-Adresse haben wir noch nicht gefunden: Sie steht in ${v.a}ihrer Datenschutzerklärung ↗</a>.`,
    company: "Firma", which: "Schreiben",
    a15: "Art. 15: Zeigt mir, was ihr über mich habt", a17: "Art. 17: Löscht meine Daten", a21: "Art. 21: Hört auf, meine Daten zu nutzen (auch für KI-Training)",
    textLabel: "Text des Schreibens", copy: "Text kopieren", mail: "In meinem E-Mail-Programm öffnen", copied: "Kopiert.",
  },
  letters: {
    subject: { 15: "Auskunftsersuchen nach Art. 15 DSGVO", 17: "Antrag auf Löschung nach Art. 17 DSGVO", 21: "Widerspruch nach Art. 21 DSGVO" },
    a15: v => `An: ${v.company}, Datenschutzbeauftragte/r bzw. Datenschutz-Team
Datum: ${v.date}

Auskunftsersuchen nach Art. 15 DSGVO

Sehr geehrte Damen und Herren,

ich nutze ${v.apps}. Nach Art. 15 DSGVO bitte ich Sie um Bestätigung, ob Sie mich betreffende personenbezogene Daten verarbeiten, und gegebenenfalls um folgende Auskünfte:

1. eine Kopie aller mich betreffenden personenbezogenen Daten (Art. 15 Abs. 3), einschließlich abgeleiteter oder erschlossener Daten;
2. die Verarbeitungszwecke und die Rechtsgrundlage jeder Verarbeitung;
3. die Empfänger, denen meine Daten offengelegt worden sind oder noch offengelegt werden, namentlich (EuGH, C-154/21);
4. die geplante Speicherdauer für jede Kategorie von Daten;
5. die Herkunft der Daten, die ich Ihnen nicht selbst gegeben habe;
6. ob meine Daten für Profiling, automatisierte Entscheidungen oder zum Trainieren oder Verbessern von KI-Modellen verwendet wurden, sowie aussagekräftige Informationen über die involvierte Logik;
7. etwaige Übermittlungen an Drittländer und die geeigneten Garantien.

Bitte antworten Sie unverzüglich, spätestens innerhalb eines Monats nach Eingang (Art. 12 Abs. 3 DSGVO).

Zu meiner Identifizierung: [E-Mail-Adresse oder Benutzername des Kontos]

Mit freundlichen Grüßen
[Vor- und Nachname]`,
    a17: v => `An: ${v.company}, Datenschutzbeauftragte/r bzw. Datenschutz-Team
Datum: ${v.date}

Antrag auf Löschung nach Art. 17 DSGVO

Sehr geehrte Damen und Herren,

ich nutze ${v.apps}. Nach Art. 17 DSGVO bitte ich Sie, alle mich betreffenden personenbezogenen Daten unverzüglich zu löschen. Soweit eine Verarbeitung auf meiner Einwilligung beruht, widerrufe ich diese Einwilligung (Art. 7 Abs. 3).

Bitte teilen Sie die Löschung außerdem allen Empfängern mit, denen Sie meine Daten offengelegt haben (Art. 19), und bestätigen Sie mir schriftlich, welche Daten Sie gelöscht haben und welche Sie gegebenenfalls aufbewahren müssen, unter Angabe der jeweiligen Rechtsgrundlage.

Bitte antworten Sie unverzüglich, spätestens innerhalb eines Monats nach Eingang (Art. 12 Abs. 3 DSGVO).

Zu meiner Identifizierung: [E-Mail-Adresse oder Benutzername des Kontos]

Mit freundlichen Grüßen
[Vor- und Nachname]`,
    a21: v => `An: ${v.company}, Datenschutzbeauftragte/r bzw. Datenschutz-Team
Datum: ${v.date}

Widerspruch nach Art. 21 DSGVO

Sehr geehrte Damen und Herren,

ich nutze ${v.apps}. Nach Art. 21 DSGVO widerspreche ich der Verarbeitung meiner personenbezogenen Daten, soweit sie auf berechtigten Interessen beruht (Art. 6 Abs. 1 lit. f DSGVO), insbesondere:

- dem Profiling und der personalisierten Werbung einschließlich Direktwerbung;
- der Nutzung meiner Inhalte oder Daten zum Trainieren, Anpassen oder Verbessern von KI-Modellen;
- der Weitergabe meiner Daten an Dritte für deren eigene Zwecke.

Bitte stellen Sie diese Verarbeitung ein und bestätigen Sie mir dies schriftlich. Sollten Sie sich auf zwingende schutzwürdige Gründe im Sinne von Art. 21 Abs. 1 DSGVO berufen, weisen Sie diese bitte nach. Für Direktwerbung gilt der Widerspruch ohne Abwägung (Art. 21 Abs. 3 DSGVO).

Bitte antworten Sie unverzüglich, spätestens innerhalb eines Monats nach Eingang (Art. 12 Abs. 3 DSGVO).

Zu meiner Identifizierung: [E-Mail-Adresse oder Benutzername des Kontos]

Mit freundlichen Grüßen
[Vor- und Nachname]`,
  },
  phone: {
    lede: "Finde heraus, was du auf deinem ganzen Handy alles abgenickt hast. Nutze einen oder mehrere der Wege unten: Alle füllen dieselbe Liste.",
    promise: "Alles hier unten wird in diesem Tab gelesen. Nichts wird jemals hochgeladen.",
    tab: { tick: "Aus einer Liste anhaken", shots: "Screenshots oder Video", apr: "App-Datenschutzbericht (iPhone)", takeout: "Google Takeout (Android)", reopen: "Gespeicherten Bericht öffnen" },
    tick: { p: "Die häufigsten Apps zuerst. Tippe, um zu suchen.", ph: "Apps oder Firmen suchen", none: "Kein Treffer in unserem Katalog." },
    shots: {
      p: "Mach Screenshots (oder eine Bildschirmaufnahme beim Scrollen) von dem Bildschirm, der alle Apps auflistet. Der Text wird von einer Software gelesen, die in diesem Tab läuft; die Bilder verlassen nie dein Gerät.",
      ios: "iPhone: Einstellungen → Allgemein → iPhone-Speicher. Scroll durch die ganze Liste.",
      android: "Android: Einstellungen → Apps (Alle Apps anzeigen).",
      tip: "Du kannst Mitteilungen wegschneiden, wenn du willst. Hintergrundbilder und Nachrichten werden so oder so nirgendwohin geschickt.",
      pick: "Screenshots oder Bildschirmaufnahme auswählen",
      local: "Beim ersten Mal wird die Texterkennung (etwa 7 MB) von dieser Website geladen, nicht von jemand anderem.",
    },
    apr: {
      p: "Der App-Datenschutzbericht ist die ergiebigste Quelle: Er zeigt, was deine Apps in den letzten 7 Tagen wirklich getan haben (Standort, Kamera, Mikrofon, Kontakte) und welche Server sie kontaktiert haben.",
      s1: "Schalte ihn zuerst ein: Einstellungen → Datenschutz & Sicherheit → App-Datenschutzbericht. Er braucht etwa eine Woche Nutzung.",
      s2: "Scroll dann ganz nach unten, tippe auf die Schaltfläche zum Sichern des Berichts und speichere die Datei.",
      s3: "Öffne diese .ndjson-Datei hier.",
      pick: "Meinen App-Datenschutzbericht öffnen (.ndjson)",
    },
    takeout: {
      p: "Google kann dir die Liste der Apps schicken, die du aus dem Play Store installiert hast.",
      s1: "Geh auf takeout.google.com, wähle alles ab, hake „Google Play Store“ an und fordere den Export an. Das kann Stunden oder Tage dauern.",
      s2: "Öffne die .zip-Datei hier so, wie sie ist (oder die Datei Installs.json / Library.json darin).",
      pick: "Meine Takeout-Datei (.zip oder .json) öffnen",
    },
    reopen: { p: "Hast du früher einen Bericht heruntergeladen? Öffne die Datei hier, um deine Liste neu zu laden. Sie wird wie alles andere in diesem Tab gelesen.", pick: "Heruntergeladenen Bericht öffnen (.html)" },
    list: {
      title: "Deine Liste", empty: "Noch nichts. Füge Apps über einen der Reiter hinzu.",
      count: v => `${v.n} ${plural(v.n, "App", "Apps")}, die wir kennen.`,
      unknown: v => `${v.n} noch nicht in unserem Katalog.`,
      remove: v => `${v.name} entfernen`,
      build: v => `Meinen Bericht ansehen (${v.n})`, clear: "Liste leeren",
    },
  },
  ocr: {
    loading: "Texterkennung wird geladen (sie bleibt auf deinem Gerät) …", video: "Einzelbilder aus dem Video werden geholt …",
    reading: v => `Bild ${v.i} von ${v.n} wird gelesen …`,
    found: v => `Wir haben ${v.n} ${plural(v.n, "App", "Apps")} gefunden. Stimmt das?`,
    untick: "Entferne die Haken bei allem, was wir falsch erkannt haben, und füge den Rest zu deiner Liste hinzu.",
    readAs: "erkannt als", add: "Angehakte Apps hinzufügen", added: v => `${v.n} zu deiner Liste hinzugefügt.`,
    missing: "Fehlt eine? Wir erkennen nur Apps aus unserem Katalog. Füge andere über den Reiter „Aus einer Liste anhaken“ hinzu.",
    nothing: "Wir haben keine App-Namen erkannt. Versuch es mit schärferen Screenshots der Speicherliste oder hake die Apps in der Liste an.",
    fail: "Die Texterkennung konnte in diesem Browser nicht starten. Hake deine Apps stattdessen in der Liste an.",
  },
  apr: { ok: v => `Gelesen: ${v.n} Apps im Bericht, ${v.k} davon in unserem Katalog. ${v.added} zu deiner Liste hinzugefügt.`, fail: "Das sieht nicht nach einem App-Datenschutzbericht (.ndjson) aus. Es wurde nichts verschickt; versuch es noch einmal mit der Datei." },
  takeout: { ok: v => `Gelesen: ${v.n} Apps, ${v.k} davon in unserem Katalog. ${v.added} zu deiner Liste hinzugefügt.`, fail: "Wir haben die Play-Store-App-Liste in dieser Datei nicht gefunden. Such im Ordner „Google Play Store“ nach Installs.json oder Library.json." },
  reopen: { ok: v => `${v.n} Apps aus deiner Datei neu geladen (${v.added} neu).`, fail: "Diese Datei ist kein Bericht, der von dieser Website heruntergeladen wurde." },
  wk: {
    title: "Wer was über dich weiß",
    p: "Was die Datenschutzerklärungen deiner Apps abdecken, sortiert nach Lebensbereich. Das ist, was die Texte erlauben, kein Beweis dafür, was jede App tut.",
    tap: "Tippe auf eine App, um ihren Beleg zu sehen.",
    t: { sex: "Dein Sexualleben", health: "Dein Körper und deine Gesundheit", where: "Wo du bist", face: "Dein Gesicht und deine Stimme", beliefs: "Deine Herkunft und Überzeugungen", words: "Was du schreibst und sagst", kids: "Deine Kinder" },
    l: { sex: "Sexualleben oder sexuelle Orientierung.", health: "Gesundheit, Zyklus, Fitness oder medizinische Daten.", where: "Dein genauer Standort, nicht nur deine Stadt.", face: "Gesichts- oder Stimmscans, die dich erkennen können.", beliefs: "Herkunft, politische Meinung oder Religion.", words: "Chats, Posts, Sprache, was du suchst oder fragst.", kids: "Daten über Kinder." },
    n: {
      ads: v => `${v.apps}: Die Datenschutzerklärung erlaubt, solche sensiblen Daten für Werbung zu nutzen.`,
      ai: v => `${v.apps}: Die Datenschutzerklärung erlaubt, KI mit solchen sensiblen Daten zu trainieren, ohne gesonderte Einwilligung.`,
      others: v => `${v.apps}: Die Datenschutzerklärung erlaubt, solche sensiblen Daten an andere Firmen für deren eigene Zwecke weiterzugeben.`,
      sold: v => `${v.apps}: Die Datenschutzerklärung erlaubt, deinen genauen Standort zu verkaufen oder weiterzugeben.`,
      aiNoway: v => `${v.apps}: ${plural(v.n, "darf", "dürfen")} ihre KI damit trainieren, ohne dass du Nein sagen kannst.`,
      aiHard: v => `${v.apps}: ${plural(v.n, "darf", "dürfen")} ihre KI damit trainieren; Nein sagen geht nur per E-Mail oder Formular.`,
      aiToggle: v => `${v.apps}: ${plural(v.n, "darf", "dürfen")} ihre KI damit trainieren; du kannst es in den Einstellungen abschalten.`,
      silentRl7: v => `${v.apps}: Die Datenschutzerklärung sagt nichts darüber, was mit den intimen Dingen passiert, die du schreibst oder sagst.`,
      aiAsk: v => `${v.apps}: ${plural(v.n, "fragt", "fragen")} dich, bevor KI damit trainiert wird.`,
      kids: v => `${v.apps}: Die Datenschutzerklärung erlaubt, Daten von Kindern für Werbeprofile zu nutzen.`,
    },
  },
  miss: {
    title: v => `${v.n} ${plural(v.n, "App, die wir noch nicht gelesen haben", "Apps, die wir noch nicht gelesen haben")}`,
    pending: v => `${v.apps}: in unserer Lese-Warteschlange. Wir bewerten jede Nacht ein paar.`,
    unknown: v => `${v.apps}: noch nicht in unserem Katalog.`,
    ask: "Bitte uns, sie aufzunehmen", mailSubject: "Bitte diese Apps aufnehmen",
    scan: "Datenschutzerklärung für einen Schnellcheck einfügen",
    scanP: "Kopiere die Datenschutzerklärung der App von ihrer Website und füge sie hier ein. Wir suchen direkt in diesem Tab nach bedenklichen Formulierungen; nichts wird gesendet. Das ist ein Schnellcheck, keine Note.",
    scanLabel: "Text der Datenschutzerklärung", scanPh: "Text der Datenschutzerklärung hier einfügen …",
    scanShort: "Füge die ganze Datenschutzerklärung ein: Das ist zu kurz für einen Check.",
    scanNot: "Schnellcheck, keine Note: lesenswerte Sätze, per Stichwort gefunden.",
    scanNone: "Der Schnellcheck hat keine bedenklichen Formulierungen gefunden. Das heißt nicht, dass sie unbedenklich ist: Vielleicht nutzt sie andere Worte.",
    k: { ai: "KI und maschinelles Lernen", sell: "Verkauf oder Weitergabe an Werbetreibende und Dritte", long: "Gespeichert, „solange erforderlich“", sens: "Sensible Daten", basis: "„Berechtigtes Interesse“ (du musst widersprechen, statt zuzustimmen)" },
  },
  rep: {
    say: {
      A: v => `Bei ${v.n} ${plural(v.n, "App", "Apps")} ist dein Erstgeborenes sicher.`,
      B: v => `${v.n} ${plural(v.n, "App darf", "Apps dürfen")} nur babysitten.`,
      C: v => `${v.n} ${plural(v.n, "App will", "Apps wollen")} Pate werden.`,
      D: v => `${v.n} ${plural(v.n, "App hat", "Apps haben")} dein Erstgeborenes; du hast es nur am Wochenende.`,
      E: v => `${v.n} ${plural(v.n, "App hat", "Apps haben")} dein Erstgeborenes verkauft.`,
      pending: v => `${v.n} ${plural(v.n, "App ist", "Apps sind")} noch nicht bewertet.`,
      unknown: v => `${v.n} ${plural(v.n, "App ist", "Apps sind")} noch nicht in unserem Katalog.`,
      none: "Bei keiner davon ist dein Erstgeborenes sicher.",
    },
    emptyT: "Noch keine Apps", empty: "Deine Liste ist leer. Füge zuerst Apps hinzu: Das dauert eine Minute, und nichts verlässt diesen Tab.",
    edit: "Meine Liste ändern", dl: "Herunterladen (HTML)", pdf: "Als PDF sichern",
    kicker: v => `Sorgerechtsbericht · ${v.d} · auf deinem Gerät erstellt`,
    title: v => `Deine ${v.n} ${plural(v.n, "App", "Apps")}`,
    counts: v => `${v.a} A · ${v.b} B · ${v.c} C · ${v.d} D · ${v.e} E.`,
    notInCat: "noch nicht in unserem Katalog", pending: v => `${v.n} noch nicht bewertet.`, unknown: v => `${v.n} nicht in unserem Katalog.`,
    table: "Wer mit am Tisch sitzt",
    tableP: "Die Firmen, die von den meisten deiner Apps Daten bekommen: die Firma, die die App betreibt, Firmen, die die Datenschutzerklärung als Empfänger nennt, und (mit einem App-Datenschutzbericht) Firmen, deren Server deine Apps kontaktiert haben.",
    nApps: v => `${v.n} ${plural(v.n, "App", "Apps")}`,
    how: { runs: "betreibt sie", named: "in der Datenschutzerklärung genannt", contacted: "kontaktiert (App-Datenschutzbericht)" },
    ai: "KI-Training",
    aiLine: v => `${v.may} deiner Apps ${plural(v.may, "behält", "behalten")} sich vor, mit dem, was du ihnen gibst, KI zu trainieren – bei allen standardmäßig an. ${v.toggle} ${plural(v.toggle, "lässt", "lassen")} dich das in der App ausschalten.`,
    aiMore: v => `${v.silent} ${plural(v.silent, "sagt", "sagen")} nichts dazu. ${v.no} ${plural(v.no, "trainiert", "trainieren")} nicht ohne dein Ja.`,
    sens: "Sensible Apps (Art. 9 DSGVO)",
    sensP: "Diese Apps verarbeiten Gesundheitsdaten, Daten zum Sexualleben oder zur sexuellen Orientierung, biometrische oder ähnliche Daten: was die DSGVO besondere Kategorien personenbezogener Daten nennt. Ihre Noten werden strenger gelesen.",
    sensNone: "Keine deiner bewerteten Apps dreht sich um sensible Daten.",
    recent: "Neue Änderungen",
    recentP: v => `${v.n} deiner Apps haben ihre Datenschutzerklärung in den letzten 90 Tagen geändert.`,
    recentNone: "Keine deiner bewerteten Apps hat ihre Datenschutzerklärung in den letzten 90 Tagen geändert.",
    read: "So lange bräuchtest du, um alles zu lesen, dem du zugestimmt hast",
    hours: v => `${v.n} Stunden`,
    readP: v => `${v.words} Wörter in ${v.n} Datenschutzerklärungen, bei ${v.wpm} Wörtern pro Minute.`,
    readMissing: "Noch nicht bewertete Datenschutzerklärungen sind nicht mitgezählt, die echte Zahl ist also höher.",
    all: "Alle deine Apps", unknownList: "Noch nicht in unserem Katalog:",
    foot: v => `In deinem Browser erstellt aus dem Katalog vom ${v.d}, Bewertungsraster ${v.v}. Nichts aus diesem Bericht wurde an uns geschickt.`,
    fileTitle: "mein Sorgerechtsbericht", fileName: v => `erstgeborenes-bericht-${v.d}.html`,
    fileNote: "Dein gespeicherter Bericht. Um ihn zu aktualisieren, öffne diese Datei auf der Seite „Mein Handy prüfen“: Deine Liste wird neu geladen. Die Datei enthält deine App-Liste, bewahre sie also an einem privaten Ort auf.",
  },
  keep: {
    box: "Diesen Bericht auf diesem Gerät behalten",
    warn: v => `Nur in diesem Browser auf diesem Gerät gespeichert, nie an uns geschickt. Alle, die dieses Gerät benutzen, könnten ihn sehen. Er löscht sich nach ${v.days} Tagen von selbst.`,
    hide: "Sensible Apps (Gesundheit, Sex, Dating) nicht mitspeichern",
    until: v => `Gespeichert bis ${v.d}.`, delete: "Jetzt löschen",
    bar: v => `Ein Bericht mit ${v.n} Apps ist bis ${v.d} in diesem Browser gespeichert.`, open: "Öffnen",
  },
  svd: {
    title: "Was sie sagen, was sie tun",
    p: "Was dein App-Datenschutzbericht zeigt, im Vergleich zu dem, was die Datenschutzerklärung sagt.",
    period: v => `Zeitraum des Berichts: ${v.from} – ${v.to}.`,
    did: "Dein Handy hat gesehen", said: "Die Datenschutzerklärung",
    used: v => `${v.what}: ${v.n}-mal genutzt`,
    night: v => `(${v.n}-mal nachts, 0–6 Uhr)`,
    contacted: v => `Hat Server dieser Firmen kontaktiert: ${v.list}`,
    notScored: "Noch nicht bewertet.", notInCat: "Noch nicht in unserem Katalog.",
    mentions: v => `erwähnt: ${v.what}`,
    noMention: v => `erwähnt nie: ${v.what}`,
    named: v => `nennt ${v.co} als Empfänger`,
    mentioned: v => `erwähnt ${v.co}, aber nicht eindeutig als Empfänger`,
    notNamed: v => `nennt ${v.co} nie`,
    caveat: "Dass eine App den Server einer Firma kontaktiert, beweist nicht, was geschickt wurde. Sieh eine Abweichung als Frage, die sich zu stellen lohnt (dafür ist ein Auskunftsersuchen nach Art. 15 da), nicht als Beweis.",
  },
  sensor: { location: "Standort", camera: "Kamera", microphone: "Mikrofon", contacts: "Kontakte", photos: "Fotos", mediaLibrary: "Mediathek", calendars: "Kalender", reminders: "Erinnerungen", screenRecording: "Bildschirmaufnahme", other: "Sonstiges" },
  method: { gradesT: "Die Noten", points: "Punkte (von 45)", label: "Name", critT: "Was wir prüfen", rlT: "Rote Linien (sie können eine Note nur senken)" },
  pages: {
    keep: `<h1>Was wir speichern: nichts</h1>
<p class="lede">Das ist kein Versprechen. So ist die Website gebaut, und du kannst es nachprüfen.</p>
<h2>Bei uns</h2>
<ul><li>Nur Öffentliches: die Datenschutzerklärungen, die wir lesen, ihre Versionen und Datumsangaben und die Bewertungen mit ihren Zitaten.</li>
<li>Keine Konten, kein Login, keine Cookies, keine Reichweitenmessung, keine Werbung, kein Fehler-Tracking, keine Schriften oder Skripte von anderen.</li>
<li>Alle Besucher laden dieselbe Katalogdatei herunter. Schon das Laden verrät also nichts darüber, welche Apps du nutzt.</li></ul>
<h2>Auf deinem Gerät</h2>
<ul><li>Deine Liste gibt es nur in diesem Browser-Tab. Schließ den Tab, und sie ist weg.</li>
<li>Nur wenn du „Diesen Bericht auf diesem Gerät behalten“ anhakst, wird sie gespeichert: nur in diesem Browser, höchstens 30 Tage, mit einem Löschen-Knopf auf jeder Seite. Alle, die dieses Gerät benutzen, könnten sie sehen.</li>
<li>Heruntergeladene Berichte entstehen in deinem Browser und werden gespeichert, wo du willst. Sie gehören dir.</li></ul>
<h2>Was wir nie bekommen</h2>
<ul><li>Deine App-Liste, deine Screenshots, deinen App-Datenschutzbericht, deine Takeout-Datei oder deinen Namen.</li>
<li>Screenshots liest eine Texterkennung, die in dieser Seite läuft. Exporte werden ebenfalls in dieser Seite gelesen.</li></ul>
<h2>Prüf es selbst</h2>
<p>Öffne die Entwicklertools deines Browsers, geh auf den Reiter „Netzwerk“ und öffne unter „Mein Handy prüfen“ einen Screenshot oder Export. Du wirst keinen Upload sehen: Die einzigen Anfragen gehen an die eigenen Dateien dieser Website. Die Seite hat außerdem eine Sicherheitsregel (<code>connect-src 'self'</code>), die verhindert, dass sie Daten an eine andere Adresse schickt – selbst versehentlich.</p>
<p>Wenn die Website online geht, sieht der Hoster, was jeder Webhoster sieht (deine IP-Adresse, wenn du öffentliche Dateien abrufst). Wir wählen die Einstellungen, bei denen er so wenig wie möglich speichert, und schreiben es hier hin.</p>
<h2>Der Beleg dieser Website</h2>
<div class="receiptbox"><dl class="lines">
<div class="line tone-ok"><dt>Du gibst</dt><dd>Nichts. Deine Liste bleibt in deinem Tab.</dd></div>
<div class="line tone-ok"><dt>An wen</dt><dd>Niemanden.</dd></div>
<div class="line tone-ok"><dt>Wie lange</dt><dd>Bis du den Tab schließt, oder 30 Tage, wenn du sie auf deinem Gerät behalten willst.</dd></div>
<div class="line tone-ok"><dt>KI-Training</dt><dd>Nein. Keine KI sieht jemals etwas von dir. KI liest nur die öffentlichen Datenschutzerklärungen.</dd></div>
<div class="line tone-ok"><dt>Kannst du Nein sagen?</dt><dd>Ja. Alles ist freiwillig, und die Suche funktioniert, ohne dass du uns etwas gibst.</dd></div>
</dl><p class="small">Selbst eingeschätzt nach unserem eigenen Bewertungsraster, nicht im selben Verfahren bewertet wie der Katalog.</p></div>`,
    method: v => `<h1>Methode</h1>
<p class="lede">Wie aus einer Datenschutzerklärung eine Note wird, was eine Note bedeutet und was nicht.</p>
<p><b>Bewertungsraster ${v.v}</b> · Katalog vom ${v.built} · bisher ${v.n} von ${v.total} bekannten Datenschutzerklärungen bewertet.</p>
<h2>Woher das Bewertungsraster kommt</h2>
<p>Die Methode stammt aus Solenne Lazares Abschlussarbeit an der HEC Paris (2020). Darin bewertete sie zehn Datenschutzerklärungen von Sex-Tech-Firmen nach Genauigkeit, Datenminimierung und Wahlfreiheit sowie nach den Informationen, die die DSGVO vorschreibt. Die Version 2026 behält dieses Raster und ergänzt KI-Training, den Umgang mit Änderungen und eine strengere Lesart bei sensiblen Daten. Das vollständige Raster mit jedem Kriterium, seiner Grundlage in der DSGVO und seiner Punkteskala ist öffentlich.</p>
<h2>Wie eine Bewertung entsteht</h2>
<ol><li>Wir holen die Datenschutzerklärung, die die App oder Website Nutzern in der EU zeigt, speichern den Text und geben ihm einen Fingerabdruck (einen Hash). Gleicher Fingerabdruck, gleiche Bewertung.</li>
<li>Ein KI-Modell (Claude) liest den gespeicherten Text Kriterium für Kriterium und muss den genauen Satz hinter jeder Bewertung kopieren. Schweigen zählt gegen die Firma.</li>
<li>Code, nicht die KI, prüft jedes Zitat Wort für Wort gegen den gespeicherten Text. Ein Zitat, das nicht passt, wird als ungeprüft markiert und nie als Tatsache gezeigt.</li>
<li>Code zählt die Punkte zusammen, wendet die strengere Lesart für sensible Daten an und dann die roten Linien.</li>
<li>Zweimal im Monat prüfen wir jede Datenschutzerklärung auf Änderungen. Ein geänderter Text wird neu bewertet.</li></ol>
<h2>Was eine Note bedeutet</h2>
<p>Eine Note sagt, wie klar und fair dich die <b>schriftliche Datenschutzerklärung</b> behandelt: welche Daten sie laut eigener Angabe sammelt, an wen sie gehen und ob du Nein sagen kannst. Es gibt bis zu 45 inhaltliche Punkte. Eine rote Linie, zum Beispiel sensible Daten für Werbung, kann eine Note nur senken, nie heben.</p>
<h2>Was eine Note nicht bedeutet</h2>
<ul><li>Sie ist kein Test dessen, was die App wirklich tut. (Der Abgleich mit dem App-Datenschutzbericht unter „Mein Handy prüfen“ ist ein erster Schritt dorthin.)</li>
<li>Sie ist keine rechtliche Bewertung. Wir schreiben „die Datenschutzerklärung sagt X nicht“, nie „rechtswidrig“.</li>
<li>Eine gut lesbare Datenschutzerklärung bekommt keine bessere Note. Die Lesbarkeit wird getrennt gezeigt und ändert die Note nie.</li></ul>`,
    method2: `<h2>Einwände und Korrekturen</h2>
<p>Wenn du für eine Firma sprichst und meinst, dass eine Bewertung deine Datenschutzerklärung falsch liest, sag uns, welcher Punkt und warum. Wir prüfen ihn am Zitat, korrigieren echte Fehler und führen ein öffentliches Protokoll aller Korrekturen. Eine geänderte Datenschutzerklärung wird bei unserer nächsten Prüfung neu bewertet.</p>
<p class="small">Kontaktadresse für Einwände und Korrekturen: folgt vor dem Start.</p>
<h2>Versionen und Datumsangaben</h2>
<p>Jeder Beleg zeigt, wann die Firma ihre Datenschutzerklärung zuletzt geändert hat, wann wir sie zuletzt geprüft haben, die Version des Bewertungsrasters und den Fingerabdruck des Textes. So weißt du immer, wie aktuell die Angaben sind.</p>`,
  },
};

window.I18N = { en, fr, de };
})();
