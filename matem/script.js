"use strict";
const $ = (s) => document.querySelector(s),
  app = $("#app");
const icon = (name) => '<i data-lucide="' + name + '" aria-hidden="true"></i>';
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (action, label, cls = "", title = "") =>
  '<button class="' +
  cls +
  '" data-do="' +
  action +
  '" ' +
  (title ? 'title="' + title + '" aria-label="' + title + '"' : "") +
  ">" +
  label +
  "</button>";
const link = (href, label, cls = "") =>
  '<a class="' + cls + '" href="#' + href + '">' + label + "</a>";
const math = (s) =>
  s.replace(
    /\$([^$]+)\$/g,
    (_, expr) =>
      '<span class="math">' +
      katex.renderToString(expr, { throwOnError: true }) +
      "</span>",
  );
const formula = (s) => math("$" + s + "$");
const shuffle = (xs) => {
  const result = [...xs];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
const day = 86400000,
  key = "amaldar.v1";
let state = { p: {}, saved: [], errors: {}, dark: false };
function warn() {
  $("#notice").textContent =
    "Браузер деректі сақтай алмады. Бетті жапсаңыз, соңғы өзгерістер жоғалуы мүмкін.";
}
try {
  Object.assign(state, JSON.parse(localStorage.getItem(key)));
} catch {
  warn();
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    warn();
  }
}
const statusNames = [
  "Қаралған жоқ",
  "Үйреніп жатырмын",
  "Қайталау керек",
  "Жақсы меңгерілді",
  "Толық меңгерілді",
];
const get = (id) => state.p[id] ?? {};
const progress = (id) =>
  (state.p[id] ??= { wins: 0, stage: 0, mistakes: 0, due: Date.now() });
const examTime = () =>
  state.date ? new Date(state.date + "T09:00").getTime() : Infinity;
function due(id) {
  const p = get(id);
  return (
    !!p.due &&
    (p.due <= Date.now() ||
      (examTime() - day <= Date.now() && p.last < examTime() - day))
  );
}
function status(id) {
  const p = get(id);
  if (!p.due) return 0;
  if (p.retry || (due(id) && p.stage)) return 2;
  if (id > 30 && p.wins < 3) return 1;
  if (id > 30 || p.stage >= 3) return 4;
  return p.stage ? 3 : 1;
}
function record(id, ok, kind) {
  const p = progress(id);
  if (!ok) {
    p.retry = true;
    p.stage = 0;
    p.mistakes++;
    p.due = Date.now();
    return;
  }
  if (kind === "calc") p.wins = Math.min(3, p.wins + 1);
  if (kind === "formula") p.formula = true;
  if (Object.values(state.errors).some((q) => q.id === id)) return;
  p.retry = false;
  p.last = Date.now();
  if (p.due <= p.last) {
    p.stage = Math.min(4, p.stage + 1);
    p.due = p.last + [1, 1, 3, 7, 7][p.stage] * day;
  }
}
const priority = (q) =>
  get(q.id).mistakes * 2 + (get(q.id).retry ? 100 : 0) || 0;
const weak = () =>
  lessons
    .filter((q) => due(q.id) || get(q.id).retry)
    .sort((a, b) => priority(b) - priority(a));
const learned = () => lessons.filter((q) => status(q.id) === 4);
const nav = [
  ["home", "Басты бет", "layout-dashboard"],
  ["lessons", "Сабақтар", "book-open"],
  ["plan", "Оқу жоспары", "calendar-days"],
  ["saved", "Сақталғандар", "bookmark"],
  ["cards", "Карточкалар", "layers"],
  ["tests", "Тесттер", "list-checks"],
  ["exam", "Емтихан", "graduation-cap"],
  ["review", "Қайталау", "refresh-cw"],
];
let route,
  id,
  filter = 0,
  statusFilter = -1,
  query = "",
  level = 0,
  step = 0,
  least = false,
  cardIndex = 0,
  deck = [],
  flipped = false,
  quiz,
  report,
  timer;
