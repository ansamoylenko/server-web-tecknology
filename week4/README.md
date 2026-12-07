# Задание недели 4 (Практическое задание 4)

Источник: https://node-server.ru/m/mod/scorm/view.php?id=4363

## Задание

Создайте и запустите веб-приложение, выдающее заголовки, разрешающие кроссдоменный доступ в ответ на любой запрос, которое по маршруту `/result4/` возвращает JSON-объект со свойствами:

- А. `message` со значением `ansamoylenko`
- Б. `x-result` со значением, равным значению заголовка `x-test` из запроса.
- В. `x-body` со значением, равным значению тела запроса.

Т.е. проверяющий сценарий должен получить JSON вида `{"message":"goss","x-result":"yyyyy","x-body":"zzzzz"}`.

Должен возвращаться заголовок `Content-Type: application/json`.
Заголовок `x-test` должен быть разрешён в `Access-Control-Allow-Headers`.
Приложение должно разрешать все методы по CORS и реагировать на них одинаково:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET,POST,PUT,DELETE,OPTIONS
Access-Control-Allow-Headers: x-test,ngrok-skip-browser-warning,Content-Type,Accept,Access-Control-Allow-Headers
```

Как и в предыдущих заданиях, все маршруты должны заканчиваться слэшем.
Можно использовать repl.it или запустить локально и дать временный доступ через туннелирование.

Сдача: URL (корневой маршрут, с https).

## Решение

URL: https://week4.194-226-122-184.sslip.io/

`/result4/` на любой метод отдаёт JSON с `message`, `x-result` (заголовок `x-test`) и `x-body` (тело запроса); CORS-заголовки из задания на все ответы.
