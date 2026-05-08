# Дизайн-документ: Веб-платформа корпоративных клиентов "Тринити" (интернет-провайдер)

## Обзор

Платформа — статическое SPA на чистом HTML/CSS/JavaScript без серверной части. Все данные хранятся в localStorage. Приложение состоит из набора HTML-страниц (или одной SPA с роутингом через hash), CSS-стилей и JS-модулей.

---

## Архитектура

```
trinity-platform/
├── index.html              # Точка входа / страница входа
├── dashboard.html          # Дашборд
├── tariffs.html            # Тарифы и подключения
├── traffic.html            # Статистика трафика
├── finance.html            # Финансы и платежи
├── support.html            # Техподдержка и заявки
├── notifications.html      # Уведомления
├── admin.html              # Административная панель
├── css/
│   ├── main.css            # Общие стили
│   ├── components.css      # Компоненты (карточки, таблицы, формы)
│   └── charts.css          # Стили для графиков
└── js/
    ├── storage.js          # Абстракция над localStorage
    ├── auth.js             # Аутентификация и сессии
    ├── router.js           # Hash-роутер
    ├── notifications.js    # Модуль уведомлений
    ├── tariffs.js          # Модуль тарифов
    ├── traffic.js          # Модуль статистики трафика
    ├── finance.js          # Модуль финансов
    ├── support.js          # Модуль заявок
    ├── admin.js            # Административная панель
    ├── charts.js           # Отрисовка графиков (Canvas API)
    ├── seed.js             # Начальные тестовые данные
    └── app.js              # Инициализация приложения
```

### Технологический стек

| Уровень | Технология |
|---|---|
| Разметка | HTML5 |
| Стили | CSS3 (CSS Variables, Flexbox, Grid) |
| Логика | Vanilla JavaScript (ES6+, модули) |
| Хранилище | localStorage (данные), sessionStorage (сессия) |
| Графики | Canvas API (без сторонних библиотек) |
| Тестирование | Jest + fast-check |

---

## Структура данных в localStorage

### Ключи хранилища

```
trinity_users          — массив пользователей
trinity_clients        — массив корпоративных клиентов
trinity_tariffs        — каталог тарифов
trinity_connections    — подключения клиентов
trinity_traffic        — статистика трафика по клиентам
trinity_invoices       — счета и платежи
trinity_tickets        — заявки в техподдержку
trinity_notifications  — уведомления пользователей
trinity_services       — дополнительные услуги
```

### Модели данных

#### User (Пользователь)

```javascript
{
  id: string,           // UUID
  email: string,
  passwordHash: string, // SHA-256 hex
  firstName: string,
  lastName: string,
  role: 'client_user' | 'client_admin' | 'admin',
  clientId: string | null,
  isActive: boolean,
  failedLoginAttempts: number,
  lockedUntil: number | null,  // timestamp
  createdAt: string            // ISO 8601
}
```

#### CorporateClient (Корпоративный клиент)

```javascript
{
  id: string,
  name: string,         // наименование организации
  inn: string,          // ИНН
  balance: number,      // баланс в рублях
  isActive: boolean,
  createdAt: string
}
```

#### Tariff (Тариф)

```javascript
{
  id: string,
  name: string,         // напр. "Бизнес 100"
  speedMbps: number,    // скорость в Мбит/с
  trafficLimitGB: number | null,  // null = безлимит
  pricePerMonth: number,
  isActive: boolean
}
```

#### Connection (Подключение)

```javascript
{
  id: string,
  clientId: string,
  tariffId: string,
  status: 'active' | 'suspended' | 'disconnected',
  suspendReason: string | null,
  ipAddress: string | null,
  connectedAt: string,
  services: string[]    // ID дополнительных услуг
}
```

#### TrafficRecord (Запись трафика)

```javascript
{
  id: string,
  clientId: string,
  date: string,         // YYYY-MM-DD
  incomingGB: number,
  outgoingGB: number
}
```

#### Invoice (Счёт)

```javascript
{
  id: string,
  clientId: string,
  number: string,       // напр. "INV-2024-00001"
  amount: number,
  description: string,
  status: 'paid' | 'pending' | 'overdue',
  issuedAt: string,
  paidAt: string | null
}
```

#### Ticket (Заявка)

```javascript
{
  id: string,
  ticketNumber: string, // напр. "TKT-2024-00001"
  clientId: string,
  createdByUserId: string,
  type: 'technical' | 'billing' | 'service_change' | 'other',
  subject: string,
  description: string,
  priority: 'low' | 'normal' | 'high',
  status: 'open' | 'in_progress' | 'resolved' | 'closed',
  messages: TicketMessage[],
  createdAt: string,
  updatedAt: string
}

// TicketMessage
{
  id: string,
  ticketId: string,
  authorId: string,
  authorRole: 'client' | 'support',
  content: string,
  createdAt: string
}
```

