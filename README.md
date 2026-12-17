# Веб-интерфейс «Коллекция цветовых палитр» (ЛР №7)

Клиентское приложение на Node.js (Vite + Vanilla JS) для REST API из лабораторной работы №6.

## Docker-образ сервера (ЛР №6)

```text
ghcr.io/pivkoacho/color-palettes-lab6:latest
```

### Запуск сервера

```bash
docker pull ghcr.io/pivkoacho/color-palettes-lab6:latest
docker run --rm -p 8000:8000 ghcr.io/pivkoacho/color-palettes-lab6:latest
```

После запуска сервера:

1. Откройте сайт этого репозитория (ссылка в блоке **About**).
2. В поле «Адрес сервера API» введите `localhost:8000` и нажмите **Подключить и сохранить**.
3. Адрес сохранится в `localStorage` браузера.

## Возможности клиента

- Запрос адреса сервера, проверка `GET /health`, сохранение в localStorage
- Создание палитр, демо-палитра, лайки, удаление, поиск
- Клиентская валидация hex-цветов

## Команды

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run test
npm run build
npm run preview
```

## CI/CD

- **PR:** lint, test, build
- **main:** сборка и публикация на GitHub Pages
