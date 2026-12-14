/**
 * NESIP Backend v1.0.0
 * Іске қосу: node server.js
 * Тәуелділіксіз — Node.js 18+
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const PUBLIC_DIR = fs.existsSync(path.join(ROOT, 'public', 'index.html'))
  ? path.join(ROOT, 'public')
  : ROOT;
const DATA_DIR = path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const init = { users: {}, vaults: {}, sessions: {} };
    fs.writeFileSync(DB_FILE, JSON.stringify(init, null, 2));
    return init;
  }
  try {
    const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    db.users = db.users || {};
    db.vaults = db.vaults || {};
    db.sessions = db.sessions || {};
    return db;
  } catch {
    return { users: {}, vaults: {}, sessions: {} };
  }
}

let db = loadDB();
function saveDB() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function hashPass(password, salt) {
  return crypto.scryptSync(String(password), salt, 64).toString('hex');
}

function verifyPass(user, password) {
  try {
    const h = hashPass(password, user.salt);
    return crypto.timingSafeEqual(Buffer.from(h, 'hex'), Buffer.from(user.passHash, 'hex'));
  } catch {
    return false;
  }
}

function createUserRecord(email, name, password) {
  const salt = crypto.randomBytes(16).toString('hex');
  return {
    email,
    name: (name || email.split('@')[0] || 'Қолданушы').trim(),
    salt,
    passHash: hashPass(password, salt),
    createdAt: new Date().toISOString(),
    currency: '₸',
    aiName: 'Ақылбек',
    aiNamed: false,
    aiProvider: 'pollinations',
    aiKey: '',
    welcomeAnim: true,
    lang: 'kk',
    avatar: null
  };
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

function issueToken(email) {
  const token = crypto.randomBytes(32).toString('hex');
  db.sessions[token] = { email, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 };
  saveDB();
  return token;
}

function authUser(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  const s = db.sessions[token];
  if (!s || s.exp < Date.now()) return null;
  return db.users[s.email] || null;
}

function sendJSON(res, status, obj) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let tooBig = false;
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 3 * 1024 * 1024) {
        tooBig = true;
        req.destroy();
      }
    });
    req.on('end', () => {
      if (tooBig) return reject(new Error('Дерек көлемі тым үлкен'));
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('JSON форматы қате'));
      }
    });
    req.on('error', reject);
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function serveStatic(req, res, pathname) {
  let rel = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    return res.end('Not found');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-cache'
  });
  fs.createReadStream(filePath).pipe(res);
}

function fmtKzt(n) {
  return '₸' + Math.round(Number(n) || 0).toLocaleString('ru-RU');
}

function buildContextText(user, vault) {
  const v = vault || {};
  const txs = Array.isArray(v.transactions) ? v.transactions : [];
  const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const balance = (Number(v.balanceBase) || 0) + income - expense;
  const goals = (v.goals || []).map(g => `${g.title}: ${fmtKzt(g.current)}/${fmtKzt(g.target)}`).join(', ');
  const reserve = (v.goals || []).reduce((s, g) => s + (Number(g.current) || 0), 0);
  const inst = (v.installments || []).reduce((s, i) => s + (Number(i.monthly) || 0), 0);
  const debts = (v.debts || []).filter(d => !d.paid).map(d => `${d.who}: ${fmtKzt(d.amount)} (${d.dueDate})`).join(', ');
  const topCats = {};
  txs.filter(t => t.type === 'expense').forEach(t => {
    topCats[t.category] = (topCats[t.category] || 0) + (Number(t.amount) || 0);
  });
  const topCat = Object.entries(topCats).sort((a, b) => b[1] - a[1])[0];
  return `Пайдаланушы: ${user.name}. Валюта: ${user.currency || '₸'}.
Баланс: ${fmtKzt(balance)}. Жалпы кіріс: ${fmtKzt(income)}. Жалпы шығыс: ${fmtKzt(expense)}.
Мақсаттар: ${goals || 'жоқ'}. Жалпы қор: ${fmtKzt(reserve)}.
Айлық бөліп төлеу: ${fmtKzt(inst)}. Белсенді қарыздар: ${debts || 'жоқ'}.
Ең үлкен шығын санаты: ${topCat ? topCat[0] + ' (' + fmtKzt(topCat[1]) + ')' : 'жоқ'}.
Соңғы 5 операция: ${txs.slice(0, 5).map(t => `${t.title} (${t.type === 'income' ? 'кіріс' : 'шығыс'}) ${fmtKzt(t.amount)}`).join('; ') || 'жоқ'}`;
}

function localAIAnswer(user, vault, question) {
  const q = String(question || '').toLowerCase();
  const v = vault || {};
  const txs = Array.isArray(v.transactions) ? v.transactions : [];
  const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const balance = (Number(v.balanceBase) || 0) + income - expense;
  const goals = v.goals || [];
  const reserve = goals.reduce((s, g) => s + (Number(g.current) || 0), 0);
  const inst = (v.installments || []).reduce((s, i) => s + (Number(i.monthly) || 0), 0);
  const saveRate = income > 0 ? Math.max(0, Math.round((income - expense) / income * 100)) : 0;
  const topCats = {};
  txs.filter(t => t.type === 'expense').forEach(t => {
    topCats[t.category] = (topCats[t.category] || 0) + (Number(t.amount) || 0);
  });
  const topCat = Object.entries(topCats).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Тамақ';

  if (q.includes('50/30') || q.includes('бюджет')) {
    return `${user.name}, кірісіңіз ${fmtKzt(income)} болғанда 50/30/20 бойынша:\n• 50% міндетті шығын: ${fmtKzt(income * 0.5)}\n• 30% қалаулар: ${fmtKzt(income * 0.3)}\n• 20% жинақ пен береке: ${fmtKzt(income * 0.2)}\nҚазіргі шығыныңыз ${fmtKzt(expense)}, үнемдеу деңгейіңіз ${saveRate}%.`;
  }
  if (q.includes('қарыз') || q.includes('бөліп')) {
    return `Айлық бөліп төлеу міндеттемеңіз ${fmtKzt(inst)}. Қарыздан тез шығу үшін алдымен ең кішкентай қарызды жауып, босаған айлық төлемді келесі қарызға бағыттаңыз.`;
  }
  if (q.includes('үнем') || q.includes('7 күн')) {
    return `7 күндік үнемдеу жоспары:\n1-күн: барлық ұсақ шығынды жазыңыз.\n2-3 күн: «${topCat}» санатына шектеу қойыңыз.\n4-5 күн: сыртқы тамақты 30% азайтыңыз.\n6-күн: қажетсіз жазылымдарды өшіріңіз.\n7-күн: үнемді қорға аударыңыз.`;
  }
  if (q.includes('зекет') || q.includes('садақа')) {
    return `Жинақ қорыңыз (${fmtKzt(reserve)}) бойынша жылдық зекет шамамен 2.5% = ${fmtKzt(reserve * 0.025)}. Садақаны тұрақты кішкентай сомамен беру берекені арттырады.`;
  }
  return `${user.name}, таза балансыңыз ${fmtKzt(balance)}, үнемдеу деңгейіңіз ${saveRate}%.\nЕң үлкен шығын санатыңыз — «${topCat}». Осы санат бойынша апталық лимит қойып көріңіз.`;
}

async function fetchAI(user, vault, question) {
  const system = `Сен "${user.aiName || 'Ақылбек'}" есімді қазақстандық жеке қаржылық сауаттылық және ырыс-несібе бойынша кемел ЖИ кеңесшісісің.
Пайдаланушының нақты қаржылық деректері:
${buildContextText(user, vault)}
Жауапты тек қазақ тілінде, жылы, нақты, қысқа әрі практикалық қадамдармен бер. Қажет болса 50/30/20, қауіпсіздік жастығы, қарыздан шығу немесе зекет/садақа жөнінде нақты сандармен есептеп айт.`;

  if (user.aiProvider === 'openrouter' && user.aiKey) {
    try {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + user.aiKey
        },
        body: JSON.stringify({
          model: 'google/gemini-2.0-flash-exp:free',
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: question }
          ]
        })
      });
      if (r.ok) {
        const d = await r.json();
        const txt = d?.choices?.[0]?.message?.content;
        if (txt && txt.trim()) return txt.trim();
      }
    } catch {}
  }

  if (user.aiProvider !== 'local') {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 22000);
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

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 18000);
      const prompt = system + '\n\nПайдаланушы сұрағы: ' + question + '\nҚазақша жауап бер:';
      const r2 = await fetch('https://text.pollinations.ai/' + encodeURIComponent(prompt), {
        signal: controller.signal
      });
      clearTimeout(timer);
      if (r2.ok) {
        const t = await r2.text();
        if (t && t.trim()) return t.trim();
      }
    } catch {}
  }

  return localAIAnswer(user, vault, question);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': '*'
    });
    return res.end();
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = decodeURIComponent(url.pathname);

  if (req.method === 'GET' && !pathname.startsWith('/api/')) {
    return serveStatic(req, res, pathname);
  }

  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJSON(res, 200, { status: 'ok', version: '1.0.0', service: 'NESIP Backend' });
  }

  let body = {};
  if (req.method === 'POST' || req.method === 'PUT') {
    try {
      body = await readBody(req);
    } catch (e) {
      return sendJSON(res, 400, { error: e.message });
    }
  }

  // REGISTER
  if (req.method === 'POST' && pathname === '/api/auth/register') {
    const email = String(body.email || '').toLowerCase().trim();
    const password = String(body.password || '');
    const name = String(body.name || '').trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJSON(res, 400, { error: 'Email дұрыс емес' });
    }
    if (password.length < 6) {
      return sendJSON(res, 400, { error: 'Құпия сөз кемінде 6 таңба болуы керек' });
    }
    if (!name) {
      return sendJSON(res, 400, { error: 'Атыңызды жазыңыз' });
    }
    if (db.users[email]) {
      return sendJSON(res, 409, { error: 'Бұл email тіркелген. Кіру қойындысын басыңыз.' });
    }

    const user = createUserRecord(email, name, password);
    db.users[email] = user;
    const token = issueToken(email);
    return sendJSON(res, 201, {
      ok: true,
      token,
      user: publicUser(user),
      vault: null
    });
  }

  // LOGIN
  if (req.method === 'POST' && pathname === '/api/auth/login') {
    const email = String(body.email || '').toLowerCase().trim();
    const password = String(body.password || '');
    const user = db.users[email];
    if (!user || !verifyPass(user, password)) {
      return sendJSON(res, 401, { error: 'Email немесе құпия сөз қате' });
    }
    const token = issueToken(email);
    return sendJSON(res, 200, {
      ok: true,
      token,
      user: publicUser(user),
      vault: db.vaults[email]?.data || null
    });
  }

  // ME
  if (req.method === 'GET' && pathname === '/api/auth/me') {
    const user = authUser(req);
    if (!user) return sendJSON(res, 401, { error: 'Сессия мерзімі өтті. Қайта кіріңіз.' });
    return sendJSON(res, 200, {
      user: publicUser(user),
      vault: db.vaults[user.email]?.data || null
    });
  }

  // CHANGE PASSWORD
  if (req.method === 'POST' && pathname === '/api/auth/change-password') {
    const user = authUser(req);
    if (!user) return sendJSON(res, 401, { error: 'Авторизация қажет' });
    const cur = String(body.currentPassword || '');
    const nw = String(body.newPassword || '');
    if (!verifyPass(user, cur)) {
      return sendJSON(res, 401, { error: 'Ағымдағы құпия сөз қате' });
    }
    if (nw.length < 6) {
      return sendJSON(res, 400, { error: 'Жаңа құпия сөз кемінде 6 таңба болуы керек' });
    }
    user.salt = crypto.randomBytes(16).toString('hex');
    user.passHash = hashPass(nw, user.salt);
    saveDB();
    return sendJSON(res, 200, { ok: true });
  }

  // UPDATE PROFILE
  if (req.method === 'POST' && pathname === '/api/profile') {
    const user = authUser(req);
    if (!user) return sendJSON(res, 401, { error: 'Авторизация қажет' });

    const allowed = ['name', 'currency', 'aiName', 'aiNamed', 'aiProvider', 'aiKey', 'welcomeAnim', 'lang', 'avatar'];
    allowed.forEach(k => {
      if (body[k] !== undefined) {
        if (k === 'name') {
          const v = String(body[k]).trim();
          if (v) user.name = v;
        } else if (k === 'welcomeAnim' || k === 'aiNamed') {
          user[k] = !!body[k];
        } else {
          user[k] = body[k];
        }
      }
    });
    if (body.aiNamed === true) user.aiNamed = true;
    saveDB();
    return sendJSON(res, 200, { ok: true, user: publicUser(user) });
  }

  // GET VAULT
  if (req.method === 'GET' && pathname === '/api/vault') {
    const user = authUser(req);
    if (!user) return sendJSON(res, 401, { error: 'Авторизация қажет' });
    return sendJSON(res, 200, {
      data: db.vaults[user.email]?.data || null,
      updatedAt: db.vaults[user.email]?.updatedAt || null
    });
  }

  // POST VAULT
  if (req.method === 'POST' && pathname === '/api/vault') {
    const user = authUser(req);
    if (!user) return sendJSON(res, 401, { error: 'Авторизация қажет' });
    const data = body.data;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return sendJSON(res, 400, { error: 'Дерек форматы қате' });
    }
    db.vaults[user.email] = { data, updatedAt: new Date().toISOString() };
    saveDB();
    return sendJSON(res, 200, { ok: true, syncedAt: db.vaults[user.email].updatedAt });
  }

  // AI CHAT
  if (req.method === 'POST' && pathname === '/api/ai/chat') {
    const user = authUser(req);
    if (!user) return sendJSON(res, 401, { error: 'Авторизация қажет' });
    const question = String(body.question || '').trim();
    if (!question) return sendJSON(res, 400, { error: 'Сұрақ бос' });
    try {
      const vault = db.vaults[user.email]?.data || null;
      const reply = await fetchAI(user, vault, question);
      return sendJSON(res, 200, { reply });
    } catch (e) {
      const vault = db.vaults[user.email]?.data || null;
      return sendJSON(res, 200, { reply: localAIAnswer(user, vault, question) });
    }
  }

  return sendJSON(res, 404, { error: 'API endpoint табылмады' });
});

server.listen(PORT, () => {
  console.log(`🚀 NESIP v1.0.0 Backend іске қосылды: http://localhost:${PORT}`);
});