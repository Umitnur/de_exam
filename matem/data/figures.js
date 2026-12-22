// Деңгей сызықтары. Екі оське бірдей масштаб қолданылады.
const levelPlots = {
  13: {
    bounds: [-1, 14, -1, 16],
    center: [5, 11],
    levels: [2, 256 / 37, 16],
    value: 256 / 37,
    step: 1 / 37,
    min: 0,
    max: 16,
    caption:
      "8.6-мысалдың сандары бойынша салынған қосымша сызба. Боялған бесбұрыш — D, O′ — эллипстердің центрі, T — алғашқы жанасу. Қызыл эллипстің деңгейін өзгерт.",
  },
  31: {
    min: 0,
    max: 30,
    value: 7,
    step: 0.5,
    caption:
      "Қызыл түзу — 3x₁−2x₂=k. Жасыл аймақпен ортақ нүктесін бақыла. Түзудің бағыты өзгермейді.",
  },
  32: {
    min: 0,
    max: 60,
    value: 50,
    step: 1,
    caption:
      "Қызыл түзу — 7x₁+5x₂=k. Оны c бағытымен жылжытып, көпбұрышпен соңғы жанасуды тап.",
  },
  44: {
    min: 0,
    max: 1,
    value: 0.5,
    step: 0.01,
    caption:
      "Бір шкалада p және q мәндерін оқы. Көк үзік сызықтың жасыл қисықпен қиылысуы A кепілдігін, қызылмен қиылысуы B шегін көрсетеді. Екі ойыншы үлестерін бөлек таңдайды.",
  },
  45: {
    min: 0,
    max: 1,
    value: 0.5,
    step: 0.01,
    caption:
      "Көк үзік сызықты N мен M арқылы кезекпен өткіз. N үшін p, M үшін q оқылады. Екі нүктенің биіктігін салыстыр.",
  },
  39: {
    bounds: [-4, 4, -3, 3],
    value: 8,
    step: 0.5,
    min: -10,
    max: 10,
    caption:
      "Көк эллипс — шарт, жылжымалы қызыл түзу — 2x₁+4x₂=k. Алдымен k=−8, кейін k=8 қойып, екі жанасуды салыстыр.",
  },
  40: {
    bounds: [-5, 5, -5, 5],
    value: 8,
    step: 0.5,
    min: 0,
    max: 20,
    caption:
      "Көк шеңбер радиусы 4 дөңгелекті шектейді. Жасыл кесінді ғана екі шартқа да сай. Қызыл шеңбердің радиусы √k. Оның кесіндіге қай кезде тиетінін бақыла.",
  },
  41: {
    bounds: [-9, 1, -4, 6],
    center: [-4, 1],
    levels: [0, 3, 8],
    value: 3,
    step: 0.5,
    min: -2,
    max: 9,
    caption:
      "Қызыл сызық — y=k деңгейі. k азайғанда эллипс кішірейіп, k=−1 кезінде бір нүктеге жиналады.",
  },
  42: {
    bounds: [-5, 5, -2, 8],
    center: [0, 3],
    levels: [0, 5, 8],
    value: 5,
    step: 0.5,
    min: -1,
    max: 10,
    caption:
      "Қызыл сызық — y=k деңгейі. k өскенде эллипс кішірейіп, k=9 кезінде бір нүктеге жиналады.",
  },
};

