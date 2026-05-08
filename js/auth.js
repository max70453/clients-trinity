const Auth = {
  SESSION_KEY: 'trinity_session',
  INACTIVITY_LIMIT: 30 * 60 * 1000, // 30 минут
  MAX_ATTEMPTS: 3,
  LOCK_DURATION: 15 * 60 * 1000, // 15 минут

  async hashPassword(password) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  },

  async login(email, password) {
    const users = Storage.getAll('trinity_users');
    const user = users.find(u => u.email === email && u.isActive);
    if (!user) return { success: false, error: 'Неверный логин или пароль' };

    if (this.isLocked(user)) {
      const remaining = Math.ceil((user.lockedUntil - Date.now()) / 60000);
      return { success: false, error: `Аккаунт заблокирован. Попробуйте через ${remaining} мин.` };
    }

    const hash = await this.hashPassword(password);
    if (hash !== user.passwordHash) {
      this.incrementFailedAttempts(user);
      const updated = Storage.findById('trinity_users', user.id);
      if (updated.failedLoginAttempts >= this.MAX_ATTEMPTS) {
        return { success: false, error: 'Аккаунт заблокирован на 15 минут.' };
      }
      return { success: false, error: 'Неверный логин или пароль' };
    }

    this.resetFailedAttempts(user);
    const session = { userId: user.id, role: user.role, clientId: user.clientId, lastActivity: Date.now() };
    sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    return { success: true, user };
  },

  logout() {
    sessionStorage.removeItem(this.SESSION_KEY);
    window.location.href = 'index.html';
  },

  getCurrentUser() {
    try {
      const session = JSON.parse(sessionStorage.getItem(this.SESSION_KEY));
      if (!session) return null;
      return Storage.findById('trinity_users', session.userId);
    } catch { return null; }
  },

  getSession() {
    try { return JSON.parse(sessionStorage.getItem(this.SESSION_KEY)); } catch { return null; }
  },

  isAuthenticated() {
    const session = this.getSession();
    if (!session) return false;
    if (Date.now() - session.lastActivity > this.INACTIVITY_LIMIT) {
      this.logout();
      return false;
    }
    this.touchActivity();
    return true;
  },

  touchActivity() {
    const session = this.getSession();
    if (session) {
      session.lastActivity = Date.now();
      sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    }
  },

  requireAuth() {
    if (!this.isAuthenticated()) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  },

  requireAdmin() {
    const session = this.getSession();
    if (!session || session.role !== 'admin') {
      window.location.href = 'dashboard.html';
      return false;
    }
    return true;
  },

  isLocked(user) {
    return user.lockedUntil && user.lockedUntil > Date.now();
  },

  incrementFailedAttempts(user) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= this.MAX_ATTEMPTS) {
      user.lockedUntil = Date.now() + this.LOCK_DURATION;
    }
    Storage.save('trinity_users', user);
  },

  resetFailedAttempts(user) {
    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
    Storage.save('trinity_users', user);
  }
};
