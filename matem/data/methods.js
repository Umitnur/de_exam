const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const fmt = (x) => (Number.isInteger(x) ? String(x) : String(+x.toFixed(6)));
function grid(headers, rows, groupedHeader = "") {
  return (
    '<div class="scroll"><table><thead>' +
    groupedHeader +
    "<tr>" +
    headers.map((h) => "<th>" + h + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (r) => "<tr>" + r.map((v) => "<td>" + v + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
function shipment(c, a, b) {
  return grid(
    ["Қойма", ...b.map((_, i) => "B" + (i + 1)), "Қор"],
    [
      ...c.map((r, i) => ["A" + (i + 1), ...r, a[i]]),
      ["Сұраныс", ...b, sum(b)],
    ],
  );
}
// №33-те үштен, №34-те сегізден бір үлестер де кездеседі.
function fraction(value) {
  if (Number.isInteger(value)) return String(value);
  for (let d = 2; d <= 8; d++) {
    const numerator = Math.round(value * d);
    if (Math.abs(value - numerator / d) < 1e-12)
      return (numerator < 0 ? "−" : "") + Math.abs(numerator) + "/" + d;
  }
  return fmt(value);
}

function simplex(id) {
  const a =
    id === 33
      ? [
          [-2, 1, 1, 0, 0, 2],
          [1, -2, 0, 1, 0, 2],
          [1, 1, 0, 0, 1, 5],
          [-1, 1, 0, 0, 0, 0],
        ]
      : [
          [4, 3, 1, 0, 0, 12],
          [4, 1, 0, 1, 0, 8],
          [4, -1, 0, 0, 1, 8],
          [-3, -2, 0, 0, 0, 0],
        ];
  const names = ["x₁", "x₂", "x₃", "x₄", "x₅"],
    basis = ["x₃", "x₄", "x₅", "F"];
  let tableNumber = 0;
  function show() {
    const k = a[3].indexOf(Math.min(...a[3].slice(0, 5)));
    const pivotRow = a[3][k] < 0 ? chooseRow(k) : -1;
    const description =
      pivotRow < 0
        ? "Соңғы кесте"
        : names[k] + " кіреді, " + basis[pivotRow] + " шығады";
    return (
      '<div class="simplex-table"><b>' +
      ++tableNumber +
      "-кесте · " +
      description +
      "</b>" +
      grid(
        names,
        a.map((r, i) => [
          i === pivotRow ? '<b class="enter">→ ' + basis[i] + "</b>" : basis[i],
          fraction(r[5]),
          ...r.slice(0, 5).map((v, j) => {
            if (pivotRow < 0 || (j !== k && i !== pivotRow)) return fraction(v);
            const cls = j === k && i === pivotRow ? "pivot" : "enter";
            return '<b class="' + cls + '">' + fraction(v) + "</b>";
          }),
          i === 3
            ? "max"
            : a[3][k] >= 0
              ? "—"
              : r[k] > 0
                ? fraction(r[5] / r[k])
                : "∞",
        ]),
        '<tr><th rowspan="2">Базис</th><th rowspan="2">Бос<br>мүше</th><th colspan="5">Айнымалылар</th><th rowspan="2">Бағалау<br>қатынасы</th></tr>',
      ) +
      "</div>"
    );
  }
  function chooseRow(k) {
    const ratios = a
      .slice(0, 3)
      .map((r) => (r[k] > 0 ? r[5] / r[k] : Infinity));
    return ratios.indexOf(Math.min(...ratios));
  }
  const steps = [
    (id === 34
      ? "Үш ≤ шартына ретімен x₃, x₄, x₅ қалдығын қос. $\\begin{cases}4x_1+3x_2+x_3=12\\\\4x_1+x_2+x_4=8\\\\4x_1-x_2+x_5=8\\end{cases}$ $x_j\\ge0,\\quad j=1,\\ldots,5.$ "
      : "Соңғы үш баған бірлік матрица құрайды. ") +
      "x₁=x₂=0 деп ал. Базистік шамалар бос мүшелерге тең. Кестенің соңғы жолына мақсатты жаз. Теріс коэффициенттердің модулі ең үлкені шешуші бағанды көрсетеді. Көк фонда шешуші элемент белгіленген. " +
      (id === 34
        ? "$z-3x_1-2x_2=0$ Кестеде F әрпі z функциясын білдіреді."
        : "$F-x_1+x_2=0$") +
      show(),
  ];
  const basicPlan = () => names.map((n) => a[basis.indexOf(n)]?.[5] ?? 0);
  const readPlan = () =>
    "<p>Базистегі " +
    basis.slice(0, 3).join(", ") +
    " шамаларын бос мүшелерден оқы. Қалғандары нөл. $X=(" +
    basicPlan().map(fraction).join(", ") +
    "),\\quad F=" +
    fraction(a[3][5]) +
    ".$</p>";
  steps[0] += readPlan();
  while (a[3].some((x, j) => j < 5 && x < 0)) {
    const k = a[3].indexOf(Math.min(...a[3].slice(0, 5)));
    const ratios = a
      .slice(0, 3)
      .map((r) => (r[k] > 0 ? r[5] / r[k] : Infinity));
    const i = chooseRow(k),
      pivot = a[i][k];
    const tied = ratios.filter((v) => v === ratios[i]).length > 1;
    steps.push(
      "<strong>Шешуші баған мен жол</strong><br>Мақсат жолындағы бағалар (" +
        a[3].slice(0, 5).map(fraction).join(", ") +
        "). Ең терісін аламыз. ∞ тұрған жолдар өсуді шектемейді. Мақсат жолында " +
        names[k] +
        " коэффициенті " +
        fraction(a[3][k]) +
        ". Оны базиске енгіземіз. Оң бөлімдер үшін b-ны баған элементіне бөл. " +
        ratios
          .map(
            (v, j) =>
              basis[j] +
              (isFinite(v)
                ? " → " +
                  fraction(a[j][5]) +
                  " ÷ (" +
                  fraction(a[j][k]) +
                  ") = " +
                  fraction(v)
                : " → бөлім оң емес"),
          )
          .join(", ") +
        ". " +
        (tied
          ? "§2.3, 50-бет бойынша тең минимумдардың кез келгенін алуға болады. Мұнда екінші жолды аламыз. Үшінші жолдың бос мүшесі нөл болады, бұл өзгешеленген базис (§2.2.2). "
          : "Ең кіші ақырлы қатынасты таңда. ") +
        basis[i] +
        " шығады. Шешуші элемент " +
        fraction(pivot) +
        ".",
    );
    const before = a.map((r) => r.slice());
    a[i] = a[i].map((x) => x / pivot);
    basis[i] = names[k];
    let ops = [
      "R" +
        (i + 1) +
        " ← R" +
        (i + 1) +
        " / " +
        fraction(pivot) +
        " = (" +
        [a[i][5], ...a[i].slice(0, 5)].map(fraction).join(", ") +
        ")",
    ];
    a.forEach((r, j) => {
      if (j === i || !r[k]) return;
      const m = r[k],
        label = j === 3 ? "F" : "R" + (j + 1);
      a[j] = r.map((x, l) => x - m * a[i][l]);
      ops.push(
        label + " ← " + label + " − (" + fraction(m) + ") × R" + (i + 1),
      );
    });
    const calculations = before
      .map((r, j) => {
        const cells = [5, 0, 1, 2, 3, 4].map((l) => {
          const operation =
            j === i
              ? fraction(r[l]) + " ÷ (" + fraction(pivot) + ")"
              : fraction(r[l]) +
                " − (" +
                fraction(r[k]) +
                ") · (" +
                fraction(a[i][l]) +
                ")";
          return [l === 5 ? "b" : names[l], operation, fraction(a[j][l])];
        });
        return (
          "<details><summary>" +
          (j === 3 ? "F" : "R" + (j + 1)) +
          " · " +
          basis[j] +
          "</summary>" +
          grid(["Баған", "Амал", "Нәтиже"], cells) +
          "</details>"
        );
      })
      .join("");
    steps.push(
      "<strong>Кестені қайта есептеу</strong><br>§2.3, 50-бет. Шешуші элементті бірге айналдыр. Тіктөртбұрыш ережесі бойынша әр жаңа элемент ескі мәннен шешуші баған элементі мен жаңа шешуші жол элементінің көбейтіндісін шегеру арқылы табылады.<br>$a^{\\prime}_{ij}=a_{ij}-\\frac{a_{is}a_{qj}}{a_{qs}}$ Мұнда q — шешуші жол, s — шешуші баған. R жолында алдымен бос мүше жазылған.<br>" +
        ops.join("<br>") +
        "<p>Жолды бөлген соң шешуші бағанның өзге элементтерін нөлге келтіреміз. Мысалы, F жолының бос мүшесі " +
        fraction(before[3][5]) +
        " − (" +
        fraction(before[3][k]) +
        ") · (" +
        fraction(a[i][5]) +
        ") = " +
        fraction(a[3][5]) +
        ". Мақсат мәні " +
        fraction(a[3][5] - before[3][5]) +
        " шамасына өсті.</p>" +
        show() +
        readPlan() +
        "<small>Кез келген жолды ашып, әр ұяшықтың есебін тексер.</small>" +
        calculations,
    );
  }
  const x = basicPlan();
  steps.push(
    "<strong>Жоспардың жарамдылығы және тиімділігі</strong><br>Мақсат жолында теріс баға қалмады. Базистен тыс шамалар нөл. Толық жоспар (" +
      x.map(fraction).join(", ") +
      "). " +
      (id === 33
        ? "−8+1+9=2, 4−2=2, 4+1=5. F=4−1=3."
        : "6+6=12, 6+2=8, 6−2+4=8. $z_{\\max}=3\\cdot\\frac32+2\\cdot2=\\frac{17}{2}=8.5.$"),
  );
  return steps;
}

// Базис — жолдар мен бағандарды байланыстыратын ағаш.
function transport(id, least = false, extra = 0) {
  const data = freight[id - 36].map((r) => r.slice()),
    b = data.pop(),
    a = data.pop(),
    c = data;
  a[0] += extra;
  b[0] += extra;
  const d = sum(a) - sum(b),
    steps = [
      "<strong>Баланс шарты</strong><br>Қор " +
        a.join("+") +
        " = " +
        sum(a) +
        ". Сұраныс " +
        b.join("+") +
        " = " +
        sum(b) +
        ". " +
        (d
          ? "Айырма " +
            Math.abs(d) +
            ". §4.7, 108-бет. Нөлдік тарифпен жалған " +
            (d > 0
              ? "соңғы баған қос. Ол артылған қор."
              : "соңғы жол қос. Ол жетіспейтін жүк.")
          : "Баланс сақталған."),
    ];
  if (d > 0) {
    b.push(d);
    c.forEach((r) => r.push(0));
  }
  if (d < 0) {
    a.push(-d);
    c.push(b.map(() => 0));
  }
  const m = a.length,
    n = b.length,
    cost = c.flat(),
    x = cost.map(() => 0),
    basis = new Set(),
    s = a.slice(),
    t = b.slice();
  const row = (k) => Math.floor(k / n),
    col = (k) => k % n,
    cell = (k) => "(" + [row(k) + 1, col(k) + 1].join(",") + ")";
  const matrix = (v) => a.map((_, i) => v.slice(i * n, i * n + n));
  const total = () => sum(x.map((v, k) => v * cost[k]));
  const plan = () =>
    freightTable(c, a, b, x, basis) +
    "Z = " +
    x
      .map((v, k) => (v ? v + "·" + cost[k] : ""))
      .filter(Boolean)
      .join(" + ") +
    " = " +
    total();
  if (d)
    steps.push(
      "Жабық модель. Соңғы баған — қоймада қалатын жүк. Оның сұранысы " +
        d +
        ", барлық тарифі нөл." +
        shipment(c, a, b),
    );
  const order = cost.map((_, k) => k);
  // §4.7, 109–110-б. Жалған қатысушыға тек қалдық жіберіледі.
  const dummy = (k) => (d > 0 ? col(k) === n - 1 : d < 0 && row(k) === m - 1);
  const capacity = (k) => Math.min(s[row(k)], t[col(k)]);
  const moves = [],
    placements = [];
  const firstRule = least
    ? "Ең кіші нақты тарифті таңда. Бірнешеу болса, ең көп жүк жіберуге болатынын ал."
    : "Жабылмаған ең жоғарғы жол мен ең сол жақ бағанның қиылысынан баста.";

  const pending = order.slice();
  while (pending.length) {
    // 4.2-мысал, 79-б. Әр тасымалдан кейін қалған жүк мөлшері өзгереді.
    if (least)
      pending.sort(
        (i, j) =>
          Number(dummy(i)) - Number(dummy(j)) ||
          cost[i] - cost[j] ||
          capacity(j) - capacity(i) ||
          i - j,
      );
    const k = pending.shift();
    const i = row(k),
      j = col(k);
    if (!s[i] || !t[j]) continue;
    x[k] = Math.min(s[i], t[j]);
    basis.add(k);
    moves.push([
      cell(k),
      cost[k],
      "min(" + s[i] + ", " + t[j] + ") = " + x[k],
      s[i] - x[k],
      t[j] - x[k],
    ]);
    s[i] -= x[k];
    t[j] -= x[k];
    const why = dummy(k)
      ? "Нақты сұраныс өтелді. Қалдықты жалған бағанға жаз."
      : firstRule;
    const after = [
      !s[i] ? "A" + (i + 1) + " жолы" : "",
      !t[j] ? "B" + (j + 1) + " бағаны" : "",
    ]
      .filter(Boolean)
      .join(" және ");
    placements.push(
      "<details><summary>" +
        moves.length +
        ". " +
        cell(k) +
        " · " +
        x[k] +
        " бірлік</summary>" +
        why +
        "<br>Тариф " +
        cost[k] +
        ". Жүк " +
        moves.at(-1)[2] +
        ". " +
        after +
        " жабылады." +
        freightTable(c, a, b, x, basis, k) +
        "Қор қалдығы (" +
        s.join(", ") +
        "). Сұраныс қалдығы (" +
        t.join(", ") +
        "). Аралық құн " +
        total() +
        ".</details>",
    );
  }
  function path(start, end, prev = -1) {
    if (start === end) return [];
    for (const k of basis) {
      if (k === prev) continue;
      const i = row(k),
        j = m + col(k);
      if (start !== i && start !== j) continue;
      const rest = path(start === i ? j : i, end, k);
      if (rest) return [k, ...rest];
    }
  }
  for (const k of order) if (!path(row(k), m + col(k))) basis.add(k);
  const initial = total();
  steps.push(
    (least
      ? "§4.3.2. Ең арзан ашық торды таңда. Тарифтер тең болса, 4.2-мысалдағыдай көбірек жүк жіберетін торды ал. Мөлшері де тең болса, жол ретімен таңда." +
        (d
          ? " 4.7-мысалдағыдай алдымен нақты тұтынушыларды қамтамасыз ет. Қалған қорды соңында жалған бағанға жаз."
          : "")
      : "Солтүстік-батыс бұрыштан, яғни жоғарғы сол жақтан баста.") +
      " Әр жолы азын жіберіп екі қалдықтан да шегер. Қор таусылса жолды, сұраныс бітсе бағанды жап.<br>" +
      grid(["Тор", "Тариф", "Жүк", "Қор қалдығы", "Сұраныс қалдығы"], moves) +
      "<b>Кестені тор бойынша толтыру</b><br><small>Тордың жоғарғы саны — бірлік тариф, төменгісі — жүк. Жаңа тор көкпен белгіленген. Шеткі сандар бастапқы қор мен сұранысты көрсетеді.</small>" +
      placements.join(""),
  );
  steps.push(
    "Алғашқы жоспар. Әр жолдың қосындысы қорға, әр бағанның қосындысы сұранысқа тең. Тәуелсіз базиске m+n−1 = " +
      (m + n - 1) +
      " тор керек. Қажет болса цикл құрмайтын нөлдік тор (*) қосамыз." +
      (basis.size > moves.length
        ? " Нөлдік базис торы " +
          [...basis]
            .filter((k) => x[k] === 0)
            .map(cell)
            .join(", ") +
          ". Бұл торлар бұрын байланыспаған жол мен бағанды қосады."
        : "") +
      plan(),
  );
  for (let iteration = 0; iteration < 40; iteration++) {
    let delta;
    if (least) {
      const calculations = [];
      delta = cost.map((value, k) => {
        if (basis.has(k)) return 0;
        const cycle = [k, ...path(row(k), m + col(k))];
        const change = sum(cycle.map((l, j) => (j % 2 ? -cost[l] : cost[l])));
        calculations.push(
          "<details><summary>" +
            cell(k) +
            " · β = " +
            change +
            "</summary>" +
            freightCycle(cycle, x, n, "Циклдегі жүк") +
            cycle.map((l, j) => (j % 2 ? "−" : "+") + cell(l)).join(" ") +
            " → " +
            cycle.map((l, j) => (j % 2 ? "−" : "+") + cost[l]).join("") +
            " = " +
            change +
            "</details>",
        );
        return change;
      });
      steps.push(
        "<strong>" +
          (iteration + 1) +
          "-тексеру · Үлестірімділік әдісі</strong><br>§4.4, 86–87-беттердегі 1-ереже. Әр бос тордан цикл салып, β бағасын тарифтерді кезекпен қосып, шегеріп есепте. §4.5 бойынша теріс баға барда жоспарды жақсарт. Жұлдызша базистік торды белгілейді." +
          grid(
            ["β", ...b.map((_, j) => "B" + (j + 1))],
            matrix(delta.map((v, k) => (basis.has(k) ? "0*" : v))).map(
              (r, i) => ["A" + (i + 1), ...r],
            ),
          ) +
          "<details><summary>Барлық цикл мен бағаны ашу</summary>" +
          calculations.join("") +
          "</details>",
      );
    } else {
      const u = [0],
        v = [],
        log = [];
      for (let r = 0; r < m + n; r++)
        for (const k of basis) {
          const i = row(k),
            j = col(k);
          if (u[i] != null && v[j] == null) {
            v[j] = cost[k] - u[i];
            log.push("v" + (j + 1) + "=" + cost[k] + "−(" + u[i] + ")=" + v[j]);
          }
          if (v[j] != null && u[i] == null) {
            u[i] = cost[k] - v[j];
            log.push("u" + (i + 1) + "=" + cost[k] + "−(" + v[j] + ")=" + u[i]);
          }
        }
      delta = cost.map((z, k) => z - u[row(k)] - v[col(k)]);
      steps.push(
        "<strong>" +
          (iteration + 1) +
          "-тексеру · Потенциалдар әдісі</strong><br>§4.6. Базисте $u_i+v_j=c_{ij}.$ Бір потенциал еркін болғандықтан u₁=0 деп бекіт.<br>" +
          grid(
            ["Базистік тор", "Теңдеу"],
            [...basis].map((l) => [
              cell(l),
              "u" + (row(l) + 1) + " + v" + (col(l) + 1) + " = " + cost[l],
            ]),
          ) +
          "Белгілі потенциалды теңдеудің оң жағына өткізіп, келесі белгісізді тап.<br>" +
          log.join("<br>") +
          ".<br>Әр бос тордың бағасы $\\Delta c_{ij}=c_{ij}-(u_i+v_j).$ Жолдар мен бағандарда потенциалдар берілген.<details><summary>Бос торлардың бағасын есептеу</summary>" +
          cost
            .map((z, k) =>
              basis.has(k)
                ? ""
                : cell(k) +
                  " → " +
                  z +
                  " − (" +
                  u[row(k)] +
                  ") − (" +
                  v[col(k)] +
                  ") = " +
                  delta[k] +
                  "<br>",
            )
            .join("") +
          "</details>" +
          grid(
            ["u / v", ...v.map((val, j) => "B" + (j + 1) + " · " + val)],
            matrix(delta).map((r, i) => [
              "A" + (i + 1) + " · " + u[i],
              ...r.map((val, j) => (basis.has(i * n + j) ? "0*" : val)),
            ]),
          ) +
          "<small>Жұлдызша базистік торды білдіреді. Бос торда да баға нөл болуы мүмкін.</small>",
      );
    }
    const k = delta.indexOf(Math.min(...delta));
    if (delta[k] >= 0) {
      steps.push(
        "Теріс баға жоқ. Соңғы жоспар тиімді. Жол мен баған қосындыларын шартпен салыстыр. " +
          (least
            ? "§4.5 бойынша кез келген бос тор циклі шығынды азайтпайды."
            : "§4.6, (4.7)–(4.8) бойынша базистік торларда баға нөл, бос торларда теріс емес.") +
          plan() +
          "<br>Жолдар бойынша нақты қосындылар — " +
          matrix(x).map(sum).join(", ") +
          ". Бағандар бойынша — " +
          b.map((_, j) => sum(x.filter((_, k) => col(k) === j))).join(", ") +
          ".<br>ΔZ = " +
          total() +
          " − " +
          initial +
          " = " +
          (total() - initial) +
          "." +
          (d > 0
            ? " Соңғы бағандағы " +
              d +
              " бірлік тасымалданбайды. Қалған қор — " +
              matrix(x)
                .map((r, i) => "A" + (i + 1) + " (" + r[n - 1] + ")")
                .join(", ") +
              "."
            : ""),
      );
      return { steps, total: total(), plan: x, a, b, cost };
    }
    const cycle = [k, ...path(row(k), m + col(k))],
      minus = cycle.filter((_, j) => j % 2),
      theta = Math.min(...minus.map((l) => x[l])),
      old = total();
    const explanation =
      "<strong>Қайта есептеу циклі</strong><br>Ең теріс баға " +
      delta[k] +
      ". Бір бірлікті осы циклмен жылжытсақ, құн " +
      -delta[k] +
      " бірлікке азаяды. " +
      cell(k) +
      " торынан бастап, жол мен бағанды кезектестіріп цикл құр. " +
      cycle.map((l, j) => (j % 2 ? "−" : "+") + cell(l)).join(" ") +
      " → " +
      cell(k) +
      ". Тарифтерді сол таңбалармен қос. " +
      cycle.map((l, j) => (j % 2 ? "−" : "+") + cost[l]).join("") +
      " = " +
      delta[k] +
      ". Минус орындардан θ=min(" +
      minus.map((l) => x[l]).join(", ") +
      ") = " +
      theta +
      " ал. Плюс орындарға сонша қос. Әр жол мен бағанның жалпы жүгі өзгермейді.";
    const leaving = minus.find((l) => x[l] === theta);
    const updates = cycle.map((l, j) => [
      cell(l),
      x[l],
      (j % 2 ? "−" : "+") + theta,
      x[l] + (j % 2 ? -theta : theta),
    ]);
    const beforeCycle = freightCycle(cycle, x, n, "Ескі контур");
    basis.add(k);
    basis.delete(leaving);
    cycle.forEach((l, j) => (x[l] += j % 2 ? -theta : theta));
    steps.push(
      explanation +
        '<div class="cycle-pair">' +
        beforeCycle +
        freightCycle(cycle, x, n, "Жаңа контур", false) +
        "</div>" +
        "Бұрыштағы таңба жүктің қалай өзгеретінін көрсетеді. Жүк теріс болмайтындықтан, θ минус белгісі бар торлардағы ең аз жүкке тең." +
        grid(["Тор", "Бұрын", "Өзгеріс", "Енді"], updates) +
        cell(k) +
        " базиске кіреді, " +
        cell(leaving) +
        " шығады. " +
        (theta === 0
          ? "Нөлдік тасымалдау кезінде жоспар сақталады, базис өзгереді (§4.5, 95–96-б.). "
          : "") +
        "Жаңа құн " +
        old +
        " + " +
        theta +
        "·(" +
        delta[k] +
        ") = " +
        total() +
        "." +
        plan(),
    );
  }
  throw Error("Базис тексерілмеді");
}

function graph(id, parameter) {
  const lp = id < 33,
    limit = id === 31 ? 10 : id === 32 ? 8 : 1;
  const lines = {
    31: [
      [
        [2, 0],
        [10, 8],
      ],
      [
        [0, 2],
        [10, 7],
      ],
      [
        [0, 4],
        [4, 0],
      ],
    ],
    32: [
      [
        [0, 19 / 3],
        [8, 1],
      ],
      [
        [2.5, 8],
        [6.5, 0],
      ],
      [
        [0, 5],
        [8, 5],
      ],
      [
        [6, 0],
        [6, 8],
      ],
    ],
    44: [
      [
        [0, 5],
        [1, 1],
      ],
      [
        [0, 3],
        [1, 2],
      ],
      [
        [0, 5],
        [1, 3],
      ],
      [
        [0, 1],
        [1, 2],
      ],
    ],
    45: [
      [
        [0, 6],
        [1, 3],
      ],
      [
        [0, -2],
        [1, 5],
      ],
      [
        [0, 6],
        [1, -2],
      ],
      [
        [0, 3],
        [1, 5],
      ],
    ],
  }[id];
  const region =
    id === 31
      ? [
          [3, 1],
          [8, 6],
          [10, 7],
          [10, 0],
          [4, 0],
        ]
      : [
          [0, 0],
          [6, 0],
          [6, 1],
          [5, 3],
          [2, 5],
          [0, 5],
        ];
  const xScale = lp ? 336 / limit : 340;
  const yScale = lp ? xScale : 36;
  const top = lp ? limit : 6,
    bottom = id === 31 || id === 45 ? -2 : 0;
  const X = (x) => 42 + xScale * x,
    Y = (y) => 32 + yScale * (top - y);
  const point = ([x, y]) => X(x) + "," + Y(y);
  const path = (points, color, width = 2, dashed = false) =>
    '<polyline points="' +
    points.map(point).join(" ") +
    '" fill="none" stroke="' +
    color +
    '" stroke-width="' +
    width +
    '" ' +
    (dashed ? 'stroke-dasharray="5 5"' : "") +
    " />";
  const label = (x, y, text, offsetX = 7, offsetY = -7) =>
    '<text x="' +
    (X(x) + offsetX) +
    '" y="' +
    (Y(y) + offsetY) +
    '">' +
    text +
    "</text>";
  const dot = (x, y, name, dx, dy) =>
    '<circle cx="' +
    X(x) +
    '" cy="' +
    Y(y) +
    '" r="4" fill="currentColor"/>' +
    label(x, y, name, dx, dy);
  const gridColor = "#94a3b847";
  const description = lp
    ? "Жарамды облыс, оның төбелері мен деңгей түзулері"
    : "Ойынның төменгі және жоғарғы орайжанауыштары";
  let svg =
    '<svg class="graph" role="img" aria-label="' +
    description +
    '" viewBox="0 0 422 ' +
    (Y(bottom) + 40) +
    '" fill="currentColor" font-size="14">';
  for (let j = 0; j <= (lp ? limit : 5); j++) {
    const x = lp ? j : j / 5;
    svg +=
      path(
        [
          [x, bottom],
          [x, top],
        ],
        gridColor,
        1,
      ) + label(x, bottom, fmt(x), lp ? -4 : -9, 21);
  }
  for (let y = bottom; y <= top; y++) {
    svg +=
      path(
        [
          [0, y],
          [limit, y],
        ],
        gridColor,
        1,
      ) + label(0, y, y, -26, 5);
  }
  if (lp)
    svg +=
      '<polygon fill="#26b49540" points="' +
      region.map(point).join(" ") +
      '"/>';
  svg +=
    path(
      [
        [0, bottom],
        [0, top],
      ],
      "currentColor",
      1.3,
    ) +
    path(
      [
        [0, 0],
        [limit, 0],
      ],
      "currentColor",
      1.3,
    );
  svg +=
    label(0, top, lp ? "x₂" : "v", -5, -12) +
    label(limit, 0, lp ? "x₁" : "p,q", 10, 4);
  lines.forEach((pair, i) => {
    svg += path(pair, ["#3573ed", "#ed923b", "#956ae1", "#14a385"][i]);
  });
  if (lp) {
    const [c1, c2] = id === 31 ? [3, -2] : [7, 5];
    const selected = parameter ?? (id === 31 ? 7 : 50);
    for (const k of [...(id === 31 ? [1, 7, 13] : [20, 35, 50]), selected]) {
      const x1 = Math.max(0, Math.min(k / c1, (k - top * c2) / c1));
      const x2 = Math.min(limit, Math.max(k / c1, (k - top * c2) / c1));
      const contact = k === selected;
      svg += path(
        [
          [x1, (k - c1 * x1) / c2],
          [x2, (k - c1 * x2) / c2],
        ],
        contact ? "#e14a60" : "#8697b8",
        contact ? 3 : 1.5,
        !contact,
      );
    }
    const angle = (-Math.atan2(c2, c1) * 180) / Math.PI;
    svg +=
      path(
        [
          [0, 0],
          [c1, c2],
        ],
        "currentColor",
        2,
      ) +
      '<path transform="translate(' +
      point([c1, c2]) +
      ") rotate(" +
      angle +
      ')" d="M0 0 L-12 -5 L-12 5Z"/>' +
      label(c1, c2, "c", 7, 1);
    if (id === 31) {
      svg +=
        dot(3, 1, "A", -19, 0) +
        dot(4, 0, "B", 6, -8) +
        dot(8, 6, "C", -5, -12) +
        label(10, 3, "→", -15, 0) +
        label(9.5, 7.5, "I", 0, -9) +
        label(9.7, 6.85, "II", -3, 17) +
        label(1, 3, "III", -20, -5);
    } else {
      svg +=
        dot(0, 0, "O", 7, -8) +
        dot(0, 5, "A") +
        dot(2, 5, "B", -9, -12) +
        dot(5, 3, "C", 6, -12) +
        dot(6, 1, "D") +
        dot(6, 0, "E", 6, -9) +
        label(7.6, 1.27, "I", 2, -10) +
        label(2.8, 7.4, "II", 6, 3) +
        label(7.2, 5, "III", 0, -8) +
        label(6, 7.5, "IV", 6, 0);
    }
  } else {
    svg += path(
      [
        [1, bottom],
        [1, top],
      ],
      "currentColor",
      1.35,
    );
    const saddle = id === 44;
    svg += path(
      saddle
        ? [
            [0, 3],
            [2 / 3, 7 / 3],
            [1, 1],
          ]
        : [
            [0, -2],
            [0.8, 3.6],
            [1, 3],
          ],
      "#0aa783",
      4,
    );
    svg += path(
      saddle
        ? [
            [0, 5],
            [1, 3],
          ]
        : [
            [0, 6],
            [0.3, 3.6],
            [1, 5],
          ],
      "#e65170",
      4,
    );
    const [p, q, v] = saddle ? [0, 1, 3] : [0.8, 0.3, 3.6];
    svg += path(
      [
        [0, v],
        [1, v],
      ],
      "currentColor",
      1,
      true,
    );
    if (!saddle) {
      svg +=
        path(
          [
            [p, 0],
            [p, v],
          ],
          "currentColor",
          1,
          true,
        ) +
        path(
          [
            [q, 0],
            [q, v],
          ],
          "currentColor",
          1,
          true,
        ) +
        label(q, 0, "0.3", -10, 17) +
        label(0, v, "3.6", -29, 3);
    }
    if (parameter != null) {
      const h = lines.map(([[, a], [, b]]) => a + (b - a) * parameter);
      svg += path(
        [
          [parameter, bottom],
          [parameter, top],
        ],
        "var(--blue)",
        1.6,
        true,
      );
      for (const y of [Math.min(h[0], h[1]), Math.max(h[2], h[3])])
        svg +=
          '<circle cx="' +
          X(parameter) +
          '" cy="' +
          Y(y) +
          '" r="5" fill="var(--panel)" stroke="var(--blue)" stroke-width="2"/>';
    }
    svg += dot(p, v, "N", 9, -10) + dot(q, v, "M", -20, -10);
  }
  return svg + "</svg>";
}
