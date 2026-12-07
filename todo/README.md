# Список дел: Express и база данных

Автор: Александр Самойленко (`ansamoylenko`).
Приложение: https://todo.194-226-122-184.sslip.io/

## Что сделано

Express-приложение хранит дела в PostgreSQL и отдаёт их по REST API. Интерфейс — одна HTML-страница на чистом JavaScript: пользователь вводит токен, видит свои логин и ФИО, выбирает `runId` и может добавлять, переименовывать, отмечать и удалять дела. Токен хранится только в `sessionStorage` вкладки и в исходниках не встречается.

Логин и ФИО берутся из переменных окружения `AUTHOR_LOGIN` и `AUTHOR_FULLNAME`. Сервер сам задаёт `id`, `ownerLogin`, `createdAt` и `done=false`, поэтому клиент не может подменить владельца. Все запросы параметризованы, все маршруты `/api/` закрыты Bearer-токеном (сравнение через `timingSafeEqual`). Лишние поля, неверные типы, битый JSON и неверный UUID дают 400, отсутствующее дело — 404, недоступная БД — 503. Ответ всегда `{"error": "..."}`.

Структура: `index.js` читает конфигурацию, применяет `schema.sql` и запускает сервер; `app.js` содержит маршруты и валидацию; `public/index.html` — интерфейс. Таблица создаётся при старте, поэтому данные переживают перезапуск приложения.

## Схема данных

| Поле API | Столбец | Тип PostgreSQL |
|----------|---------|----------------|
| `id` | `id` | `uuid`, `gen_random_uuid()` |
| `ownerLogin` | `owner_login` | `varchar(64)` |
| `title` | `title` | `varchar(200)`, CHECK 1–200 |
| `done` | `done` | `boolean`, по умолчанию `false` |
| `runId` | `run_id` | `varchar(64)`, CHECK `^[A-Za-z0-9_-]{1,64}$` |
| `createdAt` | `created_at` | `timestamptz`, в API — ISO 8601 UTC |

Ограничения продублированы в БД, чтобы прямые изменения таблицы не ломали контракт.

## HTTP-интерфейс

| Запрос | Ответ |
|--------|-------|
| `GET /login/` | 200, логин, `text/plain`, без токена |
| `GET /api/author/` | 200, `{"login","fullName"}` |
| `POST /api/tasks/` | `{title, runId}` → 201 и дело |
| `GET /api/tasks/?runId=…` | 200, массив дел автора; без `runId` — 400 |
| `GET /api/tasks/:id/` | 200 / 404 |
| `PATCH /api/tasks/:id/` | `{title?, done?}` → 200 / 404 |
| `DELETE /api/tasks/:id/` | 204 без тела / 404 |

## Анализ размещения БД

Проверено 07.12.2026.

| Вариант | СУБД | Условия | Результат проверки |
|---------|------|---------|--------------------|
| **VPS REG.RU** (отечественный, выбран) | PostgreSQL 16.15 | оплачиваемый сервер, 2 ГБ RAM, 10 ГБ диска | работает: приложение и БД на одном сервере, HTTPS через nginx и Let's Encrypt |
| **Supabase** (без оплаты) | PostgreSQL | Free: 500 MB на проект, не больше 2 активных проектов, пауза после недели неактивности ([supabase.com/pricing](https://supabase.com/pricing)) | подходит для учёбы, но пауза может совпасть с проверкой |
| **Timeweb Cloud** (отечественный) | PostgreSQL 15–19 | managed-кластеры «от 790 р», публичный IP 200 ₽, бесплатного тарифа нет ([timeweb.cloud/services/postgresql](https://timeweb.cloud/services/postgresql)) | платно, поэтому не выбран |
| **Helios** (факультетский) | на официальной странице ([se.ifmo.ru](https://se.ifmo.ru/)) СУБД не указана | SSH на портах 22 и 2222 доступен из интернета | у автора нет учётной записи (`Permission denied`), развернуть не удалось; без публичного HTTPS и root приложение не опубликовать |

Выбран VPS: БД находится рядом с приложением, проверяющий получает отдельную роль только для таблицы `tasks`, и всё работает круглосуточно, без пауз.

## Версии

Node.js 18.19.1, Express 4.21, pg 8.13, PostgreSQL 16.15, Ubuntu 24.04.

## Установка и запуск

```bash
npm ci
cp .env.example .env   # заполнить DATABASE_URL, API_TOKEN, AUTHOR_LOGIN, AUTHOR_FULLNAME
psql "$DATABASE_URL" -f schema.sql   # необязательно: схема применяется и при старте
set -a; . ./.env; set +a; npm start
```

На сервере приложение работает как systemd-сервис `todo`. Переменные лежат в `/srv/todo/.env` (права 600), nginx проксирует HTTPS на `127.0.0.1:3015`.

## Как проверить

```bash
curl https://todo.194-226-122-184.sslip.io/login/
curl -H "Authorization: Bearer $TOKEN" "https://todo.194-226-122-184.sslip.io/api/tasks/?runId=manual"
curl -X POST -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"Проверка","runId":"check"}' https://todo.194-226-122-184.sslip.io/api/tasks/
psql "$CHECKER_URL" -c "UPDATE tasks SET done = true WHERE run_id = 'check'"
```

Изменение, сделанное напрямую в БД, сразу видно через API: приложение ничего не кэширует и каждый раз читает таблицу. Дело «Итоговая работа 24.10.2026: ansamoylenko» с `runId="manual"` создано через приложение. Перед сдачей этот сценарий прогнан автоматическим скриптом: 28 проверок статусов, полей, валидации и прямого изменения строки в БД; отдельно проверен ответ 503 при остановленном PostgreSQL.

## Доступ для проверки

Токен API и строку подключения к БД получает преподаватель личным сообщением в Moodle. Роль проверяющего имеет права SELECT, INSERT, UPDATE и DELETE только на `tasks`.
