/* NESIP v1.0.0 frontend — Server + GitHub Pages Local Backend */
const TOKEN_KEY = 'nesip_token_v1';

const INCOME_CATS = [
  'Жалақы', 'Бизнес', 'Фриланс', 'Сыйлық', 'Дивиденд', 'Жалдау', 'Қайтарым', 'Басқа кіріс'
];

const EXPENSE_CATS = [
  'Тамақ', 'Көлік', 'Коммуналдық', 'Киім', 'Денсаулық', 'Оқу',
  'Ойын-сауық', 'Садақа / Қайырымдылық', 'Бөліп төлеу', 'Басқа шығыс'
];

const DEFAULT_VAULT = {
  balanceBase: 1120400,
  transactions: [
    { id: 101, title: 'Айлық жалақы', category: 'Жалақы', date: '2026-12-12', type: 'income', amount: 285000 },
    { id: 102, title: 'Азық-түлік', category: 'Тамақ', date: '2026-12-13', type: 'expense', amount: 18400 },
    { id: 103, title: 'Жол ақысы', category: 'Көлік', date: '2026-12-13', type: 'expense', amount: 3500 },
    { id: 104, title: 'Фриланс жобасы', category: 'Фриланс', date: '2026-12-14', type: 'income', amount: 45000 },
    { id: 105, title: 'Кітап', category: 'Оқу', date: '2026-12-14', type: 'expense', amount: 6500 },
    { id: 106, title: 'Садақа', category: 'Садақа / Қайырымдылық', date: '2026-12-14', type: 'expense', amount: 2000 }
  ],
  goals: [
    { id: 'cushion', title: 'Қауіпсіздік жастығы', current: 390000, target: 500000, monthsLeft: 3 },
    { id: 'deposit', title: 'Депозит / Жинақ', current: 650000, target: 1000000, monthsLeft: 12 }
  ],
  debts: [
    { id: 201, who: 'Асқар аға', amount: 80000, dueDate: '2026-12-25', note: 'Көмек қарызы', paid: false }
  ],
  installments: [
    { id: 301, title: 'Телефон бөліп төлеу', monthly: 28000, monthsLeft: 5 }
  ],
  envelopeLimits: { 'Тамақ': 90000, 'Көлік': 25000, 'Оқу': 30000 },
  cards: [
    { id: 401, name: 'NESIP Негізгі', last4: '4821', balance: 1420000, color: 'navy' },
    { id: 402, name: 'Жинақ картасы', last4: '9834', balance: 390000, color: 'teal' }
  ],
  challengeWeekly: 10000,
  duasFav: [],
  chat: []
};

