# 🔥 Чекинатор ключей

Источник: https://node-server.ru/m/mod/scorm/view.php?id=3685 (раздел 05-10-2026)
Формулировка: https://kodaktor.ru/g/unsafe_task_xxkeys
Пояснение (файл в курсе): https://node-server.ru/m/mod/resource/view.php?id=4465

## Задание (0017)

Напишите корневой адрес работающего по https веб-приложения, которое по маршруту `/decypher` получает в формате `multipart/form-data` приватный ключ для расшифровки (имя поля формы `key`) и зашифрованное содержимое (имя поля формы `secret`) и выдаёт в виде обычной строки результат расшифровки. По маршруту `/login` приложение должно выдавать ваш логин (`ansamoylenko`).

Форма для проверки: https://kodaktor.ru/keys_form

## Решение

URL: https://keys.194-226-122-184.sslip.io

Express + multer, расшифровка через `crypto.privateDecrypt`. Поля `key` и `secret` принимаются и файлами, и текстом; шифротекст в base64 тоже понимается.
