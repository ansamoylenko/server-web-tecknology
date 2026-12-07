# 🔥 Чекинатор send

Источник: https://node-server.ru/m/mod/scorm/view.php?id=3686 (раздел 05-10-2026)
Формулировка: https://kodaktor.ru/g/unsafe_task_x0037netreq

## Задание (0037)

Напишите корневой адрес работающего по https веб-приложения, которое по маршруту `/login` выдаёт ваш логин (`ansamoylenko`), а по маршруту `/id/{N}` выдаёт результат обращения методом GET к адресу `https://nd.kodaktor.ru/users/{N}`, а конкретно — значение поля `login`.

Фигурные скобки обозначают подстановочный параметр в маршруте. При отправке запроса к nd.kodaktor.ru заголовок запроса `Content-Type` должен отсутствовать.

## Материалы

- Отсылка тела сообщения сервера: https://kodaktor.ru/gossnodebook.pdf#page=71

## Решение

URL: https://send.194-226-122-184.sslip.io

Голый `http`; `/id/{N}` делает `https.get` к nd.kodaktor.ru без заголовка `Content-Type` и отдаёт поле `login`.
