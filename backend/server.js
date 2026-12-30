import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const PORT = Number(process.env.PORT || 8108);
const DATABASE_PATH = process.env.DATABASE_PATH || path.resolve('./data/safar.db');
const FRONTEND_DIST = process.env.FRONTEND_DIST || path.resolve('../frontend/dist');
const JWT_SECRET = process.env.JWT_SECRET || 'safar-community-dev-secret-change-in-prod-min-32-chars';
const OUSSAMMA_BASE_URL = (process.env.OUSSAMMA_BASE_URL || 'https://oussamma.tn').replace(/\/$/, '');
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'oussama@oussamma.tn').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

fs.mkdirSync(path.dirname(DATABASE_PATH), { recursive: true });

const db = new DatabaseSync(DATABASE_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS workshops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    schedule TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    price_label TEXT NOT NULL DEFAULT '',
    registration_url TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
`);

const DEFAULT_SETTINGS = {
  registration_url: 'https://www.helloasso.com/associations/safar-community',
  registration_label: "S'inscrire sur HelloAsso",
  registration_enabled: 'true',
  registration_open_new_tab: 'true',
  registration_closed_message: 'Les inscriptions pour la prochaine session ouvriront très bientôt.',
  helloasso_url: 'https://www.helloasso.com/associations/safar-community',
  announcement_banner: '',
  contact_email: 'contact@safar-community.fr',
  contact_address: '7 Chemin de la Côte Sainte Catherine, 92350 Le Plessis-Robinson',
  instagram_url: '',
};

const nowIso = () => new Date().toISOString();

const insertSettingStmt = db.prepare(
  'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)'
);
for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
  insertSettingStmt.run(k, v, nowIso());
}

const workshopCount = db.prepare('SELECT COUNT(*) AS count FROM workshops').get().count;
if (workshopCount === 0) {
  const insertWorkshop = db.prepare(`
    INSERT INTO workshops (title, category, description, schedule, location, price_label, registration_url, is_active, sort_order, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const seedWorkshops = [
    [
      'Coaching théâtral',
      'Théâtre & Coaching',
      'Développez votre imagination, osez expérimenter, exprimez-vous plus librement, prenez la parole devant les autres et découvrez de nouvelles facettes de vous-même dans une ambiance bienveillante et créative.',
      'Sessions régulières',
      'Le Plessis-Robinson & Paris',
      'À partir de 27 €',
      '',
      1,
      1,
    ],
    [
      'Théâtre amateur & Jeu scénique',
      'Arts vivants',
      'Pratique collective du théâtre amateur : travail du corps et de la voix, improvisation, lecture et mise en scène de textes contemporains et du répertoire dans un esprit de troupe.',
      'Ateliers hebdomadaires',
      'Le Plessis-Robinson (92)',
      'Adhésion & ateliers',
      '',
      1,
      2,
    ],
    [
      'Expression créative & Échanges interculturels',
      'Culture & Partage',
      'Rencontres artistiques, ateliers d’écriture, veillées conviviales et soirées culturelles pour créer du lien, partager nos histoires et célébrer la diversité culturelle.',
      'Événements mensuels',
      'Le Plessis-Robinson & Île-de-France',
      'Tarif associatif',
      '',
      1,
      3,
    ],
    [
      'Bien-être & Mouvement (Zumba Orientale)',
      'Bien-être',
      'Séances dynamiques d’une heure mêlant cardio, rythme et lâcher-prise pour se ressourcer, bouger avec plaisir et partager une énergie positive.',
      'Saison 2026 / 2027',
      'Paris 1er & Île-de-France',
      '10 € à 35 €',
      '',
      1,
      4,
    ],
  ];

  for (const w of seedWorkshops) {
    insertWorkshop.run(...w, nowIso());
  }
}

function getAllSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const result = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    result[row.key] = row.value;
  }
  return result;
}

function getWorkshops(onlyActive = false) {
  const sql = onlyActive
    ? 'SELECT * FROM workshops WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM workshops ORDER BY sort_order ASC, id ASC';
  return db.prepare(sql).all().map((row) => ({
    ...row,
    is_active: Boolean(row.is_active),
  }));
}

function signToken(user) {
  return jwt.sign(
    {
      sub: user.email,
      email: user.email,
      name: user.name || 'Administrateur',
      role: user.role || 'super-admin',
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ error: 'Authentification requise.' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ error: 'Session expirée ou invalide.' });
  }
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'safar.oussamma.tn', timestamp: nowIso() });
});

app.get('/api/public/site', (_req, res) => {
  res.json({
    association: {
      name: 'Safar Community',
      rna: 'W921011666',
      founded: 'Octobre 2025',
      city: 'Le Plessis-Robinson (Hauts-de-Seine)',
      domain: 'Arts vivants, culture et bien-être',
    },
    settings: getAllSettings(),
    workshops: getWorkshops(true),
  });
});

