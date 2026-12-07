# 🔥 Чекинатор Zipper

Источник: https://node-server.ru/m/mod/scorm/view.php?id=4156 (раздел 28-09-2026 «Потоки и WebRTC»)
Формулировка: https://node-server.ru/r/formulation/0057

## Задание (0057)

Предоставьте адрес серверного веб-приложения (начинающийся с https и **без слэша в конце**), которое по маршруту `/login` выдаёт ваш логин (`ansamoylenko`), а по маршруту `/zipper` принимает небольшой файл как в форме https://kodaktor.ru/g/zipper_form и выдаёт результат его gzip-сжатия (такой как `result.gz`; при использовании Node.js задействуйте встроенную библиотеку `zlib`).

## Материалы

- Сервер, высылающий много порций байтов: https://web-scriptor.ru/many_bytes
- Пример формы для сервера, принимающего файлы: https://kodaktor.ru/simpleboyform
- Инструкция по busboy: https://kodaktor.ru/bboy2023

## Решение

URL: https://zipper.194-226-122-184.sslip.io

Express + multer (файл в памяти), сжатие через встроенный `zlib.gzipSync`, ответ отдаётся как `result.gz`.