function levelFigure(id, k) {
  if (id === 31 || id === 32) {
    const misses = id === 31 ? k < 7 : k > 50;
    const message = misses
      ? "Жарамды аймаққа тимейді."
      : id === 32 && k === 0
        ? "Тек O(0, 0) нүктесінде тиеді."
        : k === (id === 31 ? 7 : 50)
          ? "Бір ғана ортақ нүкте бар."
          : "Жарамды аймақты кесіп өтеді.";
    return (
      graph(id, k) + "<output>k = " + fmt(k) + " · " + message + "</output>"
    );
  }
  if (id === 44 || id === 45) {
    const lower =
      id === 44 ? Math.min(5 - 4 * k, 3 - k) : Math.min(6 - 3 * k, -2 + 7 * k);
    const upper =
      id === 44 ? Math.max(5 - 2 * k, 1 + k) : Math.max(6 - 8 * k, 3 + 2 * k);
    return (
      graph(id, k) +
      "<output>p = " +
      fmt(k) +
      " болса, A кепілдігі " +
      fmt(lower) +
      "<br>q = " +
      fmt(k) +
      " болса, B шегі " +
      fmt(upper) +
      "</output>"
    );
  }

  const cfg = levelPlots[id],
    [left, right, bottom, top] = cfg.bounds;
  const scale = 344 / (right - left),
    X = (x) => 38 + (x - left) * scale,
    Y = (y) => 26 + (top - y) * scale;
  const points = (arr) => arr.map(([x, y]) => X(x) + "," + Y(y)).join(" ");
  const line = (a, b, color = "currentColor", w = 1.4) =>
    '<polyline points="' +
    points([a, b]) +
    '" fill="none" stroke="' +
    color +
    '" stroke-width="' +
    w +
    '"/>';
  const textAt = (x, y, t, dx, dy) =>
    '<text x="' + (X(x) + dx) + '" y="' + (Y(y) + dy) + '">' + t + "</text>";
  const dot = (x, y, t, dx = 7, dy = -9) =>
    '<circle cx="' +
    X(x) +
    '" cy="' +
    Y(y) +
    '" r="4.3" fill="currentColor"/>' +
    textAt(x, y, t, dx, dy);
  const blue = "var(--blue)",
    red = "#e04a65",
    green = "#0caa87";
  const ellipse = (x, y, a, b, color, angle = 0) =>
    '<ellipse transform="translate(' +
    X(x) +
    " " +
    Y(y) +
    ") rotate(" +
    angle +
    ')" rx="' +
    scale * a +
    '" ry="' +
    scale * b +
    '" stroke="' +
    color +
    '" stroke-width="' +
    (color === red ? 3 : 1.8) +
    '" fill="none"/>';
  let svg =
    '<svg class="graph level-plot" role="img" aria-label="№' +
    id +
    ' · мақсат функциясының деңгейі" viewBox="0 0 420 ' +
    (Y(bottom) + 30) +
    '" fill="currentColor" font-size="14">';
  for (let x = left; x <= right; x++) {
    svg += line([x, bottom], [x, top], "#94a3b83d", 1);
    if (x !== 0 && (id !== 13 || x % 2 === 0)) svg += textAt(x, 0, x, -6, 18);
  }
  for (let y = bottom; y <= top; y++) {
    svg += line([left, y], [right, y], "#94a3b83d", 1);
    if (y !== 0 && (id !== 13 || y % 2 === 0)) svg += textAt(0, y, y, -25, 5);
  }
  svg +=
    line([left, 0], [right, 0]) +
    line([0, bottom], [0, top]) +
    textAt(right, 0, "x₁", 8, 4) +
    textAt(0, top, "x₂", -6, -9);
  let message = "";
  if (id === 39) {
    svg += ellipse(0, 0, Math.sqrt(8), Math.sqrt(2), blue);
    const a = Math.max(left, k / 2 - 2 * top),
      b = Math.min(right, k / 2 - 2 * bottom);
    svg +=
      line([a, k / 4 - a / 2], [b, k / 4 - b / 2], red, 3) +
      dot(2, 1, "Y₁") +
      dot(-2, -1, "Y₂", -23, 18);
    message =
      Math.abs(k) > 8
        ? "Эллипспен қиылыспайды."
        : Math.abs(k) === 8
          ? "Бір ғана жанасу нүктесі бар."
          : "Түзу эллипсті екі нүктеде кеседі.";
  } else if (id === 40) {
    svg +=
      ellipse(0, 0, 4, 4, blue) +
      line([0, -4], [4, 0], green, 5) +
      ellipse(0, 0, Math.sqrt(k), Math.sqrt(k), red);
    svg +=
      dot(0, -4, "A", 8, -7) + dot(4, 0, "B", 4, -10) + dot(2, -2, "C", 9, 15);
    message =
      k < 8 || k > 16
        ? "Кесіндімен ортақ нүкте жоқ."
        : k === 8
          ? "C нүктесінде жанасады."
          : k === 16
            ? "A мен B ұштарында қиылысады."
            : "Кесіндімен екі ортақ нүкте бар.";
  } else {
    const [x, y] = cfg.center;
    if (id === 13) {
      svg +=
        '<polygon fill="#20b69829" stroke="' +
        green +
        '" stroke-width="2.5" points="' +
        points([
          [0, 0],
          [12, 0],
          [10, 5],
          [7.5, 7.5],
          [0, 10],
        ]) +
        '"/>' +
        textAt(4, 4, "D", 2, -3);
    }
    for (const v of [...cfg.levels, k]) {
      const r = id === 13 ? v : id === 41 ? v + 1 : 9 - v;
      if (r <= 0) continue;
      const color = v === k ? red : "#8598b8";
      svg +=
        id === 13
          ? ellipse(x, y, Math.sqrt(r) / 2, Math.sqrt(r), color)
          : ellipse(
              x,
              y,
              Math.sqrt(2 * r),
              Math.sqrt((2 * r) / 3),
              color,
              id === 41 ? -45 : 45,
            );
    }
    if (id === 13) {
      svg += dot(x, y, "O′") + dot(177 / 37, 311 / 37, "T", -18, -9);
      message =
        k < 256 / 37
          ? "Эллипс D аймағына әлі жетпеді."
          : k === 256 / 37
            ? "T нүктесінде бірінші шекараға жанасады."
            : "Эллипс D аймағын кесіп өтеді.";
    } else {
      const change = id === 41 ? k + 1 : 9 - k;
      svg += dot(x, y, id === 41 ? "(−4, 1)" : "(0, 3)");
      message =
        change < 0
          ? "Мұндай деңгей жоқ."
          : change === 0
            ? "Деңгейде бір ғана нүкте қалды."
            : "Бұл деңгейдегі нүктелер эллипс құрайды.";
    }
  }
  return (
    svg +
    "</svg><output>k = " +
    (id === 13 && k === 256 / 37 ? "256/37" : fmt(k)) +
    " · " +
    message +
    "</output>"
  );
}