#### Notification (Уведомление)

```javascript
{
  id: string,
  userId: string,
  type: 'planned_works' | 'debt' | 'tariff_changed' | 'ticket_updated' | 'service_changed',
  title: string,
  body: string,
  isRead: boolean,
  createdAt: string
}
```

---

## Компоненты и модули

### storage.js — абстракция хранилища

```javascript
// Методы:
Storage.get(key)              // получить и распарсить JSON
Storage.set(key, value)       // сериализовать и сохранить
Storage.getAll(key)           // получить массив
Storage.findById(key, id)     // найти по id
Storage.save(key, item)       // добавить или обновить (upsert)
Storage.delete(key, id)       // удалить по id
Storage.filter(key, predicate) // отфильтровать массив
```

### auth.js — аутентификация

```javascript
// Методы:
Auth.login(email, password)   // проверка credentials, запись сессии
Auth.logout()                 // очистка sessionStorage
Auth.getCurrentUser()         // текущий пользователь из сессии
Auth.isAuthenticated()        // проверка активной сессии
Auth.checkInactivity()        // проверка 30-минутного таймаута
Auth.incrementFailedAttempts(userId)
Auth.isLocked(userId)         // проверка блокировки
```

### router.js — hash-роутер

```javascript
// Маршруты:
#/login
#/dashboard
#/tariffs
#/traffic
#/finance
#/support
#/notifications
#/admin
```

### charts.js — графики на Canvas

```javascript
// Методы:
Charts.renderBarChart(canvasId, data, options)
Charts.renderLineChart(canvasId, data, options)
Charts.renderDonutChart(canvasId, data, options)
```

---

## Свойства корректности

### Свойство 1: Блокировка после неудачных попыток входа
*Для любого* пользователя, если он трижды подряд вводит неверный пароль, система должна заблокировать вход на 15 минут.
**Validates: Requirements 1.3**

---

### Свойство 2: Изоляция данных клиентов
*Для любого* запроса данных (заявки, счета, трафик), система должна возвращать только данные клиента текущего пользователя.
**Validates: Requirements 8.5**

---

### Свойство 3: Уникальность номера заявки
*Для любых* двух созданных заявок их номера (ticketNumber) должны быть различны.
**Validates: Requirements 6.2**

---

### Свойство 4: Валидация обязательных полей заявки
*Для любого* запроса на создание заявки с хотя бы одним незаполненным обязательным полем, система должна отклонить создание.
**Validates: Requirements 6.4**

---

### Свойство 5: Корректность счётчика непрочитанных уведомлений
*Для любого* пользователя, после отметки уведомления как прочитанного, счётчик должен уменьшиться ровно на 1 (если уведомление было непрочитанным).
**Validates: Requirements 7.2**

---

### Свойство 6: Идемпотентность отметки уведомления как прочитанного
*Для любого* уведомления, повторная отметка уже прочитанного уведомления не должна изменять счётчик.
**Validates: Requirements 7.4**

---

### Свойство 7: Корректность расчёта суммарного трафика
*Для любого* набора записей трафика за период, суммарный трафик должен равняться сумме всех дневных значений.
**Validates: Requirements 4.2**

---

### Свойство 8: Предупреждение при превышении 80% лимита трафика
*Для любого* тарифа с лимитом, если использовано ≥ 80% лимита, предупреждение должно отображаться.
**Validates: Requirements 4.5**

---

## Обработка ошибок

- Ошибки валидации форм: отображать inline-сообщения рядом с полем
- Отсутствие данных в localStorage: инициализировать seed-данными при первом запуске
- Истечение сессии: редирект на #/login с сообщением
- Несанкционированный доступ: редирект на #/login

---

## Стратегия тестирования

### Библиотеки

| Тип | Библиотека |
|---|---|
| Юнит-тесты | Jest |
| PBT | fast-check |

### Конфигурация PBT

- Минимум **100 итераций** на каждый тест свойства
- Тег: `// Feature: trinity-corporate-platform, Property N: <текст>`

### Покрытие

| Модуль | Юнит-тесты | PBT |
|---|---|---|
| auth.js | Вход, блокировка, сессия | Свойство 1 |
| storage.js | CRUD, изоляция | Свойство 2 |
| support.js | Создание заявок, валидация | Свойства 3, 4 |
| notifications.js | Счётчик, идемпотентность | Свойства 5, 6 |
| traffic.js | Расчёт трафика, предупреждения | Свойства 7, 8 |