const current = () => lessons[id - 1];
function chrome() {
  document.body.classList.toggle("dark", state.dark);
  const active =
    route === "lesson"
      ? "lessons"
      : route === "quiz"
        ? quiz?.mode === 7
          ? "exam"
          : "tests"
        : route;
  $("#rail").innerHTML =
    link(
      "home",
      '<span class="logo">' + icon("book-open") + "</span>АМАЛДАР <b>PRO</b>",
      "brand",
    ) +
    "<nav>" +
    nav
      .map(
        ([slug, label, i], n) =>
          (n === 4 ? "<small>ЖАТТЫҒУ</small>" : "") +
          link(
            slug,
            icon(i) +
              label +
              (slug === "lessons"
                ? "<em>45</em>"
                : slug === "review" && weak().length
                  ? "<em>" + weak().length + "</em>"
                  : ""),
            active === slug ? "selected" : "",
          ),
      )
      .join("") +
    "</nav><footer>" +
    btn("settings", icon("settings-2") + "Баптаулар") +
    link("sources", icon("library-big") + "Дереккөздер") +
    "</footer>";
  $("#bar").innerHTML =
    btn("menu", icon("menu"), "mobile", "Мәзір") +
    "<strong>" +
    (nav.find((n) => n[0] === active)?.[1] ||
      { sources: "Дереккөздер", report: "Нәтиже" }[route] ||
      "АМАЛДАР PRO") +
    '</strong><label class="search">' +
    icon("search") +
    '<input type="search" id="search" aria-label="Сабақ іздеу" placeholder="Сабақты іздеу..." value="' +
    esc(query) +
    '"><kbd>⌘ K</kbd></label>' +
    btn("theme", icon(state.dark ? "sun" : "moon"), "round", "Түсті ауыстыру") +
    btn(
      "settings",
      icon("calendar-days") + (state.date ? esc(state.date) : "Емтихан күні"),
      "date",
      "Емтихан күнін орнату",
    );
}
const pickIcons = [
  "compass",
  "target",
  "chart-no-axes-combined",
  "shapes",
  "function-square",
  "chart-spline",
  "table-2",
  "arrow-left-right",
  "truck",
  "grid-2x2",
  "blocks",
  "table",
  "chart-line",
  "triangle",
  "network",
  "truck",
  "arrow-left-right",
  "truck",
  "chart-no-axes-combined",
  "sigma",
  "chart-spline",
  "grid-2x2",
  "variable",
  "shapes",
  "chart-line",
  "dices",
  "network",
  "trophy",
  "shield-check",
  "dices",
];
function tile(q) {
  const saved = state.saved.includes(q.id);
  return (
    '<div class="row">' +
    link(
      "lesson/" + q.id,
      '<span class="tile c' +
        ((q.id - 1) % 5) +
        '">' +
        icon(pickIcons[(q.base || q.id) - 1]) +
        "</span><span><b>" +
        q.title +
        "</b><small>" +
        q.id +
        "-сұрақ <i>·</i> " +
        (q.steps ? "Практика" : "Теория") +
        (status(q.id) ? " <i>·</i> " + statusNames[status(q.id)] : "") +
        "</small></span>",
    ) +
    btn(
      "star:" + q.id,
      icon("bookmark"),
      "round bookmark " + (saved ? "on" : ""),
      saved ? "Сақталғандардан алу" : "Сақтау",
    ) +
    link(
      "lesson/" + q.id,
      icon("chevron-right") + '<span class="sr">Ашу</span>',
      "round",
    ) +
    "</div>"
  );
}
const empty = (text) => '<p class="empty">' + text + "</p>";
function list() {
  const all = lessons.filter(
    (q) =>
      (route !== "saved" || state.saved.includes(q.id)) &&
      (!filter || (filter === 1 ? q.id <= 30 : q.id > 30)) &&
      (statusFilter < 0 || status(q.id) === statusFilter) &&
      [
        q.title,
        q.question,
        q.term,
        String(q.id),
        q.detail,
        q.book,
        ...(q.guide ? [q.guide.plain, ...q.guide.answer] : []),
      ].some((s) => s.toLowerCase().includes(query.trim().toLowerCase())),
  );
  $("#rows").innerHTML =
    all.map(tile).join("") ||
    empty(
      route === "saved" && !state.saved.length
        ? "Бетбелгі арқылы сабақты осында сақтаңыз."
        : "Сабақ табылмады. Іздеуді немесе сүзгіні өзгертіңіз.",
    );
  lucide.createIcons();
}
function overview() {
  const total = learned().length,
    pct = Math.round((total * 100) / 45),
    seen = lessons.filter((q) => get(q.id).due).length;
  return (
    '<div class="side"><section><h3>Менің прогресім</h3><div class="ring" style="--pct:' +
    pct +
    '%"><div><strong>' +
    pct +
    "%</strong><small>меңгерілді</small></div></div>" +
    [
      [
        "#316df6",
        "Теория",
        learned().filter((q) => q.id <= 30).length + " / 30",
      ],
      [
        "#8a65ef",
        "Практика",
        learned().filter((q) => q.id > 30).length + " / 15",
      ],
      ["#f5a337", "Қайталау керек", weak().length],
    ]
      .map(
        ([c, t, n]) =>
          '<div class="legend"><i style="background:' +
          c +
          '"></i>' +
          t +
          "<b>" +
          n +
          "</b></div>",
      )
      .join("") +
    '<div class="seen">Қаралған сабақтар <b>' +
    seen +
    " / 45</b></div></section><section><h3>Жылдам бастау</h3>" +
    [
      ["cards", "Карточкалар", "layers"],
      ["tests", "Тест тапсыру", "list-checks"],
      ["exam", "Сынақ емтиханы", "graduation-cap"],
    ]
      .map(([slug, label, i], n) =>
        link(
          slug,
          '<span class="tile c' +
            (n + 1) +
            '">' +
            icon(i) +
            "</span>" +
            label +
            icon("chevron-right"),
          "quick",
        ),
      )
      .join("") +
    "</section></div>"
  );
}
function catalog() {
  const home = route === "home",
    next = weak()[0]?.id || state.last || 1;
  app.innerHTML =
    (home
      ? '<div class="hero"><span class="goal">' +
        icon("target") +
        "Мақсат — 100/100</span><h1>Операцияларды зерттеу</h1><p>45 сұрақ <i>•</i> 30 теория <i>•</i> 15 есеп</p>" +
        link(
          "lesson/" + next,
          (state.last ? "Оқуды жалғастыру" : "Оқуды бастау") +
            icon("arrow-right"),
          "primary",
        ) +
        "</div>"
      : "") +
    '<div class="columns"><div><div class="heading"><h2>' +
    (route === "saved" ? "Сақталған сабақтар" : "Сабақтар") +
    '</h2><select id="status" aria-label="Меңгерілу деңгейі" class="' +
    (statusFilter >= 0 ? "filtered" : "") +
    '">' +
    ["Барлық деңгей", ...statusNames]
      .map(
        (s, i) =>
          "<option " +
          (i - 1 === statusFilter ? "selected" : "") +
          ' value="' +
          (i - 1) +
          '">' +
          s +
          "</option>",
      )
      .join("") +
    '</select></div><div class="tabs">' +
    ["Барлығы", "Теория", "Практика"]
      .map((s, i) =>
        btn(
          "filter:" + i,
          s + (route === "saved" ? "" : " <em>" + [45, 30, 15][i] + "</em>"),
          i === filter ? "active" : "",
        ),
      )
      .join("") +
    '</div><section id="rows"></section></div>' +
    overview() +
    "</div>";
  if (home && query) $(".hero").hidden = true;
  list();
}
function original(q) {
  let body = math(q.question);
  if (freight[q.id - 36]) {
    const d = freight[q.id - 36];
    body += shipment(d.slice(0, -2), d.at(-2), d.at(-1));
  }
  return (
    '<div class="original"><small>№' +
    q.id +
    " · Емтихан сұрағы</small>" +
    body +
    "</div>"
  );
}
function sources(q) {
  if (q.guide)
    return (
      "<small>Ф. Р. Гусманова, " +
      q.book +
      "<br>Дәрістер жинағы · " +
      q.lecture +
      (q.guide.note ? "<br><b>Ескерту.</b> " + esc(q.guide.note) : "") +
      "</small>"
    );

  const ranges = [
    "1–2",
    "3–15",
    "16–36",
    "37–44",
    "45–49",
    "50–59",
    "60–62",
    "63–69",
    "70–71",
    "72–77",
    "78–85",
    "86–102",
    null,
    "103–108",
    "109–111",
  ];
  const pages = String(q.lecture)
    .split(" (")[0]
    .split(", ")
    .map((num) => ranges[Number(num) - 1])
    .join(", ");
  return (
    "<small>Дәріс " +
    q.lecture +
    " · PDF " +
    pages +
    "-б." +
    " &nbsp; · &nbsp; Ф. Р. Гусманова, " +
    q.book +
    "</small>"
  );
}
function explanation(q) {
  return (
    "<h3>" +
    q.term +
    "</h3><p>" +
    q.definition +
    "</p><p>" +
    q.detail +
    '</p><div class="band">' +
    formula(q.formula) +
    "<p>" +
    q.key +
    "</p></div>"
  );
}
function examReply(q) {
  return (
    '<div class="reply"><h3>Емтиханда қалай жауап беремін?</h3>' +
    q.guide.answer
      .map((paragraph) => "<p>" + math(paragraph) + "</p>")
      .join("") +
    "</div>"
  );
}
function exerciseNavigation(q) {
  const options = q.guide ? lessons.slice(0, 30) : lessons.slice(30);
  return (
    '<label class="problem-picker">' +
    (q.guide ? "Теория · 1–30" : "Практика · 31–45") +
    '<select id="problem" aria-label="Сабақты таңдау">' +
    options
      .map(
        (other) =>
          '<option value="' +
          other.id +
          '" ' +
          (q === other ? "selected" : "") +
          ">" +
          other.id +
          " · " +
          other.title +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
function lesson() {
  const q = current(),
    p = progress(id);
  state.last = id;
  save();
  const steps = least ? transport(id, true).steps : q.steps;
  let body =
    level === 0
      ? "<h3>Қарапайым тілмен</h3><p>" +
        (q.guide ? q.guide.plain + "</p><p><b>Мысал.</b> " : "") +
        q.example +
        "</p><p><b>" +
        q.term +
        "</b> — " +
        q.definition +
        "</p>"
      : level === 1
        ? explanation(q)
        : q.guide
          ? examReply(q)
          : "<h3>Шешімді қалай түсіндіремін?</h3><p>" +
            examMethods[id - 31] +
            "</p><p>" +
            q.detail +
            "</p>" +
            formula(q.formula) +
            "<p>" +
            q.key +
            "</p>";
  if (id === 13) body += math(nonlinearExample());
  if (steps)
    body =
      '<div class="actions">' +
      btn("jumpSteps", icon("list-ordered") + "Шешу жолына өту", "secondary") +
      btn("jumpPractice", "Өзім шығарамын", "text") +
      "</div>" +
      "<h3>Шарт және әдіс</h3><p>" +
      q.intro +
      "</p>" +
      (id === 38
        ? '<p class="band">117-беттегі 19-есеп ұқсас. Емтихан парағында екінші қор 300, үшінші жолдың үшінші тарифі 17. Осы сандарды пайдалан.</p>'
        : "") +
      link(
        "lesson/" + q.base,
        "Алдымен №" + q.base + " · " + theory[q.base - 1].title,
        "text",
      ) +
      body;
  body +=
    '<p class="band">' +
    icon("lightbulb") +
    " <b>Есте сақта.</b> " +
    q.memo +
    "</p>";
  if (steps) {
    body +=
      '<hr><div class="heading" id="solution"><h3>Кітап бойынша шешу</h3><small>' +
      step +
      " / " +
      steps.length +
      "</small></div>";
    if (freight[id - 36])
      body +=
        '<p>Бастапқы жоспар мен оны жақсарту әдісін таңда. Бірінші жол — §4.3.1 және §4.6, екінші жол — §4.3.2 және §4.5.</p><div class="tabs">' +
        btn(
          "method:0",
          "Солтүстік-батыс + потенциалдар",
          least ? "" : "active",
        ) +
        btn(
          "method:1",
          "Ең кіші элемент + үлестірімділік",
          least ? "active" : "",
        ) +
        "</div>";
    if (step)
      body +=
        '<div class="step-index" aria-label="Ашылған қадамдар">' +
        steps
          .slice(0, step)
          .map((_, i) =>
            btn(
              "gotoStep:" + i,
              i + 1,
              i + 1 === step ? "active" : "",
              "Қадам " + (i + 1),
            ),
          )
          .join("") +
        "</div>";
    body += steps
      .slice(0, step)
      .map(
        (s, i) =>
          '<div class="step"><b>' +
          (i + 1) +
          "-қадам" +
          (i === steps.length - 1 ? " · Тексеру" : "") +
          "</b>" +
          (s.includes("<details>")
            ? btn("expandRows", "Аралық есептеулерді түгел ашу", "text")
            : "") +
          '<div class="working">' +
          math(s) +
          "</div></div>",
      )
      .join("");
    body += '<div class="actions">';
    if (step < steps.length) {
      body += btn(
        "step",
        step ? "Келесі қадам" : "Бірінші қадамды ашу",
        "primary",
      );
      body += btn("showAll", "Барлық қадамды ашу", "secondary");
    }
    if (step) body += btn("hide", "Шешімді жасыру", "text");
    body += "</div>";
    body +=
      '<hr><h3 id="independent">Өз бетіңше шығару · ' +
      p.wins +
      ' / 3</h3><p>Үш дұрыс шешім қажет. Алдымен түпнұсқаны, кейін екі жаңа нұсқаны шығар. Жауапты енгізерде шешім жабылады.</p><div class="actions">' +
      ["Түпнұсқа", "Көмекпен", "Өз бетімше"]
        .map((s, k) =>
          btn("solve:" + k, s, k === p.wins ? "primary" : "secondary"),
        )
        .join("") +
      "</div>";
  }
  app.innerHTML =
    "<article>" +
    link("lessons", "← Сабақтар", "text") +
    '<div class="heading"><h2>' +
    id +
    ". " +
    q.title +
    "</h2>" +
    btn(
      "star:" + id,
      icon("bookmark"),
      "round bookmark " + (state.saved.includes(id) ? "on" : ""),
      "Сақтау",
    ) +
    "</div>" +
    exerciseNavigation(q) +
    sources(q) +
    original(q) +
    '<div class="tabs">' +
    [
      q.guide ? "Қарапайым" : "Бастапқы",
      "Толық теория",
      q.guide ? "Емтихан жауабы" : "Емтихан",
    ]
      .map((t, i) => btn("level:" + i, t, i === level ? "active" : ""))
      .join("") +
    "</div><section>" +
    body +
    '</section><div class="actions">' +
    (q.guide ? btn("oral", "Өз сөзіммен жауап беремін", "secondary") : "") +
    btn("mini", "Өзіңді тексер · 3 сұрақ", "primary") +
    (id < 45
      ? link(
          "lesson/" + (id + 1),
          "Келесі сабақ " + icon("arrow-right"),
          "secondary",
        )
      : "") +
    "</div></article>";
}
function cards() {
  const q = deck[cardIndex];
  app.innerHTML =
    '<article><div class="heading"><h2>Карточкалар</h2><b>' +
    (cardIndex + 1) +
    " / " +
    deck.length +
    '</b></div><section class="card">' +
    sources(q) +
    (flipped
      ? (q.guide ? examReply(q) : explanation(q)) +
        (q.intro
          ? "<p>" +
            q.intro +
            "</p><p>" +
            examMethods[q.id - 31] +
            "</p><details><summary>Кітап әдісімен шешу</summary>" +
            q.steps
              .map((step) => '<div class="step">' + math(step) + "</div>")
              .join("") +
            "</details>"
          : "")
      : original(q)) +
    '</section><div class="actions">' +
    (flipped
      ? btn("rate:0", "Қайталау керек", "secondary") +
        btn("rate:1", "Есте сақтадым", "primary")
      : btn("flip", "Жауабын көру", "primary")) +
    btn("nextcard", "Өткізу", "secondary") +
    "</div>" +
    link("lesson/" + q.id, "Сабақты ашу", "text") +
    "</article>";
}
function review() {
  const items = weak(),
    upcoming = lessons
      .filter((q) => get(q.id).due && !due(q.id))
      .sort((a, b) => get(a.id).due - get(b.id).due);
  app.innerHTML =
    '<article><h2>Қайталау</h2><p>Алғаш оқыған соң өзіңді тексер. Сәтті тексерістен кейін 1, 3, 7 күн аралығымен, одан әрі апта сайын және емтихан қарсаңында қайтала. Қате кеткен сабақтар алдымен шығады.</p><div class="actions">' +
    link("cards", "Карточкалар", "primary") +
    btn("start:6", "Қателермен жұмыс", "secondary") +
    "</div><section>" +
    (items.map(tile).join("") || empty("Қазір қайталайтын сабақ жоқ.")) +
    "</section><h3>Алдағы қайталау</h3>" +
    upcoming
      .map(
        (q) =>
          "<p>" +
          link("lesson/" + q.id, q.title, "text") +
          " · " +
          new Date(
            Math.min(
              get(q.id).due,
              examTime() - day > Date.now() ? examTime() - day : Infinity,
            ),
          ).toLocaleDateString("kk-KZ") +
          "</p>",
      )
      .join("") +
    "</article>";
}
const modes = [
  "Теориялық тест",
  "Терминді тап",
  "Формуланы толықтыр",
  "Дұрыс немесе бұрыс",
  "Есеп шығару",
  "Ауызша емтихан",
  "Қателермен жұмыс",
  "Сынақ емтиханы",
];
const kinds = ["theory", "term", "formula", "truth", "calc", "oral"];
const criteria =
  "Мәтіндік жауап төрт ұғым тобына бөлініп, әр топқа 25% беріледі. 18 сөзден қысқа жауаптың ұпайы екі есе азаяды. Бұл сөз түбірлеріне сүйенетін жуық баға, ойдың дұрыстығын толық тексермейді.";
function tests() {
  app.innerHTML =
    "<article><h2>Тесттер</h2><p>Әр жаттығуда 10 тапсырмаға дейін. Қиындық тудырған тақырыптарға басымдық беріледі.</p><section>" +
    modes
      .slice(0, 7)
      .map((s, i) =>
        btn(
          "start:" + i,
          '<span class="tile c' +
            (i % 5) +
            '">' +
            icon(
              [
                "book-open",
                "text-search",
                "sigma",
                "check-check",
                "calculator",
                "mic",
                "history",
              ][i],
            ) +
            "</span>" +
            s +
            (i === 6 ? " (" + Object.keys(state.errors).length + ")" : "") +
            icon("chevron-right"),
          "quick",
        ),
      )
      .join("") +
    "</section>" +
    (state.testResult
      ? link("report/test", "Соңғы тест нәтижесі", "secondary")
      : "") +
    "<p>" +
    criteria +
    '</p><div id="feedback"></div></article>';
}
function exam() {
  app.innerHTML =
    "<article><h2>Сынақ емтиханы</h2><section><h3>30 теориялық сұрақ және 15 есеп</h3><p>45 тапсырма кездейсоқ ретпен беріледі. Жауаптар автоматты сақталады. Уақыт бітсе, емтихан аяқталады. Әр тапсырманың салмағы тең, нәтиже 100 балға аударылады. Толық емес жауап қате санына кіреді, алған ұпайың сақталады.</p><p>" +
    criteria +
    " Есепте барлық сұралған мәндер дұрыс болуы керек.</p>" +
    (state.exam
      ? '<p>Уақыт жүріп жатыр. <b id="clock"></b></p>' +
        btn("resume", "Емтиханға оралу", "primary")
      : '<label>Уақыт (минут) <input id="minutes" type="number" min="1" max="1440" value="120"></label><div class="actions">' +
        btn("start:7", "Емтиханды бастау", "primary") +
        "</div>") +
    "</section>" +
    (state.result ? btn("last", "Соңғы нәтиже", "secondary") : "") +
    "</article>";
}
function make(q, kind, k = 0) {
  const info = { id: q.id, kind, k };
  if (kind === "oral" || kind === "calc") return info;
  const others = shuffle(theory.filter((t) => t.term !== q.term)).slice(0, 3);
  if (kind === "formula") {
    const matches = [
      ...q.formula.matchAll(
        /\\(?:min|max|ge|le|sum|lambda|nabla|theta|Delta|alpha|beta)\b|[=+><-]|(?<![a-zA-Z])[a-zA-Z](?![a-zA-Z])/g,
      ),
    ];
    const hit = shuffle(matches)[0],
      answer = hit[0];
    const masked =
      q.formula.slice(0, hit.index) +
      "{\\boxed{?}} " +
      q.formula.slice(hit.index + answer.length);
    const pool = [
      "+",
      "-",
      "=",
      ">",
      "<",
      "x",
      "y",
      "b",
      "p",
      "\\min",
      "\\max",
      "\\ge",
      "\\le",
    ].filter((t) => t !== answer);
    return {
      ...info,
      prompt: q.title + " · " + formula(masked),
      options: shuffle([answer, ...shuffle(pool).slice(0, 3)]).map(formula),
      correct: formula(answer),
      reason: formula(q.formula) + q.key,
    };
  }
  if (kind === "truth" && q.steps) {
    const [yes, no, why] = practicalChecks[q.id - 31],
      truth = Math.random() < 0.5;
    return {
      ...info,
      prompt: "№" + q.id + ". " + (truth ? yes : no),
      options: ["Дұрыс", "Бұрыс"],
      correct: truth ? "Дұрыс" : "Бұрыс",
      reason: why,
    };
  }
  if (kind === "truth") {
    const truth = Math.random() < 0.5;
    return {
      ...info,
      prompt: q.term + ". " + (truth ? q.definition : q.falsehood),
      options: ["Дұрыс", "Бұрыс"],
      correct: truth ? "Дұрыс" : "Бұрыс",
      reason: q.definition + " " + q.detail,
    };
  }
  const term = kind === "term",
    field = term ? "term" : "definition";
  return {
    ...info,
    prompt: term ? q.definition : q.term + " ұғымын қай анықтама сипаттайды?",
    options: shuffle([q, ...others].map((t) => t[field])),
    correct: q[field],
    reason: q.definition + " " + q.example,
  };
}
function begin(mode, custom) {
  let items = custom;
  if (mode === 7) {
    if (!$("#minutes").reportValidity() || !$("#minutes").value) return;
    items = shuffle(lessons).map((q) => make(q, q.steps ? "calc" : "oral"));
  } else if (mode === 6) {
    items = shuffle(Object.values(state.errors)).slice(0, 10);
    if (!items.length) {
      if (!$("#feedback"))
        app.insertAdjacentHTML("beforeend", '<p id="feedback"></p>');
      $("#feedback").textContent = "Қате жауаптар әлі жоқ.";
      return;
    }
  } else if (!custom) {
    const pool = lessons.filter((q) =>
      mode === 4 ? q.steps : mode === 5 ? !q.steps : true,
    );
    const chosen = pool
      .map((q) => ({
        q,
        weight: Math.random() + (get(q.id).retry ? 1 : due(q.id) ? 0.4 : 0),
      }))
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 10)
      .map((entry) => entry.q);
    items = chosen.map((q) => make(q, kinds[mode]));
  }
  quiz = { mode, items, index: 0, answers: {}, grades: {} };
  if (mode === 7) {
    quiz.end = Date.now() + Number($("#minutes").value) * 60000;
    state.exam = quiz;
    save();
  }
  go("quiz");
}
function answerGrade(item, input) {
  const q = lessons[item.id - 1];
  if (!input?.trim())
    return {
      score: 0,
      message:
        "Жауап енгізілмеді. " +
        (item.kind === "calc" ? exercise(item.id, item.k).hint : q.memo),
    };
  if (item.kind === "calc") return checkExercise(item.id, item.k, input);
  if (item.kind === "oral") return oral(q, input);
  return {
    score: Number(item.options[Number(input)] === item.correct),
    message: item.reason,
  };
}
function updateQuiz() {
  if (quiz.mode === 7) {
    state.exam = quiz;
    save();
  }
}
function remember(i) {
  const { items, answers, grades } = quiz,
    item = items[i];
  if (grades[i]) return;
  const grade = answerGrade(item, answers[i]);
  grades[i] = grade;
  const errorKey = [item.id, item.kind, item.k].join("-");
  if (grade.score === 1) delete state.errors[errorKey];
  else state.errors[errorKey] = item;
  record(item.id, grade.score === 1, item.kind);
  save();
}
function questionPage() {
  const { mode, items, index: i, answers, grades } = quiz,
    item = items[i],
    q = lessons[item.id - 1],
    grade = grades[i],
    timed = mode === 7;
  const input = answers[i] ?? "",
    ex = item.kind === "calc" ? exercise(q.id, item.k) : null;
  const prompt = item.options ? "<h3>" + item.prompt + "</h3>" : original(q);
  const field = item.options
    ? item.options
        .map(
          (t, n) =>
            '<label class="option ' +
            (grade && t === item.correct ? "good" : "") +
            '"><input type="radio" name="choice" value="' +
            n +
            '" ' +
            (String(n) === input ? "checked" : "") +
            " " +
            (grade ? "disabled" : "") +
            ">" +
            t +
            "</label>",
        )
        .join("")
    : (ex
        ? (ex.task
            ? '<p class="band"><b>Жаңа нұсқа.</b> ' +
              math(ex.task) +
              " Қалған шарт өзгермейді.</p>"
            : "") +
          "<p>" +
          ex.fields +
          "</p><small>Сандарды бос орынмен бөл. Мысалы, 1/2 немесе 0.5. Дәлдік ±0.00001. Шексіздік үшін ∞ не −∞.</small>" +
          (item.k === 1 ? "<p>" + ex.hint + "</p>" : "")
        : "<small>" + criteria + "</small>") +
      '<textarea id="answer" rows="' +
      (ex ? 3 : 7) +
      '" aria-label="Жауап" placeholder="Жауабыңды жаз..." ' +
      (grade ? "readonly" : "") +
      ">" +
      esc(input) +
      "</textarea>";
  app.innerHTML =
    '<article><div class="heading"><h2>' +
    (modes[mode] || "Өзіңді тексер") +
    '</h2><b id="clock"></b></div><p>' +
    (i + 1) +
    " / " +
    items.length +
    " · " +
    q.title +
    '</p><progress value="' +
    (i + 1) +
    '" max="' +
    items.length +
    '"></progress><section>' +
    prompt +
    field +
    '<div id="feedback" role="status">' +
    (grade
      ? '<div class="band ' +
        (grade.score === 1 ? "good" : "bad") +
        '"><b>' +
        Math.round(grade.score * 100) +
        "%</b> " +
        grade.message +
        "</div>" +
        (item.kind === "oral"
          ? "<details><summary>Үлгі жауаппен салыстыр</summary>" +
            examReply(q) +
            "</details>"
          : "")
      : "") +
    '</div><div class="actions">' +
    (timed
      ? (i ? btn("jump:" + (i - 1), "Артқа", "secondary") : "") +
        (i < 44 ? btn("jump:" + (i + 1), "Келесі", "primary") : "") +
        btn("finish", "Аяқтау", "secondary") +
        link("exam", "Үзіліс (уақыт жүреді)", "text")
      : grade
        ? btn(
            "advance",
            i === items.length - 1 ? "Нәтиже" : "Келесі",
            "primary",
          )
        : btn("check", "Тексеру", "primary")) +
    "</div></section>" +
    (timed
      ? '<p>Жауап берілген тапсырмалар жасыл түспен белгіленеді.</p><div class="numbers">' +
        items
          .map((_, j) =>
            btn(
              "jump:" + j,
              j + 1,
              (j === i ? "active " : "") + (answers[j]?.trim() ? "good" : ""),
            ),
          )
          .join("") +
        "</div>"
      : "") +
    "</article>";
  if (timed && quiz.end > Date.now()) tick();
}
function tick() {
  const left = Math.ceil((state.exam.end - Date.now()) / 1000);
  if (left <= 0) {
    finish();
    return;
  }
  if ($("#clock"))
    $("#clock").textContent =
      Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
}
function finish() {
  clearInterval(timer);
  const timed = quiz.mode === 7;
  quiz.items.forEach((_, i) => remember(i));
  if (timed) {
    state.result = quiz;
    delete state.exam;
  } else state.testResult = quiz;
  save();

  quiz = null;
  go(timed ? "report" : "report/test");
}
function results() {
  const rows = report.items.map((it, i) => ({
    ...it,
    ...report.grades[i],
    input: report.answers[i],
    q: lessons[it.id - 1],
  }));
  const wrong = rows
    .filter((r) => r.score !== 1)
    .sort((a, b) => a.score - b.score);
  const percent = (arr) =>
    Math.round((sum(arr.map((r) => r.score)) * 100) / arr.length);
  const breakdown = [
    rows.filter((r) => !r.q.steps),
    rows.filter((r) => r.q.steps),
  ]
    .map((arr, i) =>
      arr.length
        ? "<p>" +
          (i ? "Практика" : "Теория") +
          " · " +
          percent(arr) +
          "% (" +
          arr.filter((r) => r.score === 1).length +
          " / " +
          arr.length +
          ")</p>"
        : "",
    )
    .join("");
  app.innerHTML =
    "<article><h2>Нәтиже · " +
    percent(rows) +
    (report.mode === 7 ? " / 100" : "%") +
    "</h2><section><h3>Дұрыс " +
    (rows.length - wrong.length) +
    " · Қате " +
    wrong.length +
    "</h3>" +
    breakdown +
    (wrong.length
      ? "<h3>Алдымен қайтала</h3>" +
        wrong
          .slice(0, 5)
          .map((r) => tile(r.q))
          .join("")
      : "<p>Барлық тапсырма дұрыс орындалды.</p>") +
    '</section><div class="actions">' +
    link("tests", "Тесттер", "primary") +
    link("review", "Қайталау", "secondary") +
    link("lesson/" + rows[0].id, "Сабаққа өту", "secondary") +
    "</div>" +
    rows
      .map(
        (r) =>
          "<details><summary>№" +
          r.id +
          " · " +
          r.q.title +
          " · " +
          Math.round(r.score * 100) +
          "%</summary>" +
          (r.prompt ||
            original(r.q) +
              (r.k ? "<p>" + math(exercise(r.id, r.k).task) + "</p>" : "")) +
          "<p>Сенің жауабың — " +
          (r.options ? (r.options[r.input] ?? "—") : esc(r.input || "—")) +
          "</p><p>" +
          r.message +
          "</p>" +
          (r.kind === "oral" ? sources(r.q) + examReply(r.q) : "") +
          (r.kind === "calc" && r.score === 1
            ? "<p>" + exercise(r.id, r.k).answer.map(fmt).join(" · ") + "</p>"
            : "") +
          link("lesson/" + r.id, "Түсіндіруді ашу", "text") +
          "</details>",
      )
      .join("") +
    "</article>";
}
function plan() {
  const topics = lessons.slice(0, 30),
    practical = lessons.slice(30);
  const stages = [
    [
      "Математикалық негіздер",
      [1, 2, 3, 4, 5, 21].map((n) => lessons[n - 1]),
      (q) => status(q.id) >= 3,
    ],
    ["Теорияны меңгеру", topics, (q) => status(q.id) >= 3],
    ["Формулалар мен алгоритмдер", topics, (q) => get(q.id).formula],
    ["Қадамдық шешімдер", practical, (q) => get(q.id).walked],
    ["Дербес есеп шығару", practical, (q) => status(q.id) === 4],
    [
      "Толық емтихан",
      [1],
      () =>
        state.result &&
        Object.values(state.result.answers).filter((v) => v.trim()).length ===
          45,
    ],
  ];
  let recommended = true;
  app.innerHTML =
    "<article><h2>Оқу жоспары</h2><details open><summary>Алғашқы математикалық қадамдар</summary><p>Айнымалы — белгісіз сан. $2x+3=11$ теңдеуінде екі жақтан 3-ті ал. 2x=8. Екі жағын 2-ге бөлсек x=4. Теңсіздікті теріс санға бөлсең, таңба кері айналады. −2x≤−8 болса x≥4.</p><p>Координата (3,2) — оңға үш, жоғары екі қадам. Матрица — сандар кестесі. a₂₁ екінші жолдың бірінші саны. Σ барлық көрсетілген мүшені қосады.</p><p>Туынды — өзгеру жылдамдығы. x² үшін өсімді h-қа бөлсек ((x+h)²−x²)/h=2x+h. h нөлге ұмтылғанда 2x қалады. Дербес туындыда басқа айнымалы тұрақты.</p></details>".replace(
      "$2x+3=11$",
      formula("2x+3=11"),
    ) +
    stages
      .map(([name, items, done], i) => {
        const left = items.filter((q) => !done(q)),
          pct = Math.round(100 * (1 - left.length / items.length));
        const target = left[0],
          now = target && recommended;
        if (now) recommended = false;
        return (
          '<section><div class="heading"><b>' +
          (i + 1) +
          ". " +
          name +
          "</b><b>" +
          pct +
          '%</b></div><progress value="' +
          pct +
          '" max="100"></progress>' +
          (now
            ? "<p>Осы кезеңнен баста. Асықпай, түсінбеген тақырыпты қайта өт.</p>"
            : "") +
          (target
            ? i === 5
              ? link("exam", "Емтиханға өту", "text")
              : i === 2
                ? btn("formula:" + target.id, target.title + " →", "text")
                : link("lesson/" + target.id, target.title + " →", "text")
            : "Орындалды") +
          "</section>"
        );
      })
      .join("") +
    "</article>";
}
function references() {
  app.innerHTML =
    "<article><h2>Дереккөздер</h2><section><h3>Емтихан парағы</h3><p>suraqtar_1_45.pdf · 1-бетте №1–21, 2-бетте №22–34, 3-бетте №35–40, 4-бетте №41–45. Кестедегі A — қойма, B — тұтынушы. Тақырып атаулары іздеуге арналған.</p><h3>Дәрістер жинағы</h3><p>Lectures_1_to_15_merged.pdf · 111 бет. Дәріс нөмірлері тақырыптық байланысын көрсетеді. 86–102-беттерде 12-дәріс пен дөңес программалау материалы берілген. 103-бетте 14-дәріс басталады. 13-дәрістің жеке атауы анықталмады.</p><h3>Ф. Р. Гусманова</h3><p>«Амалдарды зерттеудің негіздері» · 423 бет. § белгісі оқулық параграфын білдіреді. №1–30 ауызша жауаптары кітап пен дәрістердің мазмұны бойынша құрастырылды. №13-те 11-дәрістің 84–85-беттеріндегі түпнұсқа 20–21-суреттер, кітаптың §1.4, §6.1 бөлімдері және §8.7-дегі 8.6-мысал пайдаланылды. Деңгей сызықтары мысалдың формулалары бойынша салынды. №28-де 241-беттегі матрица бойынша қайталанған жолдар A₂ мен A₄ деп алынды. №31–45 шешімдері кітаптағы әдістермен емтихан шартына есептелді. №35 оқулықтың 3.1-мысалымен сәйкес келеді. 65-беттегі матрицаның бесінші бос мүшесі үшін шарттағы 8 алынды. №39–42-дегі деңгей сызықтары — есеп шарттары бойынша сызылған қосымша көрнекілік. №39–40-та 136-беттегі таңбалар қайшылығын ескеріп, 139-беттегі 6.6-теоремамен тексердік. №41–42 үшін 127–128-беттердегі 5.5-теорема мен Сильвестр критерийі қолданылды. 128-беттегі 5.6-теорема мәтінінде максимумның таңбасы 5.5-теоремамен үйлеспейді.</p><p>Қарапайым түсіндірмелер, тұрмыстық мысалдар, есте сақтау тіркестері, тесттер және өзгертілген жаттығулар — қосымша оқу материалы. Баптаулар мен жауаптар тек осы браузерде сақталады.</p></section>" +
    lessons
      .map(
        (q) =>
          "<p>" +
          link("lesson/" + q.id, q.id + ". " + q.title, "text") +
          "<br>" +
          sources(q) +
          "</p>",
      )
      .join("") +
    "</article>";
}
function go(to) {
  if (location.hash === "#" + to) render();
  else location.hash = to;
}
function render() {
  clearInterval(timer);
  document.body.classList.remove("open");
  const [name, n] = location.hash.slice(1).split("/");
  route = name || "home";
  id = Number(n);
  if (state.exam && route !== "quiz" && route !== "exam") {
    quiz = state.exam;
    location.replace("#quiz");
    return;
  }
  if (state.exam) quiz = state.exam;
  if (route === "report")
    report = n === "test" ? state.testResult : state.result;
  if (
    (route === "lesson" && !current()) ||
    (route === "quiz" && !quiz) ||
    (route === "report" && !report)
  )
    route = "home";
  if (route !== "lessons") query = "";
  filter = 0;
  statusFilter = -1;
  step = 0;
  level = 0;
  least = false;
  if (route === "cards") {
    deck = [
      ...weak(),
      ...shuffle(lessons.filter((q) => !due(q.id) && !get(q.id).retry)),
    ];
    cardIndex = 0;
    flipped = false;
  }
  const pages = {
    home: catalog,
    lessons: catalog,
    saved: catalog,
    lesson,
    cards,
    tests,
    exam,
    review,
    sources: references,
    plan,
    quiz: questionPage,
    report: results,
  };
  if (!Object.hasOwn(pages, route)) route = "home";
  pages[route]();
  chrome();
  lucide.createIcons();
  if (state.exam) {
    timer = setInterval(tick, 500);
    tick();
  }
  window.scrollTo(0, 0);
}
function setAnswer(value) {
  quiz.answers[quiz.index] = value;
  updateQuiz();
  const marker = $(".numbers .active");
  if (marker) marker.classList.toggle("good", !!value.trim());
}
document.addEventListener("input", (e) => {
  const plot = e.target.closest("[data-level]");
  if (plot) {
    const number = Number(plot.dataset.level);
    const k = Number(e.target.value) / (number === 13 ? 37 : 1);
    plot.querySelector(".level-view").innerHTML = levelFigure(number, k);
    return;
  }
  if (e.target.id === "search") {
    query = e.target.value;
    if (!["home", "lessons", "saved"].includes(route)) {
      go("lessons");
      setTimeout(() => {
        const el = $("#search");
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }, 30);
    } else {
      list();
      if (route === "home") $(".hero").hidden = !!query;
    }
  }
  if (e.target.id === "answer" || e.target.name === "choice")
    setAnswer(e.target.value);
});
document.addEventListener("change", (e) => {
  if (e.target.id === "problem") go("lesson/" + e.target.value);
  if (e.target.id === "status") {
    statusFilter = Number(e.target.value);
    catalog();
  }
});
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !state.exam) {
    e.preventDefault();
    $("#search").focus();
  }
  if (e.key === "Escape") document.body.classList.remove("open");
});
document.addEventListener("click", (e) => {
  if (e.target.closest("a")) document.body.classList.remove("open");
  if (e.target.closest("[data-restore-level]")) {
    const slider = e.target.closest("figure").querySelector("input");
    slider.value = slider.defaultValue;
    slider.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
  const target = e.target.closest("[data-do]");
  if (!target) return;
  const [action, num] = target.dataset.do.split(":"),
    n = Number(num);
  switch (action) {
    case "menu":
      document.body.classList.toggle("open");
      break;
    case "theme":
      state.dark = !state.dark;
      save();
      chrome();
      break;
    case "settings":
      $("#settings").innerHTML =
        '<h2>Баптаулар</h2><p><label>Емтихан күні <input id="date" type="date" value="' +
        esc(state.date || "") +
        '"></label></p><p>Қайталау емтихан алдындағы күні сағат 09:00-де қосылады. Сағат белдеуі құрылғыдан алынады.</p><div class="actions">' +
        btn("save", "Сақтау", "primary") +
        btn("cancel", "Жабу", "secondary") +
        "</div>";
      $("#settings").showModal();
      break;
    case "cancel":
      $("#settings").close();
      break;
    case "save":
      state.date = $("#date").value;
      save();
      $("#settings").close();
      chrome();
      if (["home", "lessons", "saved"].includes(route)) catalog();
      if (route === "review") review();
      break;
    case "filter":
      filter = n;
      catalog();
      break;
    case "star":
      if (state.saved.includes(n))
        state.saved = state.saved.filter((v) => v !== n);
      else state.saved.push(n);
      save();
      if (["home", "lessons", "saved"].includes(route)) list();
      else target.classList.toggle("on");
      break;
    case "level":
      level = n;
      lesson();
      break;
    case "jumpSteps":
      $("#solution").scrollIntoView();
      break;
    case "jumpPractice":
      $("#independent").scrollIntoView();
      break;
    case "gotoStep":
      document.querySelectorAll(".step")[n].scrollIntoView();
      break;
    case "expandRows": {
      const rows = [...target.closest(".step").querySelectorAll("details")];
      const open = rows.some((row) => !row.open);
      rows.forEach((row) => (row.open = open));
      target.textContent = open
        ? "Аралық есептеулерді жию"
        : "Аралық есептеулерді түгел ашу";
      break;
    }
    case "method":
    case "hide":
      if (action === "method") least = !!n;
      step = 0;
      lesson();
      $("#solution").scrollIntoView();
      break;
    case "showAll":
    case "step": {
      const count = (least ? transport(id, true).steps : current().steps)
        .length;
      step = action === "step" ? step + 1 : count;
      if (step === count) progress(id).walked = true;
      lesson();
      const destination =
        action === "step"
          ? document.querySelectorAll(".step")[step - 1]
          : $("#solution");
      destination.scrollIntoView();
      break;
    }
    case "rate":
      record(deck[cardIndex].id, n, "card");
      save();
      chrome();
      nextCard();
      break;
    case "nextcard":
      nextCard();
      break;
    case "flip":
      flipped = true;
      cards();
      break;
    case "oral":
      begin(8, [make(current(), "oral")]);
      break;
    case "mini":
      begin(
        8,
        ["term", "formula", "truth"].map((t) => make(current(), t)),
      );
      break;
    case "formula":
      begin(8, [make(lessons[n - 1], "formula")]);
      break;
    case "solve":
      begin(8, [make(current(), "calc", n)]);
      break;
    case "start":
      begin(n);
      break;
    case "check":
      if (!quiz.answers[quiz.index]?.trim()) {
        $("#feedback").textContent = "Алдымен жауап бер.";
        break;
      }
      remember(quiz.index);
      questionPage();
      $("#feedback").scrollIntoView({ block: "nearest" });
      break;
    case "advance":
      if (quiz.index + 1 === quiz.items.length) finish();
      else {
        quiz.index++;
        questionPage();
        scrollTo(0, 0);
      }
      break;
    case "jump":
      quiz.index = n;
      updateQuiz();
      questionPage();
      scrollTo(0, 0);
      break;
    case "resume":
      quiz = state.exam;
      go("quiz");
      break;
    case "finish":
      if (
        confirm(
          "45 тапсырманың " +
            Object.values(quiz.answers).filter((v) => v.trim()).length +
            " тапсырмасына жауап бердің. Емтиханды аяқтайсың ба?",
        )
      )
        finish();
      break;
    case "last":
      go("report");
      break;
  }
  lucide.createIcons();
});
function nextCard() {
  cardIndex++;
  flipped = false;
  if (cardIndex === deck.length) go("review");
  else cards();
}
window.addEventListener("hashchange", render);
render();