function interactiveLevel(id) {
  const cfg = levelPlots[id];
  // №13 үшін бөлшек деңгей дәл таңдалуы керек.
  const factor = id === 13 ? 37 : 1;
  return (
    '<figure class="plot" data-level="' +
    id +
    '"><figcaption>' +
    cfg.caption +
    '</figcaption><div class="level-view">' +
    levelFigure(id, cfg.value) +
    "</div><label>" +
    (id >= 44 ? "Көлденең осьтегі үлес" : "k деңгейі") +
    '<input type="range" min="' +
    cfg.min * factor +
    '" max="' +
    cfg.max * factor +
    '" step="' +
    cfg.step * factor +
    '" value="' +
    cfg.value * factor +
    '"></label><button class="text" type="button" data-restore-level>Бастапқы көрініске оралу</button></figure>'
  );
}

function nonlinearExample() {
  return (
    String.raw`<h3>Жарамды облысты қалай оқимыз?</h3>
  <figure class="plot"><img src="data/lecture11-figure21.jpg" alt="Үш доғаның арасындағы D облысы, шекаралары AB, BC және AC"><figcaption>11-дәріс, PDF 85-бет, 21-сурет. D ішінде ешбір шектеу теңдікке айналмайды. AB доғасының ішкі нүктесінде бірінші шектеу, B бұрышында бірінші және екінші шектеулер теңдік болады.</figcaption></figure>
  <details><summary>84-беттегі 20-сурет · Ерекше жағдайлар</summary><figure class="plot"><img src="data/lecture11-figure20.jpg" alt="Үш шекараның бір нүктеде қиылысуы және екі коллинеар градиент"><figcaption>Екі өлшемде үш шекара бір нүктеден өтсе немесе екі белсенді шектеудің градиенттері параллель болса, тәуелсіздік шарты бұзылады. Мұндай нүктелерді жеке тексереміз.</figcaption></figure></details>
  <h3>Кітаптың 8.6-мысалы · 183–186-беттер</h3>
  Бұл мысалда кітап §8.7 әдісін қолданады. Төменде сол есептің деңгей сызықтарын қосымша салдық. Дәрістегі 21-сурет басқа облысты бейнелейді.
  $Z=4x_1^2+x_2^2-40x_1-22x_2+221\to\min$
  $\begin{cases}x_1+3x_2\le30,\\ x_1+x_2\le15,\\5x_1+2x_2\le60,\\x_1,x_2\ge0.\end{cases}$
  <b>1. Облысты сал.</b> Үш шекараның да координаталар басы жатқан жағын қалдыр. Бірінші және екінші теңдікті азайтқанда $2x_2=15.$ Екінші және үшінші теңдіктерден $3x_1=60-2\cdot15=30.$ Осьтердегі шектерді де ескер.
  <p><b>2. Деңгейді анықта.</b> Графикті салу үшін квадраттарды толықтыр. $4(x_1-5)^2+(x_2-11)^2=k.$ Себебі $4\cdot25+121=221.$ Центр (5,11) бірінші және екінші шартты бұзады. Эллипсті кішіден үлкейткенде D-ға алғаш тиген жерін іздейміз.</p>` +
    interactiveLevel(13) +
    String.raw`
  <details><summary>3. Кітаптағыдай жанасуды есептеу</summary>
  $ \nabla Z=(8x_1-40,\ 2x_2-22).$
  Градиентті нөлге теңестіргенде қайтадан (5,11) шығады. Ол жарамсыз. Бірінші шекара үшін (8.13) жүйесін жазайық.
  $\begin{cases}8x_1-40+\lambda=0,\\2x_2-22+3\lambda=0,\\x_1+3x_2=30.\end{cases}$
  $x_1=5-\lambda/8,\quad x_2=11-3\lambda/2.$
  $38-(1/8+9/2)\lambda=30\ \Rightarrow\ \lambda=64/37.$
  $T=(177/37,311/37).$
  Екінші шектеуде 488/37≤15, үшіншісінде 1507/37≤60. Қалған шекараларды да тексереміз. Әр қалған шекараны $ax_1+bx_2=c$ түрінде жазып, сол жүйені қайталаймыз. $x_1=5-a\lambda/8,\quad x_2=11-b\lambda/2.$ Шекара теңдеуіне қойғанда $\lambda=\frac{5a+11b-c}{a^2/8+b^2/2}.$
  Екінші шекарада $\lambda=1/(1/8+1/2)=8/5.$ Шыққан (24/5,51/5) нүктесі үшін бірінші қосынды 177/5>30. Үшінші шекарада $\lambda=(25+22-60)/(25/8+2)=-104/41.$ Қалған екі ось үшін $-x_1=0\Rightarrow\lambda=-5/(1/8)=-40,$ $-x_2=0\Rightarrow\lambda=-11/(1/2)=-22.$ Соңғы үш көбейткіш теріс. Олар минимум шартына келмейді.</details>
  <details><summary>4. Төбелер мен жанасу нүктесін салыстыру</summary>` +
    grid(
      ["Нүкте", "Z мәні"],
      [
        ["(0, 0)", 221],
        ["(0, 10)", 101],
        ["(15/2, 15/2)", "37,25"],
        ["(10, 5)", 136],
        ["(12, 0)", 317],
        ["T", "256/37 ≈ 6,92"],
      ],
    ) +
    String.raw`
  $Z(T)=4(-8/37)^2+(-96/37)^2=256/37.$
  186-беттегі тізімді толықтыру үшін (0,0) төбесін де тексердік. Т — төбе емес, бірінші шекарадағы нүкте. Ең кіші мән кітаптағы 6,92-ге сәйкес.</details>`
  );
}

