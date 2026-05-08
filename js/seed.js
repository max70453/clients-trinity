const SEED_VERSION = '3';

function seedData() {
  if (localStorage.getItem('trinity_seeded') === SEED_VERSION) return;
  // Сброс старых данных при смене версии
  ['trinity_tariffs','trinity_services','trinity_clients','trinity_users',
   'trinity_connections','trinity_traffic','trinity_invoices','trinity_tickets','trinity_notifications']
    .forEach(k => localStorage.removeItem(k));

  // ── Тарифы ──────────────────────────────────────────────────────────────
  Storage.set('trinity_tariffs', [
    { id: 't1', name: 'Старт 50',      speedMbps: 50,   trafficLimitGB: 300,  pricePerMonth: 1200, isActive: true },
    { id: 't2', name: 'Бизнес 100',    speedMbps: 100,  trafficLimitGB: null, pricePerMonth: 2500, isActive: true },
    { id: 't3', name: 'Бизнес 500',    speedMbps: 500,  trafficLimitGB: null, pricePerMonth: 4500, isActive: true },
    { id: 't4', name: 'Корпоратив 1G', speedMbps: 1000, trafficLimitGB: null, pricePerMonth: 8900, isActive: true },
    { id: 't5', name: 'Эконом 20',     speedMbps: 20,   trafficLimitGB: 150,  pricePerMonth: 700,  isActive: true }
  ]);

  // ── Дополнительные услуги ────────────────────────────────────────────────
  Storage.set('trinity_services', [
    { id: 's1', name: 'Статический IP',    pricePerMonth: 300 },
    { id: 's2', name: 'Антивирус Dr.Web',  pricePerMonth: 200 },
    { id: 's3', name: 'Резервный канал',   pricePerMonth: 1500 },
    { id: 's4', name: 'Защита от DDoS',    pricePerMonth: 2000 },
    { id: 's5', name: 'Облачный бэкап',    pricePerMonth: 500 }
  ]);

  // ── Клиенты ──────────────────────────────────────────────────────────────
  Storage.set('trinity_clients', [
    { id: 'c1', name: 'ООО «Альфа Технологии»',   inn: '7701234567', balance: 5800,   isActive: true,  createdAt: '2023-06-15T10:00:00Z' },
    { id: 'c2', name: 'АО «БетаСтрой»',           inn: '7709876543', balance: -320,   isActive: true,  createdAt: '2023-09-20T09:00:00Z' },
    { id: 'c3', name: 'ЗАО «Гамма Логистик»',     inn: '5010056789', balance: 12400,  isActive: true,  createdAt: '2024-01-10T08:00:00Z' },
    { id: 'c4', name: 'ООО «Дельта Медиа»',       inn: '7725334411', balance: 0,      isActive: true,  createdAt: '2024-02-28T11:00:00Z' },
    { id: 'c5', name: 'ИП Ефремов А.В.',           inn: '772512345678', balance: 1500, isActive: false, createdAt: '2023-03-01T07:00:00Z' }
  ]);

  // ── Пользователи (пароль для всех: password123)
  // SHA-256("password123") = ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f
  const PH = 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f';
  Storage.set('trinity_users', [
    { id: 'u0', email: 'admin@trinity.ru',    passwordHash: PH, firstName: 'Иван',     lastName: 'Петров',    role: 'admin',        clientId: null, isActive: true, failedLoginAttempts: 0, lockedUntil: null, createdAt: '2023-01-01T00:00:00Z' },
    { id: 'u1', email: 'user@alpha.ru',       passwordHash: PH, firstName: 'Мария',    lastName: 'Иванова',   role: 'client_admin', clientId: 'c1', isActive: true, failedLoginAttempts: 0, lockedUntil: null, createdAt: '2023-06-16T00:00:00Z' },
    { id: 'u2', email: 'tech@alpha.ru',       passwordHash: PH, firstName: 'Дмитрий',  lastName: 'Козлов',    role: 'client_user',  clientId: 'c1', isActive: true, failedLoginAttempts: 0, lockedUntil: null, createdAt: '2023-07-01T00:00:00Z' },
    { id: 'u3', email: 'user@beta.ru',        passwordHash: PH, firstName: 'Алексей',  lastName: 'Смирнов',   role: 'client_admin', clientId: 'c2', isActive: true, failedLoginAttempts: 0, lockedUntil: null, createdAt: '2023-09-21T00:00:00Z' },
    { id: 'u4', email: 'user@gamma.ru',       passwordHash: PH, firstName: 'Светлана', lastName: 'Орлова',    role: 'client_admin', clientId: 'c3', isActive: true, failedLoginAttempts: 0, lockedUntil: null, createdAt: '2024-01-11T00:00:00Z' },
    { id: 'u5', email: 'user@delta.ru',       passwordHash: PH, firstName: 'Николай',  lastName: 'Фёдоров',   role: 'client_admin', clientId: 'c4', isActive: true, failedLoginAttempts: 0, lockedUntil: null, createdAt: '2024-03-01T00:00:00Z' },
    { id: 'u6', email: 'efremov@mail.ru',     passwordHash: PH, firstName: 'Андрей',   lastName: 'Ефремов',   role: 'client_admin', clientId: 'c5', isActive: false, failedLoginAttempts: 0, lockedUntil: null, createdAt: '2023-03-02T00:00:00Z' }
  ]);

  // ── Подключения ──────────────────────────────────────────────────────────
  Storage.set('trinity_connections', [
    { id: 'cn1', clientId: 'c1', tariffId: 't2', status: 'active',      suspendReason: null,             ipAddress: '195.10.20.30',  connectedAt: '2023-06-15T12:00:00Z', services: ['s1','s2','s4'] },
    { id: 'cn2', clientId: 'c2', tariffId: 't5', status: 'suspended',   suspendReason: 'Задолженность',  ipAddress: null,            connectedAt: '2023-09-20T12:00:00Z', services: [] },
    { id: 'cn3', clientId: 'c3', tariffId: 't4', status: 'active',      suspendReason: null,             ipAddress: '91.200.14.55',  connectedAt: '2024-01-10T10:00:00Z', services: ['s1','s3','s4','s5'] },
    { id: 'cn4', clientId: 'c4', tariffId: 't2', status: 'active',      suspendReason: null,             ipAddress: '178.33.44.12',  connectedAt: '2024-02-28T12:00:00Z', services: ['s2'] },
    { id: 'cn5', clientId: 'c5', tariffId: 't1', status: 'disconnected', suspendReason: 'Расторжение договора', ipAddress: null,     connectedAt: '2023-03-01T12:00:00Z', services: [] }
  ]);

  // ── Трафик (90 дней для каждого активного клиента) ───────────────────────
  const trafficRecords = [];
  const trafficProfiles = {
    c1: { inBase: 35, inVar: 20, outBase: 8,  outVar: 5  },  // Бизнес 100, активный
    c2: { inBase: 8,  inVar: 5,  outBase: 2,  outVar: 1  },  // Эконом 20, мало трафика
    c3: { inBase: 90, inVar: 50, outBase: 25, outVar: 15 },  // Корпоратив 1G, много
    c4: { inBase: 20, inVar: 15, outBase: 5,  outVar: 3  },  // Бизнес 100, средний
  };
  for (const [clientId, p] of Object.entries(trafficProfiles)) {
    for (let i = 89; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      // Меньше трафика в выходные
      const dow = d.getDay();
      const wkFactor = (dow === 0 || dow === 6) ? 0.3 : 1;
      trafficRecords.push({
        id: `tr_${clientId}_${i}`,
        clientId,
        date: d.toISOString().slice(0, 10),
        incomingGB: +((p.inBase + Math.random() * p.inVar) * wkFactor).toFixed(2),
        outgoingGB: +((p.outBase + Math.random() * p.outVar) * wkFactor).toFixed(2)
      });
    }
  }
  Storage.set('trinity_traffic', trafficRecords);

  // ── Счета (последние 6 месяцев) ──────────────────────────────────────────
  const invoices = [];
  let invNum = 1;
  const billingData = [
    { clientId: 'c1', tariffPrice: 2500, services: ['s1','s2','s4'], servicesPrices: [300,200,2000] },
    { clientId: 'c2', tariffPrice: 700,  services: [],               servicesPrices: [] },
    { clientId: 'c3', tariffPrice: 8900, services: ['s1','s3','s4','s5'], servicesPrices: [300,1500,2000,500] },
    { clientId: 'c4', tariffPrice: 2500, services: ['s2'],           servicesPrices: [200] },
  ];
  for (let m = 5; m >= 0; m--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - m);
    const monthName = d.toLocaleString('ru', { month: 'long', year: 'numeric' });
    for (const b of billingData) {
      const total = b.tariffPrice + b.servicesPrices.reduce((s, p) => s + p, 0);
      const isPast = m > 0;
      const isRecent = m === 1;
      const status = isPast ? 'paid' : (b.clientId === 'c2' ? 'overdue' : 'pending');
      const paidAt = isPast ? new Date(d.getTime() + 5 * 86400000).toISOString() : null;
      invoices.push({
        id: `inv${invNum}`,
        clientId: b.clientId,
        number: `INV-${d.getFullYear()}-${String(invNum).padStart(5,'0')}`,
        amount: total,
        description: `Абонентская плата за ${monthName}`,
        status,
        issuedAt: d.toISOString(),
        paidAt
      });
      invNum++;
    }
  }
  // Дополнительный счёт за подключение для c3
  invoices.push({
    id: 'inv_setup_c3', clientId: 'c3', number: 'INV-2024-00099',
    amount: 3000, description: 'Единовременная плата за подключение',
    status: 'paid', issuedAt: '2024-01-10T00:00:00Z', paidAt: '2024-01-12T00:00:00Z'
  });
  Storage.set('trinity_invoices', invoices);

  // ── Заявки ───────────────────────────────────────────────────────────────
  Storage.set('trinity_tickets', [
    {
      id: 'tkt1', ticketNumber: 'TKT-2024-00001', clientId: 'c1', createdByUserId: 'u1',
      type: 'technical', subject: 'Нестабильное соединение по вечерам',
      description: 'Каждый день с 19:00 до 22:00 скорость падает до 5 Мбит/с. Проверьте линию.',
      priority: 'high', status: 'resolved',
      messages: [
        { id: 'm1_1', ticketId: 'tkt1', authorId: 'u1',  authorRole: 'client',  content: 'Каждый день с 19:00 до 22:00 скорость падает до 5 Мбит/с. Проверьте линию.', createdAt: '2024-02-10T14:00:00Z' },
        { id: 'm1_2', ticketId: 'tkt1', authorId: 'u0',  authorRole: 'support', content: 'Принято в работу. Обнаружена перегрузка на узловом оборудовании. Устраняем.', createdAt: '2024-02-10T16:00:00Z' },
        { id: 'm1_3', ticketId: 'tkt1', authorId: 'u0',  authorRole: 'support', content: 'Проблема устранена. Оборудование заменено. Проверьте соединение.', createdAt: '2024-02-12T10:00:00Z' },
        { id: 'm1_4', ticketId: 'tkt1', authorId: 'u1',  authorRole: 'client',  content: 'Подтверждаю, всё работает стабильно. Спасибо!', createdAt: '2024-02-12T18:00:00Z' }
      ],
      createdAt: '2024-02-10T14:00:00Z', updatedAt: '2024-02-12T18:00:00Z'
    },
    {
      id: 'tkt2', ticketNumber: 'TKT-2024-00002', clientId: 'c1', createdByUserId: 'u2',
      type: 'service_change', subject: 'Подключить защиту от DDoS',
      description: 'Хотим подключить услугу "Защита от DDoS" для нашего IP-адреса.',
      priority: 'normal', status: 'closed',
      messages: [
        { id: 'm2_1', ticketId: 'tkt2', authorId: 'u2', authorRole: 'client',  content: 'Хотим подключить услугу "Защита от DDoS" для нашего IP-адреса.', createdAt: '2024-02-20T09:00:00Z' },
        { id: 'm2_2', ticketId: 'tkt2', authorId: 'u0', authorRole: 'support', content: 'Услуга подключена. Защита активна для IP 195.10.20.30.', createdAt: '2024-02-20T14:00:00Z' }
      ],
      createdAt: '2024-02-20T09:00:00Z', updatedAt: '2024-02-20T14:00:00Z'
    },
    {
      id: 'tkt3', ticketNumber: 'TKT-2024-00003', clientId: 'c2', createdByUserId: 'u3',
      type: 'billing', subject: 'Вопрос по задолженности',
      description: 'Прошу разъяснить причину задолженности и предоставить реквизиты для оплаты.',
      priority: 'high', status: 'in_progress',
      messages: [
        { id: 'm3_1', ticketId: 'tkt3', authorId: 'u3', authorRole: 'client',  content: 'Прошу разъяснить причину задолженности и предоставить реквизиты для оплаты.', createdAt: '2024-03-15T10:00:00Z' },
        { id: 'm3_2', ticketId: 'tkt3', authorId: 'u0', authorRole: 'support', content: 'Задолженность 320 ₽ за март. Реквизиты: р/с 40702810000000012345, БИК 044525225.', createdAt: '2024-03-15T12:00:00Z' },
        { id: 'm3_3', ticketId: 'tkt3', authorId: 'u3', authorRole: 'client',  content: 'Оплата отправлена. Когда восстановят подключение?', createdAt: '2024-03-16T09:00:00Z' }
      ],
      createdAt: '2024-03-15T10:00:00Z', updatedAt: '2024-03-16T09:00:00Z'
    },
    {
      id: 'tkt4', ticketNumber: 'TKT-2024-00004', clientId: 'c3', createdByUserId: 'u4',
      type: 'technical', subject: 'Настройка BGP-сессии',
      description: 'Необходима помощь в настройке BGP для нашего автономного маршрутизатора.',
      priority: 'normal', status: 'in_progress',
      messages: [
        { id: 'm4_1', ticketId: 'tkt4', authorId: 'u4', authorRole: 'client',  content: 'Необходима помощь в настройке BGP для нашего автономного маршрутизатора. ASN: 65001.', createdAt: '2024-03-18T11:00:00Z' },
        { id: 'm4_2', ticketId: 'tkt4', authorId: 'u0', authorRole: 'support', content: 'Передали задачу сетевому инженеру. Свяжемся в течение рабочего дня.', createdAt: '2024-03-18T13:00:00Z' }
      ],
      createdAt: '2024-03-18T11:00:00Z', updatedAt: '2024-03-18T13:00:00Z'
    },
    {
      id: 'tkt5', ticketNumber: 'TKT-2024-00005', clientId: 'c4', createdByUserId: 'u5',
      type: 'service_change', subject: 'Смена тарифа на Бизнес 500',
      description: 'Хотим перейти на тариф Бизнес 500. Когда возможно переключение?',
      priority: 'low', status: 'open',
      messages: [
        { id: 'm5_1', ticketId: 'tkt5', authorId: 'u5', authorRole: 'client', content: 'Хотим перейти на тариф Бизнес 500. Когда возможно переключение?', createdAt: '2024-03-20T15:00:00Z' }
      ],
      createdAt: '2024-03-20T15:00:00Z', updatedAt: '2024-03-20T15:00:00Z'
    },
    {
      id: 'tkt6', ticketNumber: 'TKT-2024-00006', clientId: 'c1', createdByUserId: 'u1',
      type: 'technical', subject: 'Запрос статистики за прошлый год',
      description: 'Нужна детальная статистика трафика за 2023 год для отчётности.',
      priority: 'low', status: 'open',
      messages: [
        { id: 'm6_1', ticketId: 'tkt6', authorId: 'u1', authorRole: 'client', content: 'Нужна детальная статистика трафика за 2023 год для отчётности.', createdAt: '2024-03-22T10:00:00Z' }
      ],
      createdAt: '2024-03-22T10:00:00Z', updatedAt: '2024-03-22T10:00:00Z'
    }
  ]);

  // ── Уведомления ──────────────────────────────────────────────────────────
  Storage.set('trinity_notifications', [
    // c1 — Альфа
    { id: 'n1',  userId: 'u1', type: 'planned_works',  title: 'Плановые работы 15 апреля',   body: '15 апреля с 02:00 до 04:00 плановые технические работы на узле. Возможны кратковременные перерывы в работе сети.', isRead: false, createdAt: '2024-04-10T09:00:00Z' },
    { id: 'n2',  userId: 'u1', type: 'ticket_updated', title: 'Заявка TKT-2024-00001 решена', body: 'Ваша заявка по нестабильному соединению успешно решена.', isRead: true,  createdAt: '2024-02-12T10:00:00Z' },
    { id: 'n3',  userId: 'u1', type: 'service_changed', title: 'Услуга подключена',           body: 'Услуга "Защита от DDoS" успешно подключена для вашего IP-адреса.', isRead: true, createdAt: '2024-02-20T14:00:00Z' },
    { id: 'n4',  userId: 'u2', type: 'planned_works',  title: 'Плановые работы 15 апреля',   body: '15 апреля с 02:00 до 04:00 плановые технические работы на узле.', isRead: false, createdAt: '2024-04-10T09:00:00Z' },
    { id: 'n5',  userId: 'u2', type: 'ticket_updated', title: 'Заявка TKT-2024-00002',        body: 'Услуга "Защита от DDoS" подключена.', isRead: false, createdAt: '2024-02-20T14:00:00Z' },
    // c2 — Бета
    { id: 'n6',  userId: 'u3', type: 'debt',           title: 'Задолженность по счёту',       body: 'На вашем лицевом счёте задолженность 320 ₽. Пополните баланс для восстановления услуг.', isRead: false, createdAt: '2024-03-20T08:00:00Z' },
    { id: 'n7',  userId: 'u3', type: 'ticket_updated', title: 'Заявка TKT-2024-00003',        body: 'Ваша заявка принята. Реквизиты для оплаты отправлены.', isRead: false, createdAt: '2024-03-15T12:00:00Z' },
    { id: 'n8',  userId: 'u3', type: 'planned_works',  title: 'Плановые работы 15 апреля',   body: '15 апреля с 02:00 до 04:00 плановые технические работы.', isRead: true,  createdAt: '2024-04-10T09:00:00Z' },
    // c3 — Гамма
    { id: 'n9',  userId: 'u4', type: 'planned_works',  title: 'Плановые работы 15 апреля',   body: '15 апреля с 02:00 до 04:00 плановые технические работы на узле.', isRead: false, createdAt: '2024-04-10T09:00:00Z' },
    { id: 'n10', userId: 'u4', type: 'ticket_updated', title: 'Заявка TKT-2024-00004',        body: 'Ваша заявка по настройке BGP передана сетевому инженеру.', isRead: false, createdAt: '2024-03-18T13:00:00Z' },
    { id: 'n11', userId: 'u4', type: 'tariff_changed', title: 'Тариф изменён',                body: 'Ваш тариф изменён на "Корпоратив 1G". Изменения вступили в силу.', isRead: true,  createdAt: '2024-01-15T10:00:00Z' },
    // c4 — Дельта
    { id: 'n12', userId: 'u5', type: 'planned_works',  title: 'Плановые работы 15 апреля',   body: '15 апреля с 02:00 до 04:00 плановые технические работы.', isRead: false, createdAt: '2024-04-10T09:00:00Z' },
    { id: 'n13', userId: 'u5', type: 'ticket_updated', title: 'Заявка TKT-2024-00005',        body: 'Ваша заявка на смену тарифа принята в обработку.', isRead: false, createdAt: '2024-03-20T15:30:00Z' }
  ]);

  localStorage.setItem('trinity_seeded', SEED_VERSION);
}

// Сброс данных (для разработки)
function resetSeed() {
  const keys = ['trinity_tariffs','trinity_services','trinity_clients','trinity_users',
    'trinity_connections','trinity_traffic','trinity_invoices','trinity_tickets','trinity_notifications','trinity_seeded'];
  keys.forEach(k => localStorage.removeItem(k));
  seedData();
  window.location.reload();
}
