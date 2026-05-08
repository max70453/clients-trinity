const Notifications = {
  getForUser(userId) {
    return Storage.filter('trinity_notifications', n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getUnreadCount(userId) {
    return Storage.filter('trinity_notifications', n => n.userId === userId && !n.isRead).length;
  },

  markRead(id) {
    const n = Storage.findById('trinity_notifications', id);
    if (n && !n.isRead) {
      n.isRead = true;
      Storage.save('trinity_notifications', n);
      return true;
    }
    return false;
  },

  markAllRead(userId) {
    const all = Storage.getAll('trinity_notifications');
    all.forEach(n => { if (n.userId === userId) n.isRead = true; });
    Storage.set('trinity_notifications', all);
  },

  add(userId, type, title, body) {
    const n = {
      id: 'n_' + Date.now() + '_' + Math.random().toString(36).slice(2),
      userId, type, title, body,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    Storage.save('trinity_notifications', n);
    updateNotificationBadge();
    return n;
  },

  typeLabel(type) {
    const map = {
      planned_works: 'Плановые работы',
      debt: 'Задолженность',
      tariff_changed: 'Смена тарифа',
      ticket_updated: 'Заявка обновлена',
      service_changed: 'Изменение услуг'
    };
    return map[type] || type;
  },

  typeIcon(type) {
    const map = {
      planned_works: '🔧',
      debt: '⚠️',
      tariff_changed: '📋',
      ticket_updated: '🎫',
      service_changed: '⚙️'
    };
    return map[type] || '🔔';
  }
};

function updateNotificationBadge() {
  const user = Auth.getCurrentUser();
  if (!user) return;
  const count = Notifications.getUnreadCount(user.id);
  document.querySelectorAll('.notif-badge').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'inline-flex' : 'none';
  });
}