// §4.6, 98–99-беттер. Бір торда тариф пен тасымал көлемі қатар беріледі.
function freightTable(c, a, b, loads, basis, highlight = -1) {
  const rows = c.map((row, i) => [
    "A" + (i + 1),
    ...row.map((price, j) => {
      const k = i * b.length + j;
      const value = basis.has(k) ? loads[k] || "0*" : "";
      return (
        '<div class="freight-cell ' +
        (basis.has(k) ? "occupied " : "") +
        (highlight === k ? "current" : "") +
        '"><small>' +
        price +
        "</small><b>" +
        value +
        "</b></div>"
      );
    }),
    a[i],
  ]);
  rows.push(["Сұраныс", ...b, sum(b)]);
  return (
    '<div class="freight-sheet">' +
    grid(
      b.map((_, j) => "B" + (j + 1)),
      rows,
      '<tr><th rowspan="2">Қойма</th><th colspan="' +
        b.length +
        '">Тұтынушылар</th><th rowspan="2">Қор</th></tr>',
    ) +
    "</div>"
  );
}

function freightCycle(cycle, loads, n, title, showSigns = true) {
  const row = (k) => Math.floor(k / n),
    col = (k) => k % n;
  const active = (pos) => [...new Set(cycle.map(pos))].sort((a, b) => a - b);
  const rows = active(row),
    cols = active(col);
  const X = (k) => 64 + cols.indexOf(col(k)) * 70,
    Y = (k) => 53 + rows.indexOf(row(k)) * 54;
  let svg =
    '<svg viewBox="0 0 ' +
    (38 + cols.length * 70) +
    " " +
    (26 + rows.length * 54) +
    '" role="img" aria-label="' +
    title +
    '" fill="currentColor" font-size="13" text-anchor="middle">';
  rows.forEach(
    (i, j) =>
      (svg += '<text x="14" y="' + (58 + j * 54) + '">A' + (i + 1) + "</text>"),
  );
  cols.forEach(
    (i, j) =>
      (svg += '<text x="' + (64 + j * 70) + '" y="16">B' + (i + 1) + "</text>"),
  );
  svg +=
    '<polygon fill="none" stroke="currentColor" stroke-width="1.6" points="' +
    cycle.map((k) => X(k) + "," + Y(k)).join(" ") +
    '"/>';
  const descriptions = [];
  cycle.forEach((k, j) => {
    const sign = showSigns ? (j % 2 ? "−" : "+") : "";
    descriptions.push(
      "A" + (row(k) + 1) + " B" + (col(k) + 1) + " " + sign + " " + loads[k],
    );
    svg +=
      '<g transform="translate(' +
      X(k) +
      " " +
      Y(k) +
      ')"><rect x="-26" y="-15" width="52" height="30" rx="5" fill="var(--panel)" stroke="' +
      (j % 2 ? "#dc5872" : "#10ac89") +
      '"/>' +
      (showSigns
        ? '<text x="18" y="-4" font-weight="bold">' + sign + "</text>"
        : "") +
      '<text y="6">' +
      loads[k] +
      "</text></g>";
  });
  return (
    '<figure class="cycle"><figcaption>' +
    title +
    "</figcaption>" +
    svg +
    "<desc>" +
    descriptions.join(", ") +
    "</desc></svg></figure>"
  );
}