app.post('/api/auth/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis.' });
  }

  // 1) Optional local admin password override (useful for local/dev or custom setup)
  if (ADMIN_PASSWORD && email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const user = { email, name: 'Oussamma Admin', role: 'super-admin' };
    return res.json({ token: signToken(user), user });
  }

  // 2) Ecosystem authentication via oussamma.tn
  try {
    const upstream = await fetch(`${OUSSAMMA_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return res.status(401).json({
        error: data?.error || data?.message || 'Identifiants invalides.',
      });
    }

    const remoteUser = data.user || data;
    const role = String(remoteUser?.role || '').toLowerCase();
    const isSuperAdmin =
      role === 'super-admin' ||
      role === 'superadmin' ||
      role === 'admin' ||
      Boolean(remoteUser?.is_super_admin) ||
      email === ADMIN_EMAIL;

    if (!isSuperAdmin) {
      return res.status(403).json({
        error: 'Accès réservé aux administrateurs de l’écosystème.',
      });
    }

    const user = {
      email: remoteUser?.email || email,
      name: remoteUser?.name || remoteUser?.full_name || 'Administrateur',
      role: remoteUser?.role || 'super-admin',
    };
    return res.json({ token: signToken(user), user });
  } catch (err) {
    return res.status(502).json({
      error: "Impossible de joindre le service d'authentification oussamma.tn.",
    });
  }
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.get('/api/admin/site', requireAuth, (_req, res) => {
  res.json({
    settings: getAllSettings(),
    workshops: getWorkshops(false),
  });
});

app.put('/api/admin/settings', requireAuth, (req, res) => {
  const incoming = req.body?.settings || req.body || {};
  const allowedKeys = Object.keys(DEFAULT_SETTINGS);
  const upsert = db.prepare(`
    INSERT INTO settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `);

  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(incoming, key)) {
      const val = String(incoming[key] ?? '').trim();
      if (
        (key === 'registration_url' || key === 'helloasso_url' || key === 'instagram_url') &&
        val &&
        !/^https?:\/\//i.test(val)
      ) {
        return res.status(400).json({
          error: `Le lien "${key}" doit commencer par http:// ou https://`,
        });
      }
      upsert.run(key, val, nowIso());
    }
  }

  res.json({ settings: getAllSettings() });
});

app.post('/api/admin/workshops', requireAuth, (req, res) => {
  const {
    title,
    category = 'Atelier',
    description = '',
    schedule = '',
    location = '',
    price_label = '',
    registration_url = '',
    is_active = true,
    sort_order = 10,
  } = req.body || {};

  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Le titre est obligatoire.' });
  }
  if (registration_url && !/^https?:\/\//i.test(String(registration_url).trim())) {
    return res.status(400).json({ error: 'Le lien d’inscription doit commencer par http:// ou https://' });
  }

  const info = db
    .prepare(
      `INSERT INTO workshops (title, category, description, schedule, location, price_label, registration_url, is_active, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      String(title).trim(),
      String(category).trim(),
      String(description).trim(),
      String(schedule).trim(),
      String(location).trim(),
      String(price_label).trim(),
      String(registration_url).trim(),
      is_active ? 1 : 0,
      Number(sort_order) || 0,
      nowIso()
    );

  const created = db.prepare('SELECT * FROM workshops WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ workshop: { ...created, is_active: Boolean(created.is_active) } });
});

app.put('/api/admin/workshops/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM workshops WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Atelier introuvable.' });
  }

  const body = req.body || {};
  const registrationUrl =
    body.registration_url !== undefined ? String(body.registration_url).trim() : existing.registration_url;
  if (registrationUrl && !/^https?:\/\//i.test(registrationUrl)) {
    return res.status(400).json({ error: 'Le lien d’inscription doit commencer par http:// ou https://' });
  }

  db.prepare(
    `UPDATE workshops
     SET title = ?, category = ?, description = ?, schedule = ?, location = ?, price_label = ?, registration_url = ?, is_active = ?, sort_order = ?
     WHERE id = ?`
  ).run(
    body.title !== undefined ? String(body.title).trim() : existing.title,
    body.category !== undefined ? String(body.category).trim() : existing.category,
    body.description !== undefined ? String(body.description).trim() : existing.description,
    body.schedule !== undefined ? String(body.schedule).trim() : existing.schedule,
    body.location !== undefined ? String(body.location).trim() : existing.location,
    body.price_label !== undefined ? String(body.price_label).trim() : existing.price_label,
    registrationUrl,
    body.is_active !== undefined ? (body.is_active ? 1 : 0) : existing.is_active,
    body.sort_order !== undefined ? Number(body.sort_order) : existing.sort_order,
    id
  );

  const updated = db.prepare('SELECT * FROM workshops WHERE id = ?').get(id);
  res.json({ workshop: { ...updated, is_active: Boolean(updated.is_active) } });
});

app.delete('/api/admin/workshops/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM workshops WHERE id = ?').run(id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Atelier introuvable.' });
  }
  res.json({ deleted: true });
});

if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Safar Community server listening on http://0.0.0.0:${PORT}`);
});
