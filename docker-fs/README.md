# Задание по контейнеризации Node.js

Источник: https://node-server.ru/m/mod/forum/view.php?id=3973 (раздел 14-09-2026)

## Задание

Практическое задание по контейнеризации обращений к Node.js.

- Формулировка (PDF): https://node-server.ru/m/pluginfile.php/16062/mod_label/intro/lab_docker_fs_component.pdf
- Инструкция по размещению образа (GHCR, PDF): https://node-server.ru/m/pluginfile.php/16062/mod_label/intro/instrukciya_GHCR_docker_lab.pdf

Сдача: создать в форуме тему и поместить туда **только имя получившегося образа**.

> TODO: перенести сюда текст из PDF (файлы доступны только после входа в Moodle).

## Решение

Образ: `ghcr.io/ansamoylenko/itmo-component-lab:338268`

`index.mjs` рекурсивно обходит `/data` через `node:fs/promises` и печатает `ISU-FILES-DIRECTORIES-SIZE`. ISU зашит в образ (`ARG ISU=338268`), никаких переменных при запуске не нужно.

```
docker build -t student-fs .
docker run --rm --network none --mount type=bind,source="$(pwd)/test-data",target=/data,readonly student-fs
```

Пример из PDF даёт `338268-4-3-850`, пустой каталог — `338268-0-0-0`.