function payoffBounds(id) {
  const saddle = id === 44;
  return grid(
    ["A / B", "B₁", "B₂", "Жолдың min"],
    saddle
      ? [
          ["A₁", 5, 3, 3],
          ["A₂", 1, 2, 1],
          ["Бағанның max", 5, 3, "3 = 3"],
        ]
      : [
          ["A₁", 6, "−2", "−2"],
          ["A₂", 3, 5, 3],
          ["Бағанның max", 6, 5, "3 < 5"],
        ],
  );
}

function gameEndpoints(id) {
  const rows =
    id === 44
      ? [
          ["B₁", 5, 1, "5+(1−5)p"],
          ["B₂", 3, 2, "3+(2−3)p"],
          ["A₁", 5, 3, "5+(3−5)q"],
          ["A₂", 1, 2, "1+(2−1)q"],
        ]
      : [
          ["B₁", 6, 3, "6+(3−6)p"],
          ["B₂", "−2", 5, "−2+(5+2)p"],
          ["A₁", 6, "−2", "6+(−2−6)q"],
          ["A₂", 3, 5, "3+(5−3)q"],
        ];
  return (
    grid(["Кесінді", "Сол ұшы · 0", "Оң ұшы · 1", "Теңдеуі"], rows) +
    "<small>§10.7, 248–250-б. Кестенің алғашқы екі жолы — A ойыншысының, соңғы екеуі — B ойыншысының есебі. Сол жақтағы биіктікке екі ұш айырмасын тиісті ықтималдыққа көбейтіп қос.</small>"
  );
}
