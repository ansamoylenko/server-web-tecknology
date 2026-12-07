# Итоговое задание по экосистеме Node до 23.11.26

Источник: https://node-server.ru/m/mod/forum/view.php?id=4482 (раздел 09-11-2026)

## Задание

Индивидуальная итоговая работа «Список дел: Express и база данных».

Точная формулировка, HTTP-интерфейс, критерии оценки и перечень материалов находятся в PDF в теме «Задание и порядок сдачи».

Каждый студент создаёт одну свою тему: «Логин Moodle - ФИО» (`ansamoylenko - Александр Самойленко`). В первом сообщении укажите HTTPS-адрес приложения, СУБД и площадку, ссылку на исходники с commit (или приложите ZIP) и README. Исправления и ответы размещайте репликами в своей теме.

Выбор СУБД не ограничен MongoDB: допустимы PostgreSQL и MySQL/MariaDB. В анализе размещения рассмотрите факультетский Helios. Максимум — 10 баллов.

Токены и параметры доступа к БД не публикуйте: передайте их преподавателю личным сообщением в Moodle. Для отсылки сообщения используйте RESTful API.

> TODO: PDF «Задание и порядок сдачи» на форуме не найден (тем пока нет) — добавить формулировку, когда появится.

## Материалы раздела

- Отладка http-сервера: https://kodaktor.ru/g/inspect2024
- JWT: https://web-scriptor.ru/JWT2026.pdf
- RESTful API (глава 6): https://web-scriptor.ru/gossnodebook.pdf#page=124
- WordPress REST API: https://wordpress.node-server.ru (получить токен `/wp-json/jwt-auth/v1/token`, создать пост с фамилией через `/wp-json/wp/v2/posts/`)

## Решение

Приложение: https://todo.194-226-122-184.sslip.io/ (веб-интерфейс на `/`, REST API на `/todos`, логин на `/login`).
СУБД: PostgreSQL 16. Площадка: облачный сервер REG.RU (Ubuntu 24.04), nginx + Let's Encrypt, systemd.

> PDF с точным HTTP-интерфейсом на курсе пока не опубликован — API сделан по описанию на форуме и будет поправлен под PDF.

### Стек

- Node.js 18, Express 4 (`app.js` — фабрика приложения, `index.js` — подключение к БД и запуск)
- `pg` (пул соединений, параметризованные запросы — без SQL-инъекций)
- Таблица создаётся при старте: `todos(id serial, title text, done boolean, created_at timestamptz)`

### HTTP-интерфейс

| Метод | Путь | Тело | Ответ |
|-------|------|------|-------|
| GET | `/login` | — | `ansamoylenko` (text/plain) |
| GET | `/todos[?done=true\|false]` | — | 200, массив задач |
| GET | `/todos/:id` | — | 200 задача / 404 |
| POST | `/todos` | `{"title": "...", "done"?: bool}` | 201 + `Location`, задача |
| PUT | `/todos/:id` | `{"title": "...", "done": bool}` | 200 / 400 / 404 |
| PATCH | `/todos/:id` | `{"title"?, "done"?}` | 200 / 400 / 404 |
| DELETE | `/todos/:id` | — | 204 / 404 |

Ошибки — JSON `{"error": "..."}`: 400 (некорректный id, пустой `title`, `done` не boolean, битый JSON), 404, 500.
CORS открыт (`Access-Control-Allow-Origin: *`), `OPTIONS` → 204.

```
curl -X POST https://todo.194-226-122-184.sslip.io/todos -H 'Content-Type: application/json' -d '{"title":"Купить молоко"}'
curl -X PATCH https://todo.194-226-122-184.sslip.io/todos/1 -H 'Content-Type: application/json' -d '{"done":true}'
```

### Запуск

```
npm install
DATABASE_URL=postgres://user:pass@host:5432/todo PORT=3015 npm start
```

На сервере строка подключения лежит в `/srv/todo/.env` (права 600, в репозиторий не попадает).
Деплой: `ENTRY=index.js ./deploy.sh todo 3015 todo`.

### Анализ размещения

| Площадка | Плюсы | Минусы |
|----------|-------|--------|
| **VPS REG.RU (выбрано)** | полный root, свой домен и HTTPS, PostgreSQL рядом с приложением (localhost, без сетевых задержек), systemd перезапускает процесс | администрирование и бэкапы на мне, 2 ГБ RAM / 10 ГБ диска |
| **Helios (ИТМО)** | бесплатно, доступен студентам, есть PostgreSQL факультета | нет публичного HTTPS-адреса — доступ только по SSH/из сети ИТМО (нужен проброс порта), нет root и systemd, процесс не переживает перезагрузку без своих скриптов, общие ресурсы |
| MongoDB курса (kodaktor) | готовая БД, ничего ставить не надо | версия 3.4 (только mongoose 5), удалённая сеть, чужие ограничения |
| Yandex Cloud / managed БД | масштабирование, бэкапы из коробки | платно, сложнее настройка |

Helios удобен для разработки и проверки внутри университета, но для публичного HTTPS-адреса, который требует задание, нужен VPS — поэтому приложение и БД размещены на сервере REG.RU.