const VIDEOS = [
  { id: 1, tag: 'БЮДЖЕТ', title: 'Жеке бюджетті нөлден бастап құру', desc: 'Кірісті бөлу, шығысты бақылау және айлық жоспар құру.', dur: '9:56', grad: 'g1', src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
  { id: 2, tag: 'ЖИНАҚ', title: 'Қауіпсіздік жастығын қалай жинау керек?', desc: 'Қордың мақсатын анықтап, тұрақты түрде ақша бөлу.', dur: '10:53', grad: 'g2', src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' },
  { id: 3, tag: 'ИНВЕСТИЦИЯ', title: 'Депозит пен инвестиция: неден бастау керек?', desc: 'Жаңадан бастаушыларға арналған қарапайым түсіндірме.', dur: '0:15', grad: 'g3', src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
  { id: 4, tag: 'ҚАРЫЗ', title: 'Бөліп төлеу мен несиеден арылу жолдары', desc: 'Қарызды жүйелеп жабу және айлық жүктемені азайту.', dur: '0:15', grad: 'g4', src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
  { id: 5, tag: 'ПСИХОЛОГИЯ', title: 'Ақшаға деген әдеттерді қалай өзгертуге болады?', desc: 'Эмоционалды шығындарды бақылау тәсілдері.', dur: '0:15', grad: 'g5', src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4' },
  { id: 6, tag: 'БИЗНЕС', title: 'Кіші бизнестің қаржылық негіздері', desc: 'Табыс пен шығынды бөлек жүргізу және өсу жоспары.', dur: '0:15', grad: 'g6', src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4' },
  { id: 7, tag: 'БЕРЕКЕ', title: 'Отбасылық бюджет пен береке теңгерімі', desc: 'Жалпы отбасылық мақсаттарды жоспарлау.', dur: '0:15', grad: 'g7', src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4' },
  { id: 8, tag: 'САУАТТЫЛЫҚ', title: 'Қаржылық тұзақтардан сақтану жолдары', desc: 'Жасырын төлемдер мен артық шығындарды анықтау.', dur: '0:15', grad: 'g8', src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' }
];

const DUAS = [
  { id: 1, cat: 'Үнемдеу', title: 'Адал нәрсемен жеткізілу дұғасы', arabic: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ', translit: 'Аллахумма-кфини би халялика ан харамика, ва агнини би фадлика амман сивак.', meaning: '«О, Аллам! Маған адал нәрсеңмен жеткізіп, арамнан сақта; Өз мәртебеңмен мені өзгелерге мұқтаж етпе».', note: 'Қарыз бен таршылық сезілгенде, таңғы-кешкі намаздан кейін оқылады.' },
  { id: 2, cat: 'Үнемдеу', title: 'Жеткіліктілік пен қанағат сұрау', arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى', translit: 'Аллахумма инни асъалука-л-худа ва-т-тука ва-л-афафа ва-л-гина.', meaning: '«О, Аллам! Мен Сенен тура жол, тақуалық, пәктік және жеткіліктілік сұраймын».', note: 'Ысыраптан сақтанып, қолда барына қанағат ету үшін оқылады.' },
  { id: 3, cat: 'Үнемдеу', title: 'Күш-қуат пен төзім сұрау', arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', translit: 'Ла хауля ва ла куввата илла биллах.', meaning: '«Күш-қуат тек Алланың қолында».', note: 'Шаршағанда, әлсіздік сезілгенде және артық шығыннан сақтану үшін айтылады.' },
  { id: 4, cat: 'Арттыру', title: 'Пайдалы білім мен таза ризық сұрау', arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا', translit: 'Аллахумма инни асъалука илман нафиан, ва ризкан тайибан, ва амалян мутакаббалян.', meaning: '«О, Аллам! Мен Сенен пайдалы білім, таза ризық және қабыл болатын амал сұраймын».', note: 'Жұмысқа, оқуға немесе жаңа кіріс бастамасына кірісер алдында оқуға қолайлы.' },
  { id: 5, cat: 'Арттыру', title: 'Ризықтың артуы мен кешірім сұрау', arabic: 'اللَّهُمَّ اغْفِرْ لِي وَارْحَمْنِي وَاهْدِنِي وَعَافِنِي وَارْزُقْنِي', translit: 'Аллахумма-гфир ли ва-рхамни ва-хдини ва-афини ва-рзукни.', meaning: '«О, Аллам! Мені кешір, маған рақым ет, тура жолға сал, саулық бер және ризық бер».', note: 'Күнделікті таңғы және кешкі уақытта оқуға болады.' },
  { id: 6, cat: 'Арттыру', title: 'Қажеттілікті Алладан сұрау (Қасас 24)', arabic: 'رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ', translit: 'Рабби инни лима анзалта илайя мин хайрин факир.', meaning: '«Раббым! Мен Сенің маған түсірген жақсылығыңа мұқтажбын».', note: 'Жаңа жұмыс, кіріс көзі немесе қажеттілік тұсында оқылады.' },
  { id: 7, cat: 'Берекелі ету', title: 'Ризыққа береке сұрау', arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ', translit: 'Аллахумма барик лана фима разактана ва кина азабан-нар.', meaning: '«О, Аллам! Бізге берген ризығыңа береке қос және бізді тозақ азабынан сақта».', note: 'Тамақтан немесе жаңа табыстан кейін шүкіршілік ретінде айтылады.' },
  { id: 8, cat: 'Берекелі ету', title: 'Дүние мен ахирет жақсылығын сұрау', arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', translit: 'Раббана атина фи-д-дунья хасанатан ва фи-л-ахирати хасанатан ва кина азабан-нар.', meaning: '«Раббымыз! Бізге дүниеде де, ахиретте де жақсылық бер және бізді тозақ азабынан сақта».', note: 'Отбасылық бюджет пен мақсаттарға ниет еткенде оқылады.' },
  { id: 9, cat: 'Қарыздан арылу', title: 'Қарыз бен қайғыдан сақтану дұғасы', arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ وَالْبُخْلِ وَالْجُبْنِ وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ', translit: 'Аллахумма инни аъузу бика мина-л-хамми ва-л-хазан, ва-л-аджзи ва-л-касал, ва-л-бухли ва-л-джубн, ва далаи-д-дайни ва галабати-р-риджал.', meaning: '«О, Аллам! Мен қайғы, уайым, әлсіздік, жалқаулық, сараңдық, қорқақтық, қарыз ауыртпалығы мен адамдардың үстемдігінен сақтануыңды сұраймын».', note: 'Қарыз ауыртпалығы сезілгенде таңғы-кешкі оқылады.' },
  { id: 10, cat: 'Қарыздан арылу', title: 'Тәуекел ету дұғасы', arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', translit: 'Хасбуналлаху ва ниъмал-вакил.', meaning: '«Бізге Алла жеткілікті, Ол — ең жақсы өкіл».', note: 'Қарыз бен ірі міндеттеме алдында Аллаға тәуекел етіп айтылады.' },
  { id: 11, cat: 'Шүкіршілік', title: 'Зікір, шүкір және әдемі құлшылыққа көмек', arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', translit: 'Аллахумма аинни ала зикрика ва шукрика ва хусни ибадатик.', meaning: '«О, Аллам! Маған Сені еске алуға, шүкір етуге және әдемі құлшылық қылуға көмектес».', note: 'Қолда бар несібеге шүкіршілік етіп оқылады.' },
  { id: 12, cat: 'Шүкіршілік', title: 'Шүкіршілік пен молшылық', arabic: 'الْحَمْدُ لِلَّهِ الَّذِي بِنِعْمَتِهِ تَتِمُّ الصَّالِحَاتُ', translit: 'Альхамду лиллахи-л-лази бинигматихи татиму-с-салихат.', meaning: '«Барлық жақсылық Өзінің нығметімен толысатын Аллаға мақтау болсын».', note: 'Жаңа табыс немесе мақсат орындалғанда шүкіршілік үшін айтылады.' }
];

const state = {
  token: null,
  user: null,
  vault: null,
  backendMode: 'local',
  ui: {
    txType: 'expense',
    learnTab: 'videos',
    duaCat: 'Барлығы',
    aiStreaming: false
  }
};

let authMode = 'login';
const $ = id => document.getElementById(id);

function fmt(n) {
  const c = (state.user && state.user.currency) || '₸';
  return c + Math.round(Number(n) || 0).toLocaleString('ru-RU');
}

const MONTHS_KK = ['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'];
function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return `${d.getDate()} ${MONTHS_KK[d.getMonth()]} ${d.getFullYear()}`;
}

function isoPlusDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function showToast(msg) {
  const t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.remove('show'), 2300);
}

/* ===== LOCAL STORAGE BACKEND FOR GITHUB PAGES ===== */
const LOCAL_USERS_KEY = 'nesip_local_users_v1';
const LOCAL_VAULT_PREFIX = 'nesip_local_vault_';

function getLocalUsers() {
  try { return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '{}'); } catch { return {}; }
}
function saveLocalUsers(u) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(u));
}
function getLocalVault(email) {
  try { return JSON.parse(localStorage.getItem(LOCAL_VAULT_PREFIX + email) || 'null'); } catch { return null; }
}
function saveLocalVault(email, data) {
  localStorage.setItem(LOCAL_VAULT_PREFIX + email, JSON.stringify(data));
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function publicUser(u) {
  if (!u) return null;
  return {
    email: u.email,
    name: u.name,
    currency: u.currency || '₸',
    aiName: u.aiName || 'Ақылбек',
    aiNamed: !!u.aiNamed,
    aiProvider: u.aiProvider || 'pollinations',
    aiKey: u.aiKey || '',
    welcomeAnim: u.welcomeAnim !== false,
    lang: u.lang || 'kk',
    avatar: u.avatar || null,
    createdAt: u.createdAt
  };
}

function localSmartAnswer(user, vault, question) {
  const txs = (vault && vault.transactions) || [];
  const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
  const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
  const balance = Number(vault?.balanceBase || 0) + income - expense;
  const q = String(question || '').toLowerCase();
  const cur = user.currency || '₸';
  const f = n => cur + Math.round(n).toLocaleString('ru-RU');

  if (q.includes('50/30') || q.includes('бюджет')) {
    return `${user.name}, табысыңыз ${f(income)} болса 50/30/20 бойынша:\n• 50% міндетті: ${f(income * 0.5)}\n• 30% қалаулар: ${f(income * 0.3)}\n• 20% жинақ: ${f(income * 0.2)}\nҚазіргі шығыныңыз ${f(expense)}.`;
  }
  if (q.includes('қарыз') || q.includes('бөліп')) {
    return `${user.name}, қарыздан шығу үшін ең кішкентай қарызды бірінші жауып, босаған айлық төлемді келесі қарызға бағыттаңыз. Қазіргі балансыңыз ${f(balance)}.`;
  }
  if (q.includes('үнем') || q.includes('7 күн')) {
    return `7 күндік жоспар:\n1. Барлық ұсақ шығынды жазыңыз.\n2. Ең үлкен санатқа лимит қойыңыз.\n3. Сыртқы тамақты 30% азайтыңыз.\n4. Қажетсіз жазылымдарды өшіріңіз.\n5. Үнемді қорға аударыңыз.`;
  }
  if (q.includes('зекет') || q.includes('садақа')) {
    const reserve = (vault?.goals || []).reduce((s, g) => s + Number(g.current || 0), 0);
    return `Жинақ қорыңыз (${f(reserve)}) бойынша жылдық зекет ≈ 2.5% = ${f(reserve * 0.025)}. Садақаны тұрақты беру берекені арттырады.`;
  }
  return `${user.name}, таза балансыңыз ${f(balance)}. Кіріс ${f(income)}, шығыс ${f(expense)}. 50/30/20 ережесі бойынша табыстың 20%-ын жинаққа бөлуге тырысыңыз.`;
}

async function fetchDirectAI(user, vault, question) {
  const txs = (vault && vault.transactions) || [];
  const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
  const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
  const balance = Number(vault?.balanceBase || 0) + income - expense;
  const system = `Сен "${user.aiName || 'Ақылбек'}" есімді қазақша сөйлейтін жеке қаржылық сауаттылық және ырыс-несібе кеңесшісісің. Пайдаланушы: ${user.name}. Баланс: ${balance}₸, кіріс: ${income}₸, шығыс: ${expense}₸. Қысқа, жылы, нақты қазақша жауап бер.`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    const r = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'openai',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: question }
        ],
        temperature: 0.6
      })
    });
    clearTimeout(timer);
    if (r.ok) {
      const d = await r.json();
      const txt = d?.choices?.[0]?.message?.content;
      if (txt && txt.trim()) return txt.trim();
    }
  } catch {}

  return localSmartAnswer(user, vault, question);
}

async function localApi(path, method, body) {
  const tokenRaw = state.token || '';
  const tokenEmail = tokenRaw.startsWith('local:') ? tokenRaw.slice(6).toLowerCase() : '';
  const users = getLocalUsers();
  const currentUser = tokenEmail ? users[tokenEmail] : null;

  if (path === '/api/auth/register' && method === 'POST') {
    const email = String(body.email || '').toLowerCase().trim();
    const password = String(body.password || '');
    const name = String(body.name || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Email дұрыс емес');
    if (password.length < 6) throw new Error('Құпия сөз кемінде 6 таңба болсын');
    if (!name) throw new Error('Атыңызды жазыңыз');
    if (users[email]) throw new Error('Бұл email тіркелген. Кіру қойындысын басыңыз.');

    const salt = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
    const passHash = await sha256Hex(salt + ':' + password);
    users[email] = {
      email, name, salt, passHash,
      createdAt: new Date().toISOString(),
      currency: '₸', aiName: 'Ақылбек', aiNamed: false,
      aiProvider: 'pollinations', aiKey: '', welcomeAnim: true, lang: 'kk', avatar: null
    };
    saveLocalUsers(users);
    return { ok: true, token: 'local:' + email, user: publicUser(users[email]), vault: null };
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const email = String(body.email || '').toLowerCase().trim();
    const password = String(body.password || '');
    const u = users[email];
    if (!u) throw new Error('Email немесе құпия сөз қате');
    const h = await sha256Hex((u.salt || '') + ':' + password);
    if (h !== u.passHash) throw new Error('Email немесе құпия сөз қате');
    return { ok: true, token: 'local:' + email, user: publicUser(u), vault: getLocalVault(email) };
  }

  if (path === '/api/auth/me' && method === 'GET') {
    if (!currentUser) throw new Error('Сессия мерзімі өтті. Қайта кіріңіз.');
    return { user: publicUser(currentUser), vault: getLocalVault(currentUser.email) };
  }

  if (path === '/api/auth/change-password' && method === 'POST') {
    if (!currentUser) throw new Error('Авторизация қажет');
    const curHash = await sha256Hex((currentUser.salt || '') + ':' + String(body.currentPassword || ''));
    if (curHash !== currentUser.passHash) throw new Error('Ағымдағы құпия сөз қате');
    const nw = String(body.newPassword || '');
    if (nw.length < 6) throw new Error('Жаңа құпия сөз кемінде 6 таңба болуы керек');
    currentUser.salt = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
    currentUser.passHash = await sha256Hex(currentUser.salt + ':' + nw);
    users[currentUser.email] = currentUser;
    saveLocalUsers(users);
    return { ok: true };
  }

  if (path === '/api/profile' && method === 'POST') {
    if (!currentUser) throw new Error('Авторизация қажет');
    const allowed = ['name', 'currency', 'aiName', 'aiNamed', 'aiProvider', 'aiKey', 'welcomeAnim', 'lang', 'avatar'];
    allowed.forEach(k => {
      if (body[k] !== undefined) {
        if (k === 'name') {
          const v = String(body[k]).trim();
          if (v) currentUser.name = v;
        } else if (k === 'welcomeAnim' || k === 'aiNamed') {
          currentUser[k] = !!body[k];
        } else {
          currentUser[k] = body[k];
        }
      }
    });
    users[currentUser.email] = currentUser;
    saveLocalUsers(users);
    return { ok: true, user: publicUser(currentUser) };
  }

  if (path === '/api/vault' && method === 'GET') {
    if (!currentUser) throw new Error('Авторизация қажет');
    return { data: getLocalVault(currentUser.email) };
  }

  if (path === '/api/vault' && method === 'POST') {
    if (!currentUser) throw new Error('Авторизация қажет');
    saveLocalVault(currentUser.email, body.data || {});
    return { ok: true, syncedAt: new Date().toISOString() };
  }

  if (path === '/api/ai/chat' && method === 'POST') {
    if (!currentUser) throw new Error('Авторизация қажет');
    const vault = getLocalVault(currentUser.email);
    const reply = await fetchDirectAI(currentUser, vault, String(body.question || ''));
    return { reply };
  }

  throw new Error('API endpoint табылмады');
}

async function api(path, opts = {}) {
  const method = (opts.method || 'GET').toUpperCase();
  let body = {};
  if (opts.body) {
    try { body = JSON.parse(opts.body); } catch {}
  }

  if (state.backendMode === 'server') {
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (state.token) headers['Authorization'] = 'Bearer ' + state.token;
    try {
      const res = await fetch(path, { ...opts, headers });
      let data = null;
      try { data = await res.json(); } catch {}
      if (!res.ok) {
        if (res.status === 404 || res.status === 405) {
          state.backendMode = 'local';
          setSyncPill('GitHub Pages • Жергілікті сақтау');
          return localApi(path, method, body);
        }
        throw new Error((data && data.error) || ('Қате ' + res.status));
      }
      return data;
    } catch (err) {
      if (err && err.name === 'TypeError') {
        state.backendMode = 'local';
        setSyncPill('GitHub Pages • Жергілікті сақтау');
        return localApi(path, method, body);
      }
      throw err;
    }
  }

  return localApi(path, method, body);
}

function mergeVault(v) {
  const d = structuredClone(DEFAULT_VAULT);
  if (!v || typeof v !== 'object') return d;
  return {
    balanceBase: typeof v.balanceBase === 'number' ? v.balanceBase : d.balanceBase,
    transactions: Array.isArray(v.transactions) ? v.transactions : d.transactions,
    goals: Array.isArray(v.goals) ? v.goals : d.goals,
    debts: Array.isArray(v.debts) ? v.debts : d.debts,
    installments: Array.isArray(v.installments) ? v.installments : d.installments,
    envelopeLimits: (v.envelopeLimits && typeof v.envelopeLimits === 'object') ? v.envelopeLimits : d.envelopeLimits,
    cards: Array.isArray(v.cards) ? v.cards : d.cards,
    challengeWeekly: typeof v.challengeWeekly === 'number' ? v.challengeWeekly : d.challengeWeekly,
    duasFav: Array.isArray(v.duasFav) ? v.duasFav : [],
    chat: Array.isArray(v.chat) ? v.chat : []
  };
}

function setSyncPill(text, isError = false) {
  const el = $('sync-status-pill');
  if (!el) return;
  el.classList.toggle('err', isError);
  el.innerHTML = `<i></i> ${text}`;
}

let saveTimer = null;
function saveVault(immediate = false) {
  if (!state.token || !state.vault) return Promise.resolve();
  const doSave = async () => {
    try {
      await api('/api/vault', { method: 'POST', body: JSON.stringify({ data: state.vault }) });
      setSyncPill(state.backendMode === 'local' ? 'GitHub Pages • Жергілікті сақтау' : 'Backend v1.0.0 • Синхрондалды');
    } catch {
      setSyncPill('Синхрондау қатесі', true);
    }
  };
  if (immediate) return doSave();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(doSave, 100);
}

/* AUTH UI */
function switchAuthTab(mode) {
  authMode = mode;
  $('tab-login').classList.toggle('active', mode === 'login');
  $('tab-register').classList.toggle('active', mode === 'register');
  $('field-name').hidden = mode !== 'register';
  $('auth-title').textContent = mode === 'register' ? 'Тіркелу' : 'Жүйеге кіру';
  $('auth-subtitle').textContent = mode === 'register'
    ? 'Жеке кабинет құрып, деректеріңізді сақтаңыз'
    : 'NESIP-пен бірге қаржыңызды саналы басқарыңыз';
  $('auth-submit-btn').textContent = mode === 'register' ? 'Тіркелу және бастау' : 'Кіру';
  $('auth-error').textContent = '';
}

function toggleAuthPass() {
  const inp = $('inp-pass');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  $('auth-error').textContent = '';
  const btn = $('auth-submit-btn');
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Күте тұрыңыз...';

  try {
    const email = $('inp-email').value.trim().toLowerCase();
    const password = $('inp-pass').value;
    const name = $('inp-name').value.trim();
    const isReg = authMode === 'register';

    const d = await api(isReg ? '/api/auth/register' : '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(isReg ? { name, email, password } : { email, password })
    });

    btn.disabled = false;
    btn.textContent = originalText;
    setSession(d.token, d.user, d.vault);
    enterAppAfterAuth();
  } catch (err) {
    btn.disabled = false;
    btn.textContent = originalText;
    $('auth-error').textContent = err.message;
  }
}

async function quickAuth(provider) {
  $('auth-error').textContent = '';
  const email = provider === 'google' ? 'google.demo@nesip.kz' : 'apple.demo@nesip.kz';
  const name = provider === 'google' ? 'Google қолданушысы' : 'Apple қолданушысы';
  const password = 'demo_pass_v1';
  try {
    let d;
    try {
      d = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    } catch {
      d = await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    }
    setSession(d.token, d.user, d.vault);
    enterAppAfterAuth();
  } catch (err) {
    $('auth-error').textContent = err.message;
  }
}

function setSession(token, user, vault) {
  state.token = token;
  localStorage.setItem(TOKEN_KEY, token);
  state.user = user;
  state.vault = vault ? mergeVault(vault) : structuredClone(DEFAULT_VAULT);
  if (!vault) saveVault(true);
  renderAll();
}

function showAuth() {
  $('auth-screen').style.display = 'grid';
  $('app-shell').classList.remove('active');
  $('welcome-screen').classList.remove('show');
  $('onboarding-modal').classList.remove('show');
}

function showShell() {
  $('auth-screen').style.display = 'none';
  $('app-shell').classList.add('active');
  navigate('home');
  renderAll();
}

function enterAppAfterAuth() {
  $('auth-screen').style.display = 'none';
  if (state.user.welcomeAnim) {
    showWelcomeOverlay(() => {
      showShell();
      maybeOnboard();
    });
  } else {
    showShell();
    maybeOnboard();
  }
}

function showWelcomeOverlay(cb) {
  const ws = $('welcome-screen');
  $('welcome-greet').textContent = `Сәлем, ${state.user.name}!`;
  ws.classList.add('show');
  const bar = $('welcome-bar');
  bar.style.animation = 'none';
  void bar.offsetWidth;
  bar.style.animation = 'wfill 1.75s linear forwards';
  clearTimeout(window.__welcomeTimer);
  window.__welcomeTimer = setTimeout(() => {
    ws.classList.remove('show');
    if (cb) cb();
  }, 1820);
}

function maybeOnboard() {
  if (!state.user.aiNamed) {
    $('onboard-ai-input').value = state.user.aiName || 'Ақылбек';
    $('onboarding-modal').classList.add('show');
  }
}

function pickAIName(el, name) {
  document.querySelectorAll('#ai-name-chips .name-chip').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
  $('onboard-ai-input').value = name;
}

async function saveOnboardAIName() {
  const val = $('onboard-ai-input').value.trim() || 'Ақылбек';
  try {
    const d = await api('/api/profile', {
      method: 'POST',
      body: JSON.stringify({ aiName: val, aiNamed: true })
    });
    state.user = d.user;
    $('onboarding-modal').classList.remove('show');
    renderAll();
    showToast(`Кеңесшіңіз енді — ${val}!`);
  } catch (e) {
    showToast(e.message);
  }
}

function logout() {
  localStorage.removeItem(TOKEN_KEY);
  state.token = null;
  state.user = null;
  state.vault = null;
  showAuth();
  showToast('Жүйеден шықтыңыз');
}

/* NAVIGATION */
const VIEW_TITLES = {
  home: 'Басты бет',
  finance: 'Ырыс-несібемді қолға алу',
  goals: 'Мақсаттар мен қор',
  cards: 'Карточкалар мен шоттар',
  ai: 'ЖИ кеңес',
  learn: 'Ақылыңа ақыл қос',
  settings: 'Баптаулар'
};

function navigate(view) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  document.querySelectorAll('.nav-btn,.mnav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  $('bc-title').textContent = VIEW_TITLES[view] || 'NESIP';
  if (view === 'home') renderHome();
  if (view === 'finance') renderFinance();
  if (view === 'goals') renderGoals();
  if (view === 'cards') renderCards();
  if (view === 'ai') renderAI();
  if (view === 'learn') renderLearn();
  if (view === 'settings') renderSettings();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* AVATAR */
function renderAvatarEls() {
  if (!state.user) return;
  const imgHtml = state.user.avatar
    ? `<img src="${state.user.avatar}" alt="avatar">`
    : escapeHtml((state.user.name || 'А').trim().slice(0, 1).toUpperCase());

  const tb = $('tb-avatar');
  if (tb) tb.innerHTML = imgHtml;
  const prev = $('set-avatar-preview');
  if (prev) prev.innerHTML = imgHtml;
  const nameEl = $('tb-name');
  if (nameEl) nameEl.textContent = state.user.name;
}

function handleAvatarUpload(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 200;
      canvas.height = 200;
      const ctx = canvas.getContext('2d');
      const m = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 200, 200);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      try {
        const d = await api('/api/profile', {
          method: 'POST',
          body: JSON.stringify({ avatar: dataUrl })
        });
        state.user = d.user;
        renderAvatarEls();
        showToast('Аватар жаңартылды');
      } catch (err) {
        showToast(err.message);
      }
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}

async function removeAvatar() {
  try {
    const d = await api('/api/profile', {
      method: 'POST',
      body: JSON.stringify({ avatar: null })
    });
    state.user = d.user;
    renderAvatarEls();
    showToast('Аватар өшірілді');
  } catch (e) {
    showToast(e.message);
  }
}

/* PROFILE & SETTINGS */
async function patchProfile(patch) {
  const d = await api('/api/profile', { method: 'POST', body: JSON.stringify(patch) });
  state.user = d.user;
  return d.user;
}

async function saveProfile() {
  const name = $('set-name').value.trim();
  const currency = $('set-currency').value;
  if (!name) return showToast('Атыңызды жазыңыз');
  try {
    await patchProfile({ name, currency });
    renderAll();
    renderSettings();
    showToast('Профиль сақталды');
  } catch (e) {
    showToast(e.message);
  }
}

async function changePassword(e) {
  e.preventDefault();
  const cur = $('pass-current').value;
  const nw = $('pass-new').value;
  const conf = $('pass-confirm').value;
  if (nw.length < 6) return showToast('Жаңа құпия сөз кемінде 6 таңба болсын');
  if (nw !== conf) return showToast('Жаңа құпия сөздер сәйкес келмейді');
  try {
    await api('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword: cur, newPassword: nw })
    });
    e.target.reset();
    showToast('Құпия сөз сәтті өзгертілді');
  } catch (err) {
    showToast(err.message);
  }
}

async function saveAISettings(e) {
  e.preventDefault();
  const aiName = $('set-ai-name').value.trim() || 'Ақылбек';
  const aiProvider = $('set-ai-provider').value;
  const aiKey = $('set-ai-key').value.trim();
  try {
    await patchProfile({ aiName, aiProvider, aiKey, aiNamed: true });
    renderAll();
    renderSettings();
    showToast('ЖИ баптауы сақталды');
  } catch (err) {
    showToast(err.message);
  }
}

async function toggleWelcomeAnim(checked) {
  try {
    await patchProfile({ welcomeAnim: checked });
    showToast(checked ? 'Сәлемдесу анимациясы қосылды' : 'Сәлемдесу анимациясы өшірілді');
  } catch (e) {
    $('set-welcome-anim').checked = !checked;
    showToast(e.message);
  }
}

function renderSettings() {
  if (!state.user) return;
  $('set-name').value = state.user.name || '';
  $('set-email').value = state.user.email || '';
  $('set-currency').value = state.user.currency || '₸';
  $('set-ai-name').value = state.user.aiName || 'Ақылбек';
  $('set-ai-provider').value = state.user.aiProvider || 'pollinations';
  $('set-ai-key').value = state.user.aiKey || '';
  $('set-welcome-anim').checked = !!state.user.welcomeAnim;
  $('backend-info-text').textContent = state.backendMode === 'local'
    ? 'GitHub Pages режимі: деректер осы браузерде (localStorage) сақталады'
    : 'Server JSON DB + scrypt + AI прокси белсенді';
  renderAvatarEls();
}

function replayWelcome() {
  if (!state.user) return;
  showWelcomeOverlay(() => showToast('Қайта қош келдіңіз!'));
}

function exportBackupJSON() {
  const blob = new Blob([JSON.stringify({ user: state.user, vault: state.vault }, null, 2)], {
    type: 'application/json'
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'nesip_v1_backup.json';
  a.click();
  showToast('JSON бэкап жүктелді');
}

/* TOTALS */
function getTotals() {
  const v = state.vault || {};
  let income = 0, expense = 0, byCat = {}, charity = 0, mandatoryExp = 0;
  const mandatoryCats = ['Тамақ', 'Көлік', 'Коммуналдық', 'Оқу', 'Денсаулық', 'Садақа / Қайырымдылық'];

  (v.transactions || []).forEach(t => {
    const amt = Number(t.amount) || 0;
    if (t.type === 'income') {
      income += amt;
    } else {
      expense += amt;
      byCat[t.category] = (byCat[t.category] || 0) + amt;
      if (t.category === 'Садақа / Қайырымдылық') charity += amt;
      if (mandatoryCats.includes(t.category)) mandatoryExp += amt;
    }
  });

  const installmentsMonthly = (v.installments || []).reduce((s, i) => s + (Number(i.monthly) || 0), 0);
  const reserve = (v.goals || []).reduce((s, g) => s + (Number(g.current) || 0), 0);
  const balance = (Number(v.balanceBase) || 0) + income - expense;

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  let debtsSoon = 0;
  (v.debts || []).forEach(d => {
    if (d.paid) return;
    const due = new Date(d.dueDate);
    if (isNaN(due)) return;
    due.setHours(0, 0, 0, 0);
    const diff = Math.ceil((due - now) / 86400000);
    if (diff >= 0 && diff <= 30) debtsSoon += Number(d.amount) || 0;
  });

  const daysLeft = Math.max(
    1,
    new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1
  );
  const free = Math.max(0, balance - reserve * 0.5 - installmentsMonthly - debtsSoon);
  const safeToday = Math.round(free / daysLeft);

  return {
    income, expense, balance, byCat, charity, mandatoryExp,
    installmentsMonthly, reserve, safeToday, daysLeft, debtsSoon
  };
}

function renderBarChart(containerId, items) {
  const el = $(containerId);
  if (!el) return;
  const max = Math.max(...items.map(i => i.val), 1);
  el.innerHTML = items.map(i => {
    const pct = Math.max(8, Math.round((i.val / max) * 100));
    return `<div class="bar-col">
      <div class="bar-fill ${i.expense ? 'exp' : ''}" style="height:${pct}%;"></div>
      <span class="bar-label">${escapeHtml(i.label)}</span>
    </div>`;
  }).join('');
}

/* HOME */
function renderHome() {
  if (!state.user || !state.vault) return;
  const t = getTotals();
  const hour = new Date().getHours();
  const gw = hour < 12 ? 'Қайырлы таң' : hour < 18 ? 'Қайырлы күн' : 'Қайырлы кеш';
  $('home-greet-title').textContent = `${gw}, ${state.user.name}!`;
  $('home-today-date').textContent = fmtDate(new Date().toISOString());
  $('home-safe-amount').textContent = fmt(t.safeToday);
  $('home-safe-desc').textContent =
    `Баланс (${fmt(t.balance)}), бөліп төлеу (${fmt(t.installmentsMonthly)}) және жақын қарыздар (${fmt(t.debtsSoon)}) ескерілгенде, айдың қалған ${t.daysLeft} күніне бөлінген қауіпсіз лимит.`;
  $('home-ai-badge').textContent = `${state.user.aiName || 'Ақылбек'} AI`;
}

/* CATEGORY SELECT */
function renderCategoryOptions() {
  const sel = $('tx-category');
  if (!sel) return;
  const cats = state.ui.txType === 'income' ? INCOME_CATS : EXPENSE_CATS;
  sel.innerHTML = cats.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
}

function setTxType(type) {
  state.ui.txType = type;
  const eBtn = $('txbtn-expense');
  const iBtn = $('txbtn-income');
  const expActive = type === 'expense';

  eBtn.className = expActive ? 'btn-cyan' : 'btn-glass';
  eBtn.style.background = expActive ? 'linear-gradient(135deg,#E11D48,#FB7185)' : '';
  eBtn.style.color = expActive ? '#fff' : '';

  iBtn.className = !expActive ? 'btn-cyan' : 'btn-glass';
  iBtn.style.background = !expActive ? 'linear-gradient(135deg,#059669,#4ADE80)' : '';
  iBtn.style.color = !expActive ? '#041024' : '';

  renderCategoryOptions();
}

/* FINANCE */
function renderFinance() {
  if (!state.vault) return;
  const t = getTotals();

  $('fin-balance').textContent = fmt(t.balance);
  $('fin-income').textContent = fmt(t.income);
  $('fin-expense').textContent = fmt(t.expense);
  $('fin-safe').textContent = fmt(t.safeToday);

  const base = Math.max(t.income, 1);
  const needsPct = Math.min(100, Math.round((t.mandatoryExp / base) * 100));
  const saveAmt = Math.max(0, t.income - t.expense);
  const savePct = Math.min(100, Math.round((saveAmt / base) * 100));

  $('rule-50-val').textContent = `${fmt(t.income * 0.5)} (қазір ${needsPct}%)`;
  $('rule-30-val').textContent = fmt(t.income * 0.3);
  $('rule-20-val').textContent = `${fmt(t.income * 0.2)} (қазір ${savePct}%)`;

  const badge = $('budget-rule-badge');
  if (savePct >= 20) {
    badge.textContent = 'Үздік теңгерім • 20%+ жинақ';
    $('budget-rule-advice').textContent =
      `Керемет! Табысыңыздың ${savePct}%-ын сақтап отырсыз. Артық қаражатты қауіпсіздік жастығына немесе депозитке бағыттаңыз.`;
  } else {
    badge.textContent = 'Назар аударыңыз • Жинақ 20%-дан төмен';
    $('budget-rule-advice').textContent =
      `Қазіргі жинақ деңгейіңіз ${savePct}%. 20%-ға жеткізу үшін айына шамамен ${fmt(Math.max(0, t.income * 0.2 - saveAmt))} қосымша үнемдеу қажет.`;
  }

  const catEntries = Object.entries(t.byCat).slice(0, 5);
  const chartData = catEntries.length
    ? catEntries.map(([k, v]) => ({ label: k, val: v, expense: true }))
    : [{ label: 'Тамақ', val: 1, expense: true }];
  renderBarChart('finance-chart', chartData);

  $('envelopes-container').innerHTML = Object.entries(state.vault.envelopeLimits || {}).map(([cat, limit]) => {
    const spent = t.byCat[cat] || 0;
    const pct = Math.min(100, Math.round((spent / Math.max(1, limit)) * 100));
    const cls = pct > 90 ? 'red' : pct > 65 ? 'amber' : 'green';
    return `<div class="env-item">
      <div class="env-top"><span>${escapeHtml(cat)}</span><span>${fmt(spent)} / ${fmt(limit)}</span></div>
      <div class="progress-track"><div class="progress-fill ${cls}" style="width:${pct}%;"></div></div>
      <div style="font-size:11.5px; color:var(--text-muted);">${pct > 90 ? 'Лимит таусылуға жақын!' : `Қалғаны: ${fmt(Math.max(0, limit - spent))}`}</div>
    </div>`;
  }).join('');

  const instBox = $('installments-list');
  if ((state.vault.installments || []).length === 0) {
    instBox.innerHTML = '<div style="font-size:13px; color:var(--text-muted);">Белсенді бөліп төлеу жоқ</div>';
  } else {
    instBox.innerHTML = state.vault.installments.map(i => `
      <div class="installment-item">
        <div>
          <strong style="font-size:13.5px;">${escapeHtml(i.title)}</strong>
          <div style="font-size:12px; color:var(--text-muted);">${i.monthsLeft} ай қалды • ≈ ${fmt(i.monthly * i.monthsLeft)}</div>
        </div>
        <div style="text-align:right;">
          <strong style="color:var(--orange);">${fmt(i.monthly)}/ай</strong>
          <button class="del-btn" onclick="removeInstallment(${i.id})">✕</button>
        </div>
      </div>`).join('');
  }

  const zakatBase = (state.vault.goals || []).reduce((s, g) => s + (Number(g.current) || 0), 0);
  $('zakat-calc-val').textContent = fmt(zakatBase * 0.025);
  $('charity-total-val').textContent = fmt(t.charity);

  const filter = ($('tx-filter-type') && $('tx-filter-type').value) || 'all';
  const list = (state.vault.transactions || []).filter(x => filter === 'all' || x.type === filter);
  $('tx-table-body').innerHTML = list.map(x => `
    <tr>
      <td><strong>${escapeHtml(x.title)}</strong></td>
      <td>${escapeHtml(x.category)}</td>
      <td>${escapeHtml(x.date)}</td>
      <td><span class="badge ${x.type}">${x.type === 'income' ? 'Кіріс' : 'Шығыс'}</span></td>
      <td style="font-weight:800; color:${x.type === 'income' ? 'var(--green)' : 'var(--orange)'};">${x.type === 'income' ? '+' : '−'}${fmt(x.amount)}</td>
      <td><button class="del-btn" onclick="deleteTx(${x.id})">✕</button></td>
    </tr>`).join('');
}

async function addTransaction(e) {
  e.preventDefault();
  const amount = Number($('tx-amount').value);
  const category = $('tx-category').value;
  const date = $('tx-date').value;
  const desc = $('tx-desc').value.trim() || category;
  if (!amount || amount <= 0) return;

  state.vault.transactions.unshift({
    id: Date.now(),
    title: desc,
    category,
    date,
    type: state.ui.txType,
    amount
  });
  await saveVault();
  e.target.reset();
  $('tx-date').value = new Date().toISOString().split('T')[0];
  renderCategoryOptions();
  renderAll();
  showToast(`${state.ui.txType === 'income' ? '+' : '−'}${fmt(amount)} сәтті жазылды`);
}

async function quickAddTx(type, amount, category, title) {
  state.vault.transactions.unshift({
    id: Date.now(),
    title,
    category,
    date: new Date().toISOString().split('T')[0],
    type,
    amount
  });
  await saveVault();
  renderAll();
  showToast(`${title} (${fmt(amount)}) қосылды`);
}

async function deleteTx(id) {
  state.vault.transactions = state.vault.transactions.filter(t => t.id !== id);
  await saveVault();
  renderAll();
  showToast('Жазба өшірілді');
}

function exportCSV() {
  const rows = [['Атауы', 'Санат', 'Күні', 'Түрі', 'Сома']];
  (state.vault.transactions || []).forEach(t => rows.push([t.title, t.category, t.date, t.type, t.amount]));
  const csv = '\uFEFF' + rows.map(r => r.join(';')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  a.download = 'nesip_v1_transactions.csv';
  a.click();
  showToast('CSV файлы жүктелді');
}

async function addInstallment(e) {
  e.preventDefault();
  const title = $('inst-title').value.trim();
  const monthly = Number($('inst-monthly').value);
  const monthsLeft = Number($('inst-left').value);
  if (!title || monthly <= 0) return;
  state.vault.installments.push({ id: Date.now(), title, monthly, monthsLeft });
  await saveVault();
  e.target.reset();
  renderAll();
  showToast('Міндетті төлем қосылды');
}

async function removeInstallment(id) {
  state.vault.installments = state.vault.installments.filter(x => x.id !== id);
  await saveVault();
  renderAll();
}

async function addCharity(e) {
  e.preventDefault();
  const amt = Number($('charity-amount').value);
  if (!amt || amt <= 0) return;
  state.vault.transactions.unshift({
    id: Date.now(),
    title: 'Қайырымдылық / Садақа',
    category: 'Садақа / Қайырымдылық',
    date: new Date().toISOString().split('T')[0],
    type: 'expense',
    amount: amt
  });
  await saveVault();
  e.target.reset();
  renderAll();
  showToast(`Садақа ниеті тіркелді: ${fmt(amt)}`);
}

/* GOALS & DEBTS */
function toggleGoalForm() {
  const box = $('new-goal-box');
  box.hidden = !box.hidden;
}

async function addGoal(e) {
  e.preventDefault();
  const title = $('goal-title').value.trim();
  const target = Number($('goal-target').value);
  const initial = Number($('goal-initial').value || 0);
  const monthsLeft = Number($('goal-months').value || 12);
  if (!title || target <= 0) return;
  state.vault.goals.push({ id: 'g_' + Date.now(), title, current: initial, target, monthsLeft });
  await saveVault();
  e.target.reset();
  $('goal-months').value = 12;
  toggleGoalForm();
  renderAll();
  showToast('Жаңа мақсат құрылды!');
}

async function addTemplateGoal(title, target, months) {
  if (state.vault.goals.some(g => g.title === title)) {
    showToast('Бұл мақсат тізімде бар');
    return;
  }
  state.vault.goals.push({ id: 'g_' + Date.now(), title, current: 0, target, monthsLeft: months });
  await saveVault();
  renderAll();
  showToast(`«${title}» мақсаты қосылды`);
}

async function topUpGoal(id, amount) {
  const g = state.vault.goals.find(x => x.id === id);
  if (!g || amount <= 0) return;
  g.current = Math.min(g.target, (Number(g.current) || 0) + amount);
  await saveVault();
  renderAll();
  showToast(`${fmt(amount)} мақсатқа қосылды`);
}

async function deleteGoal(id) {
  state.vault.goals = state.vault.goals.filter(g => g.id !== id);
  await saveVault();
  renderAll();
  showToast('Мақсат өшірілді');
}

async function startChallenge(weekly) {
  state.vault.challengeWeekly = weekly;
  await saveVault();
  renderAll();
  showToast(`Апталық ${fmt(weekly)} челленджі белсенді!`);
}

function daysUntil(dateStr) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return Math.round((d - now) / 86400000);
}

function renderGoals() {
  if (!state.vault) return;
  $('goals-grid').innerHTML = (state.vault.goals || []).map(g => {
    const pct = Math.min(100, Math.round((Number(g.current) / Math.max(1, Number(g.target))) * 100));
    const rem = Math.max(0, (Number(g.target) || 0) - (Number(g.current) || 0));
    const months = Math.max(1, g.monthsLeft || 12);
    const monthlyNeed = Math.round(rem / months);
    const dailyNeed = Math.round(monthlyNeed / 30);
    const dash = 163.3;
    const offset = dash - (dash * pct / 100);

    return `<div class="goal-card glass-strong">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <div class="ring-wrap">
          <svg viewBox="0 0 62 62">
            <circle cx="31" cy="31" r="26" fill="none" stroke="rgba(148,180,235,.2)" stroke-width="6"/>
            <circle cx="31" cy="31" r="26" fill="none" stroke="#55C8FF" stroke-width="6" stroke-dasharray="${dash}" stroke-dashoffset="${offset}" stroke-linecap="round"/>
          </svg>
          <div class="ring-val">${pct}%</div>
        </div>
        <div style="text-align:right;">
          <h4 style="font-size:16.5px; font-weight:800;">${escapeHtml(g.title)}</h4>
          <span style="font-size:12px; color:var(--text-muted);">Мерзім: ${months} ай</span>
        </div>
      </div>
      <div>
        <div style="font-size:23px; font-weight:800;">${fmt(g.current)}</div>
        <div style="font-size:12.5px; color:var(--text-soft);">Мақсат: ${fmt(g.target)} • Қалды: ${fmt(rem)}</div>
      </div>
      <div style="padding:9px 12px; border-radius:12px; background:rgba(85,200,255,.08); border:1px solid rgba(85,200,255,.22); font-size:12.5px; color:#EAF4FF;">
        Жоспар: айына <strong>${fmt(monthlyNeed)}</strong> ≈ күніне <strong>${fmt(dailyNeed)}</strong>
      </div>
      <form onsubmit="event.preventDefault(); const v=Number(this.amt.value); if(v>0){ topUpGoal('${g.id}', v); this.reset(); }" style="display:flex; gap:8px;">
        <input name="amt" type="number" class="input-plain" placeholder="Қосу сомасы ₸" min="1000" required>
        <button type="submit" class="btn-ice sm">+ Қосу</button>
        <button type="button" class="btn-glass" onclick="deleteGoal('${g.id}')">✕</button>
      </form>
    </div>`;
  }).join('');

  const yearly = (state.vault.challengeWeekly || 10000) * 52;
  $('challenge-sum-val').textContent = fmt(yearly);
  $('challenge-progress-label').textContent =
    `Таңдалған қарқын: аптасына ${fmt(state.vault.challengeWeekly || 10000)} (жылына ${fmt(yearly)})`;

  renderDebts();
}

function renderDebts() {
  const list = $('debts-list');
  if (!list || !state.vault) return;
  const debts = state.vault.debts || [];
  const active = debts.filter(d => !d.paid).reduce((s, d) => s + (Number(d.amount) || 0), 0);
  $('debts-total-badge').textContent = `Белсенді қарыз: ${fmt(active)}`;

  if (debts.length === 0) {
    list.innerHTML = '<div style="font-size:13px; color:var(--text-muted); padding:6px 0;">Әзірге қарыз жазбасы жоқ. Төмендегі нысан арқылы қосуға болады.</div>';
    return;
  }

  const sorted = [...debts].sort((a, b) => {
    if (!!a.paid !== !!b.paid) return a.paid ? 1 : -1;
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  list.innerHTML = sorted.map(d => {
    const diff = daysUntil(d.dueDate);
    let statusBadge = '';
    if (d.paid) {
      statusBadge = '<span class="badge income">Өтелді</span>';
    } else if (diff < 0) {
      statusBadge = `<span class="badge expense">Мерзімі өтті (${Math.abs(diff)} күн)</span>`;
    } else if (diff === 0) {
      statusBadge = '<span class="badge expense">Бүгін өтеу керек</span>';
    } else if (diff <= 7) {
      statusBadge = `<span class="badge amber">${diff} күн қалды</span>`;
    } else {
      statusBadge = `<span class="badge cyan">${diff} күн қалды</span>`;
    }

    return `<div class="debt-item ${d.paid ? 'paid' : ''}">
      <div style="min-width:0;">
        <strong style="font-size:14.5px;">${escapeHtml(d.who)}</strong>
        ${d.note ? `<span style="font-size:12.5px; color:var(--text-muted);"> — ${escapeHtml(d.note)}</span>` : ''}
        <div style="font-size:12.5px; color:var(--text-soft); margin-top:3px;">Мерзімі: ${fmtDate(d.dueDate)} • ${statusBadge}</div>
      </div>
      <div style="text-align:right; flex-shrink:0;">
        <div style="font-size:16px; font-weight:800; color:${d.paid ? 'var(--text-muted)' : 'var(--amber)'};">${fmt(d.amount)}</div>
        <div style="display:flex; gap:4px; justify-content:flex-end; margin-top:4px;">
          <button class="btn-glass" style="padding:5px 9px; font-size:11.5px;" onclick="toggleDebtPaid(${d.id})">${d.paid ? 'Қайтару' : 'Өтелді'}</button>
          <button class="del-btn" onclick="deleteDebt(${d.id})">✕</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

async function addDebt(e) {
  e.preventDefault();
  const who = $('debt-who').value.trim();
  const amount = Number($('debt-amount').value);
  const dueDate = $('debt-date').value;
  const note = $('debt-note').value.trim();
  if (!who || !amount || !dueDate) return;

  state.vault.debts.unshift({ id: Date.now(), who, amount, dueDate, note, paid: false });
  await saveVault();
  e.target.reset();
  $('debt-date').value = isoPlusDays(7);
  renderAll();
  showToast(`Қарыз қосылды: ${who} — ${fmt(amount)}`);
}

async function toggleDebtPaid(id) {
  const d = state.vault.debts.find(x => x.id === id);
  if (!d) return;
  d.paid = !d.paid;
  await saveVault();
  renderAll();
  showToast(d.paid ? 'Қарыз өтелді деп белгіленді' : 'Қарыз қайта белсендірілді');
}

async function deleteDebt(id) {
  state.vault.debts = state.vault.debts.filter(x => x.id !== id);
  await saveVault();
  renderAll();
  showToast('Қарыз жазбасы өшірілді');
}

/* CARDS */
function renderCards() {
  if (!state.vault) return;
  $('cards-grid').innerHTML = (state.vault.cards || []).map(c => `
    <div class="bank-card ${escapeHtml(c.color || 'navy')}">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong>${escapeHtml(c.name)}</strong>
        <span style="letter-spacing:.14em; font-size:13px;">•••• ${escapeHtml(c.last4)}</span>
      </div>
      <div>
        <div style="font-size:11px; opacity:.75; letter-spacing:.08em;">ҚОЛЖЕТІМДІ ҚАРАЖАТ</div>
        <div style="font-size:23px; font-weight:800; margin-top:2px;">${fmt(c.balance)}</div>
      </div>
    </div>`).join('');
}

async function addCard(e) {
  e.preventDefault();
  const name = $('card-name').value.trim();
  const last4 = $('card-last4').value.trim();
  const balance = Number($('card-balance').value);
  const color = $('card-color').value;
  if (!name || !last4) return;
  state.vault.cards.push({ id: Date.now(), name, last4, balance, color });
  await saveVault();
  e.target.reset();
  renderAll();
  showToast('Жаңа карта/шот қосылды');
}

/* AI */
function renderChatStatic() {
  const box = $('ai-chat-box');
  if (!box) return;
  const chat = state.vault.chat || [];
  box.innerHTML = chat.map(m => `<div class="msg ${m.role}">${escapeHtml(m.text)}</div>`).join('');
  box.scrollTop = box.scrollHeight;
}

function renderAI() {
  if (!state.user || !state.vault) return;
  const t = getTotals();
  const aiName = state.user.aiName || 'Ақылбек';
  $('ai-page-title').textContent = `${aiName} — ЖИ кеңес`;
  $('ai-model-badge').textContent =
    state.user.aiProvider === 'local' ? 'Жергілікті талдау' :
    state.user.aiProvider === 'openrouter' ? 'OpenRouter AI' : 'Pollinations Free AI';

  const saveRate = t.income > 0 ? Math.max(0, Math.round((t.income - t.expense) / t.income * 100)) : 0;
  const emMonths = t.expense > 0 ? (t.reserve / t.expense).toFixed(1) : '3.0';
  const debtRatio = t.income > 0 ? Math.round((t.installmentsMonthly / t.income) * 100) : 0;

  $('ai-diagnostic-banner').innerHTML = `
    <strong style="color:var(--cyan-bright); font-size:12px; letter-spacing:.08em;">⚙ ${escapeHtml(aiName.toUpperCase())} • АВТОМАТТЫ ТАЛДАУ</strong>
    <div style="margin-top:5px; font-size:14px;">
      ${escapeHtml(state.user.name)}, таза балансыңыз <b>${fmt(t.balance)}</b>, үнемдеу деңгейіңіз <b>${saveRate}%</b>.
      Бүгінге қауіпсіз лимит — <b>${fmt(t.safeToday)}</b> (қалған ${t.daysLeft} күнге).
      ${saveRate >= 20 ? 'Керемет қарқын! Артық қалдықты мақсаттар қорына бағыттаңыз.' : 'Табыстың кемінде 20%-ын жинаққа бөлуге тырысыңыз.'}
    </div>`;

  $('ai-metrics-list').innerHTML = `
    <div style="display:flex; justify-content:space-between; font-size:13.5px;"><span>Үнемдеу деңгейі</span><strong style="color:${saveRate >= 20 ? 'var(--green)' : 'var(--amber)'};">${saveRate}%</strong></div>
    <div class="progress-track"><div class="progress-fill green" style="width:${Math.min(100, saveRate)}%;"></div></div>
    <div style="display:flex; justify-content:space-between; font-size:13.5px;"><span>Қауіпсіздік қоры</span><strong>${emMonths} ай</strong></div>
    <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, emMonths / 6 * 100)}%;"></div></div>
    <div style="display:flex; justify-content:space-between; font-size:13.5px;"><span>Қарыз жүктемесі</span><strong style="color:${debtRatio > 30 ? 'var(--red)' : 'var(--green)'};">${debtRatio}%</strong></div>
    <div class="progress-track"><div class="progress-fill ${debtRatio > 30 ? 'red' : 'green'}" style="width:${Math.min(100, debtRatio)}%;"></div></div>`;

  const topCat = Object.entries(t.byCat).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Тамақ';
  $('ai-auto-tip').textContent =
    `Ең белсенді шығын санатыңыз — «${topCat}». Бүгін сол санатқа ${fmt(Math.round(t.safeToday * 0.4))} шегінде жұмсасаңыз, ай соңында қосымша жинақ қалады.`;

  if (!state.vault.chat || state.vault.chat.length === 0) {
    state.vault.chat = [{
      role: 'ai',
      text: `Сәлем, ${state.user.name}! Мен ${aiName}. Кіріс-шығыс, мақсаттар және қарыз деректеріңізді көріп тұрмын. Қандай қаржылық сұрағыңыз бар?`
    }];
    saveVault();
  }

  if (!state.ui.aiStreaming) {
    renderChatStatic();
  }
}

function askAIPreset(q) {
  $('ai-input').value = q;
  sendAIMessage(q);
}

function submitAIChat(e) {
  e.preventDefault();
  const inp = $('ai-input');
  const q = inp.value.trim();
  if (!q || state.ui.aiStreaming) return;
  inp.value = '';
  sendAIMessage(q);
}

function animateTyping(el, text) {
  return new Promise(resolve => {
    const total = text.length;
    const steps = Math.max(35, Math.min(240, Math.ceil(total / 2)));
    const stepSize = Math.max(1, Math.ceil(total / steps));
    let i = 0;
    const tick = () => {
      i = Math.min(total, i + stepSize);
      el.textContent = text.slice(0, i);
      const box = el.parentElement;
      if (box) box.scrollTop = box.scrollHeight;
      if (i < total) {
        setTimeout(tick, 16);
      } else {
        el.classList.remove('typing');
        resolve();
      }
    };
    tick();
  });
}

async function sendAIMessage(q) {
  if (state.ui.aiStreaming) return;
  state.ui.aiStreaming = true;
  const sendBtn = $('ai-send-btn');
  if (sendBtn) sendBtn.disabled = true;

  const box = $('ai-chat-box');
  state.vault.chat.push({ role: 'user', text: q });
  const userEl = document.createElement('div');
  userEl.className = 'msg user';
  userEl.textContent = q;
  box.appendChild(userEl);
  box.scrollTop = box.scrollHeight;

  const typing = document.createElement('div');
  typing.className = 'msg ai';
  typing.id = 'ai-typing-bubble';
  typing.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
  box.appendChild(typing);
  box.scrollTop = box.scrollHeight;

  let reply = '';
  try {
    const d = await api('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ question: q })
    });
    reply = (d && d.reply) || '';
  } catch (err) {
    reply = 'Кешіріңіз, жауап алу мүмкін болмады. ' + err.message;
  }

  const tBubble = $('ai-typing-bubble');
  if (tBubble) tBubble.remove();
  if (!reply) reply = 'Жауап алынбады.';

  const aiEl = document.createElement('div');
  aiEl.className = 'msg ai typing';
  box.appendChild(aiEl);
  box.scrollTop = box.scrollHeight;

  await animateTyping(aiEl, reply);
  state.vault.chat.push({ role: 'ai', text: reply });
  await saveVault();

  state.ui.aiStreaming = false;
  if (sendBtn) sendBtn.disabled = false;
}

function clearAIChat() {
  if (state.ui.aiStreaming) return showToast('Жауап жазылып жатыр...');
  state.vault.chat = [];
  saveVault();
  renderAI();
  showToast('Чат тазаланды');
}

async function renameAIQuick() {
  const n = prompt('ЖИ кеңесшінің жаңа атауы:', state.user.aiName || 'Ақылбек');
  if (!n || !n.trim()) return;
  try {
    await patchProfile({ aiName: n.trim(), aiNamed: true });
    renderAll();
    renderSettings();
    showToast(`Кеңесші атауы: ${state.user.aiName}`);
  } catch (e) {
    showToast(e.message);
  }
}

function startVoiceInput() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return showToast('Браузер дауыс енгізуді қолдамайды');
  const rec = new SR();
  rec.lang = 'kk-KZ';
  rec.onresult = e => {
    $('ai-input').value = e.results[0][0].transcript;
  };
  rec.onerror = () => showToast('Дауыс танылмады');
  rec.start();
  showToast('Тыңдап тұрмын...');
}

/* LEARN: VIDEOS + DUAS */
function switchLearnTab(tab) {
  state.ui.learnTab = tab;
  $('ltab-videos').classList.toggle('active', tab === 'videos');
  $('ltab-duas').classList.toggle('active', tab === 'duas');
  $('panel-videos').hidden = tab !== 'videos';
  $('panel-duas').hidden = tab !== 'duas';
  renderLearn();
}

function setDuaCategory(cat) {
  state.ui.duaCat = cat;
  renderLearn();
}

function renderLearn() {
  if (!state.vault) return;
  $('videos-grid').innerHTML = VIDEOS.map((v, i) => `
    <div class="video-card glass-strong" onclick="openVideoByIndex(${i})">
      <div class="video-thumb ${v.grad}">
        <div class="play-circle">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="7,4 20,12 7,20"/></svg>
        </div>
        <span class="dur-badge">${v.dur}</span>
      </div>
      <div class="video-body">
        <span class="eyebrow" style="margin:0;">${escapeHtml(v.tag)}</span>
        <h4>${escapeHtml(v.title)}</h4>
        <p>${escapeHtml(v.desc)}</p>
      </div>
    </div>`).join('');

  const cats = ['Барлығы', 'Үнемдеу', 'Арттыру', 'Берекелі ету', 'Қарыздан арылу', 'Шүкіршілік'];
  $('duas-filters').innerHTML = cats.map(c => `
    <button class="ai-chip ${state.ui.duaCat === c ? 'active' : ''}" onclick="setDuaCategory('${c}')">${c}</button>
  `).join('');

  const list = DUAS.filter(d => state.ui.duaCat === 'Барлығы' || d.cat === state.ui.duaCat);
  $('duas-container').innerHTML = list.map(d => {
    const fav = (state.vault.duasFav || []).includes(d.id);
    return `<div class="dua-card glass-strong">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
        <div>
          <span class="badge cyan" style="margin-bottom:6px;">${escapeHtml(d.cat)}</span>
          <h3 style="font-size:18px; font-weight:800;">${escapeHtml(d.title)}</h3>
        </div>
        <button class="btn-glass" onclick="toggleDuaFav(${d.id})">${fav ? '★ Таңдаулыда' : '☆ Сақтау'}</button>
      </div>
      <div class="dua-arabic">${d.arabic}</div>
      <div class="dua-translit"><strong>Оқылуы:</strong> ${escapeHtml(d.translit)}</div>
      <div class="dua-meaning"><strong>Мағынасы:</strong> ${escapeHtml(d.meaning)}</div>
      <div class="dua-note">${escapeHtml(d.note)}</div>
    </div>`;
  }).join('');
}

function openVideoByIndex(i) {
  const v = VIDEOS[i];
  if (!v) return;
  $('video-title').textContent = v.title;
  $('video-desc').textContent = v.desc;
  $('video-error').hidden = true;
  const vp = $('video-player');
  vp.src = v.src;
  vp.load();
  $('video-modal').classList.add('open');
  vp.play().catch(() => {});
}

function closeVideo() {
  const vp = $('video-player');
  vp.pause();
  vp.removeAttribute('src');
  vp.load();
  $('video-modal').classList.remove('open');
}

async function toggleDuaFav(id) {
  if (!state.vault.duasFav) state.vault.duasFav = [];
  if (state.vault.duasFav.includes(id)) {
    state.vault.duasFav = state.vault.duasFav.filter(x => x !== id);
  } else {
    state.vault.duasFav.push(id);
  }
  await saveVault();
  renderLearn();
  showToast(state.vault.duasFav.includes(id) ? 'Таңдаулыға сақталды ★' : 'Таңдаулыдан алынды');
}

/* RENDER ALL */
function renderAll() {
  if (!state.user || !state.vault) return;
  renderAvatarEls();
  renderHome();
  renderFinance();
  renderGoals();
  renderCards();
  renderAI();
  renderLearn();
  if ($('view-settings') && $('view-settings').classList.contains('active')) renderSettings();
}

/* BOOT */
async function boot() {
  setTxType('expense');
  if ($('tx-date')) $('tx-date').value = new Date().toISOString().split('T')[0];
  if ($('debt-date')) $('debt-date').value = isoPlusDays(7);

  const vp = $('video-player');
  if (vp) {
    vp.addEventListener('error', () => {
      if (vp.getAttribute('src')) $('video-error').hidden = false;
    });
    vp.addEventListener('loadeddata', () => {
      $('video-error').hidden = true;
    });
  }

  // Detect whether Node server backend exists; otherwise use local browser storage
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 900);
    const r = await fetch('/api/health', { signal: controller.signal });
    clearTimeout(timer);
    if (r.ok) {
      const d = await r.json().catch(() => ({}));
      if (d && d.status === 'ok') {
        state.backendMode = 'server';
        setSyncPill(`Backend v${d.version || '1.0.0'} • Дайын`);
      } else {
        state.backendMode = 'local';
        setSyncPill('GitHub Pages • Жергілікті сақтау');
      }
    } else {
      state.backendMode = 'local';
      setSyncPill('GitHub Pages • Жергілікті сақтау');
    }
  } catch {
    state.backendMode = 'local';
    setSyncPill('GitHub Pages • Жергілікті сақтау');
  }

  const saved = localStorage.getItem(TOKEN_KEY);
  if (!saved) {
    showAuth();
    return;
  }

  state.token = saved;
  try {
    const d = await api('/api/auth/me');
    state.user = d.user;
    state.vault = d.vault ? mergeVault(d.vault) : structuredClone(DEFAULT_VAULT);
    if (!d.vault) await saveVault(true);
    showShell();
    renderAll();
    maybeOnboard();
  } catch (e) {
    localStorage.removeItem(TOKEN_KEY);
    state.token = null;
    showAuth();
  }
}

window.addEventListener('DOMContentLoaded', boot);
