# 🔥 Чекинатор 2 (чанки)

Источник: https://node-server.ru/m/mod/scorm/view.php?id=3678 (раздел 21-09-2026 «Потоки, чанки и сокеты»)
Формулировка: https://kodaktor.ru/g/unsafe_task_x0031chunks

## Задание (0031)

Напишите, сколько раз срабатывает событие `data` (сколько раз возникает событие чтения из потока; сколько чанков данных придёт) при получении ответа на POST-запрос по адресу https://web-scriptor.ru/api/chunks с передачей вашего логина (`ansamoylenko`) в качестве значения параметра `login`. Ответ — просто число, без кавычек.

## Материалы

- Пособие: https://books.ifmo.ru/file/pdf/3205.pdf#page=31
- Упражнение 7: https://kodaktor.ru/gossnodebook.pdf#page=76
- Упражнение 5: https://kodaktor.ru/gossnodebook.pdf#page=61

## Решение

`node chunks.js` — событие `data` срабатывает **12** раз (сервер отдаёт числа 1…12 отдельными порциями).

Ответ: `12`
