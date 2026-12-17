# Родословная — клиент

Веб-интерфейс для просмотра и редактирования семейного дерева персонажей «Космического зоопарка». Клиент загружает дерево через REST API и запоминает адрес сервера в `localStorage`.

- [Сайт](https://eassae0.github.io/genealogy-client/classic/)
- [Сайт (после навыка Unslop)](https://eassae0.github.io/genealogy-client/)

[Репозиторий сервера](https://github.com/eassae0/genealogy-server) · [Документация API](https://eassae0.github.io/genealogy-server/)

## Запуск сервера

При запущенном Docker выполни следующие команды.

```powershell
docker run --rm -p 127.0.0.1:3000:3000 -e DB_PATH=/data/genealogy.sqlite ghcr.io/eassae0/genealogy-server:latest
```

Образ публичный. Том `genealogy-data` сохраняет файл SQLite при удалении контейнера. Ответ `{"status":"ok"}` на [странице проверки сервера](http://localhost:3000/api/health) подтверждает, что API доступен.

Открой любую из двух версий сайта на том же компьютере. Нажми **Подключение** и введи `http://localhost:3000`.

## Разработка

Для локального запуска нужен Node.js 24.

```sh
npm ci
npm run dev
```

- `npm test` запускает автоматические тесты.
- `npm run lint` проверяет код с помощью ESLint.
- `npm run build` собирает клиент в папку `dist`.

GitHub Actions запускает тесты и ESLint при Pull Request в `main`. После пуша в `main` и успешных проверок workflow публикует обе версии на GitHub Pages. Исходный дизайн собирается из коммита `80c05f0`, версия после Unslop — из `main`.
