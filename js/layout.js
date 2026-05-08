// Общий layout: sidebar + topbar
function renderLayout(activePage, pageTitle) {
  const user = Auth.getCurrentUser();
  if (!user) return;

  const session = Auth.getSession();
  const client = session.clientId ? Storage.findById('trinity_clients', session.clientId) : null;

  const navItems = [
    { id: 'dashboard',      icon: '🏠', label: 'Дашборд',       href: 'dashboard.html' },
    { id: 'tariffs',        icon: '📡', label: 'Тарифы',         href: 'tariffs.html' },
    { id: 'traffic',        icon: '📊', label: 'Трафик',         href: 'traffic.html' },
    { id: 'finance',        icon: '💳', label: 'Финансы',        href: 'finances.html' },
    { id: 'support',        icon: '🎫', label: 'Поддержка',      href: 'support.html' },
    { id: 'notifications',  icon: '🔔', label: 'Уведомления',    href: 'notifications.html' },
  ];
  if (session.role === 'admin') {
    navItems.push({ id: 'admin', icon: '⚙️', label: 'Администрирование', href: 'admin.html' });
  }

  const unread = Notifications.getUnreadCount(user.id);

  const navHtml = navItems.map(item => `
    <div class="nav-item ${activePage === item.id ? 'active' : ''}" onclick="window.location.href='${item.href}'">
      <span class="nav-icon">${item.icon}</span>
      <span>${item.label}</span>
      ${item.id === 'notifications' && unread > 0 ? `<span class="notif-badge" style="position:static;margin-left:auto">${unread}</span>` : ''}
    </div>
  `).join('');

  document.body.innerHTML = `
    <div class="app-layout">
      <aside class="sidebar">
        <div class="sidebar-logo">
          <div class="logo-text">
          <img src="logo.png" alt="Логотип" style="height:32px;">
          Тринити
          </div>
          <div class="logo-sub">Личный кабинет</div>
        </div>
        <nav class="sidebar-nav">${navHtml}</nav>
        <div class="sidebar-footer">
          <div class="sidebar-user">
            <strong>${user.firstName} ${user.lastName}</strong>
            ${client ? client.name : 'Администратор'}
          </div>
          <button class="btn btn-secondary btn-sm btn-full" onclick="Auth.logout()">Выйти</button>
        </div>
      </aside>
      <div class="main-content">
        <header class="topbar">
          <span class="topbar-title">${pageTitle}</span>
          <div class="topbar-right">
            <button class="notif-btn" onclick="window.location.href='notifications.html'" title="Уведомления">
              🔔 <span class="notif-badge">${unread > 0 ? unread : ''}</span>
            </button>
            <span class="text-muted">${user.firstName} ${user.lastName}</span>
          </div>
        </header>
        <main class="page-content" id="pageContent"></main>
      </div>
    </div>
  `;

  // Таймер неактивности
  ['click','keydown','mousemove'].forEach(ev =>
    document.addEventListener(ev, () => Auth.touchActivity(), { passive: true })
  );
  setInterval(() => { if (!Auth.isAuthenticated()) window.location.href = 'index.html'; }, 60000);
}
