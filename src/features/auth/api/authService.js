// ============================================================
// LAYER 1 — API SERVICE: auth
// Handles all authentication logic against localStorage
// (swap fetch calls here when a real backend is available)
// ============================================================

const USERS_KEY      = 'cmt_users';
const SESSION_KEY    = 'cmt_session';
const LOGGED_OUT_KEY = 'cmt_logged_out';

const delay = (ms = 400) => new Promise(r => setTimeout(r, ms));

// ── Helpers ─────────────────────────────────────────────────
const readUsers   = () => JSON.parse(localStorage.getItem(USERS_KEY)  ?? '[]');
const writeUsers  = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));
const readSession = () => JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
const writeSession = (s) => localStorage.setItem(SESSION_KEY, JSON.stringify(s));
const clearSession = () => localStorage.removeItem(SESSION_KEY);

function hashPassword(pass) {
  // Minimal deterministic hash (not cryptographic — replace with bcrypt on a real server)
  let h = 5381;
  for (let i = 0; i < pass.length; i++) h = (h << 5) + h + pass.charCodeAt(i);
  return (h >>> 0).toString(16);
}

// ── Public API ───────────────────────────────────────────────
export const authService = {
  /**
   * Register a new user.
   * @returns {{ user, token }}
   */
  async register({ name, email, password }) {
    await delay();
    const users = readUsers();
    const normalizedEmail = email.toLowerCase().trim();

    if (users.find(u => u.email?.toLowerCase().trim() === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const user = {
      id:        crypto.randomUUID(),
      name:      name.trim(),
      email:     normalizedEmail,
      password:  hashPassword(password),
      balance:   100_000, // paper-trading starting balance (USD)
      createdAt: new Date().toISOString(),
    };

    writeUsers([...users, user]);

    const session = { userId: user.id, token: crypto.randomUUID(), createdAt: Date.now() };
    localStorage.removeItem(LOGGED_OUT_KEY);
    writeSession(session);

    const { password: _pw, ...safeUser } = user;
    return { user: safeUser, token: session.token };
  },

  /**
   * Login with email + password.
   * @returns {{ user, token }}
   */
  async login({ email, password }) {
    await delay();
    const users = readUsers();
    const user  = users.find(u => u.email === email.toLowerCase().trim());

    if (!user || user.password !== hashPassword(password)) {
      throw new Error('Invalid email or password.');
    }

    const session = { userId: user.id, token: crypto.randomUUID(), createdAt: Date.now() };
    localStorage.removeItem(LOGGED_OUT_KEY);
    writeSession(session);

    const { password: _pw, ...safeUser } = user;
    return { user: safeUser, token: session.token };
  },

  /** Sign the current user out. */
  async logout() {
    await delay(150);
    localStorage.setItem(LOGGED_OUT_KEY, '1');
    clearSession();
  },

  /** Restore session from localStorage — returns demo session on first visit unless logged out. */
  async restoreSession() {
    if (localStorage.getItem(LOGGED_OUT_KEY) === '1') {
      return null;
    }

    const users = readUsers();
    const session = readSession();
    if (session) {
      const user = users.find(u => u.id === session.userId);
      if (user) {
        const { password: _pw, ...safeUser } = user;
        return { user: safeUser, token: session.token };
      }
    }

    // Default Demo Trader so the terminal is immediately usable, persisted in cmt_users
    let demoUser = users.find(u => u.id === 'demo-trader-01');
    if (!demoUser) {
      demoUser = {
        id:        'demo-trader-01',
        name:      'Alex Vance',
        email:     'trader@terminal.crypto',
        password:  hashPassword('demo1234'),
        balance:   100_000,
        createdAt: new Date().toISOString(),
      };
      writeUsers([...users, demoUser]);
    }

    const demoSession = { userId: demoUser.id, token: 'demo-session-token', createdAt: Date.now() };
    writeSession(demoSession);

    const { password: _pw, ...safeDemoUser } = demoUser;
    return { user: safeDemoUser, token: demoSession.token };
  },

  /** Update user balance (after a trade). */
  async updateBalance(userId, newBalance) {
    const users   = readUsers();
    const updated = users.map(u => u.id === userId ? { ...u, balance: newBalance } : u);
    writeUsers(updated);
  },
};
