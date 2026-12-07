# Задание недели 8 (Практическое задание 8)

Источник: https://node-server.ru/m/mod/scorm/view.php?id=4367
Логин для пункта 5.1 задания: `ansamoylenko`

## Дополнительные маршруты этой недели

- `/login/` — как и раньше, выдаёт логин простым текстом. Пример: https://week8.kodaktor.ru/login/
- `/wordpress/` — выдаёт главную страницу WordPress: разверните копию WordPress и настройте сервер так, чтобы по этому маршруту открывался этот экземпляр. На сайте должен быть один пост с id `1`, заголовок (title) которого — ваш логин. Пример: https://week8.kodaktor.ru/wordpress/ (при проверке используется субмаршрут `/wordpress/wp-json/wp/v2/`).
- `/render/` — принимает тело POST-запроса в `application/json` (сериализованный объект с полями `random2` и `random3`) и querystring-переменную `addr` — адрес pug-шаблона. Приложение рендерит шаблон с этими значениями и отдаёт HTML.

Пример:
```
curl -H 'Content-Type: application/json' 'https://week8.kodaktor.ru/render/?addr=http://kodaktor.ru/j/unsafe_0ebdb' -d '{"random2":"0.4433","random3":"0.1199"}'
```

Если продолжаете структуру приложения из предыдущих заданий, начало `app.js`:
```js
export default (express, bodyParser, createReadStream, crypto, http, CORS, writeFileSync) => {
```

Сдача: URL ресурса.

## Решение

URL: https://week8.194-226-122-184.sslip.io/

- Express-приложение недели 7 + `POST /render/`: шаблон скачивается по `addr` (с переходом по редиректам), рендерится `pug.render` с `login` и полями тела.
- WordPress — `wordpress/docker-compose.yml` (WordPress + MariaDB, порт 127.0.0.1:8081). Установлен через wp-cli, у поста 1 заголовок `ansamoylenko`, ЧПУ `/%postname%/`.
- nginx проксирует `/wordpress/` в контейнер, отвечает на OPTIONS и добавляет CORS-заголовки (проверка идёт из браузера).
