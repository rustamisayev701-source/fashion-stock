# Fashion Stock — Подключение Backend и БД

Проект полностью подготовлен к подключению REST API через **Axios**. Пока сервер не подключён (`NEXT_PUBLIC_USE_MOCK_FALLBACK=true`), все 12 модулей работают в демо-режиме на реалистичных данных.

## Как подключить реальный сервер за 1 шаг

### Вариант 1: Через `.env.local` (рекомендуется для продакшена)
Откройте файл `.env.local` и замените URL:

```env
NEXT_PUBLIC_BASE_URL_GENERAL=https://api.your-server.uz/api/v1
NEXT_PUBLIC_USE_MOCK_FALLBACK=false
```

При необходимости микросервисов можно задать отдельные URL для любого модуля:
- `NEXT_PUBLIC_BASE_URL_AUTH`
- `NEXT_PUBLIC_BASE_URL_DASHBOARD`
- `NEXT_PUBLIC_BASE_URL_PRODUCTS`
- `NEXT_PUBLIC_BASE_URL_SALES`
- `NEXT_PUBLIC_BASE_URL_WAREHOUSE`
- `NEXT_PUBLIC_BASE_URL_CLIENTS`
- `NEXT_PUBLIC_BASE_URL_PURCHASES`
- `NEXT_PUBLIC_BASE_URL_SUPPLIERS`
- `NEXT_PUBLIC_BASE_URL_FINANCE`
- `NEXT_PUBLIC_BASE_URL_REPORTS`
- `NEXT_PUBLIC_BASE_URL_RECOMMENDATIONS`
- `NEXT_PUBLIC_BASE_URL_STAFF`
- `NEXT_PUBLIC_BASE_URL_SETTINGS`

### Вариант 2: Прямо в коде (`lib/api/config.ts`)
Все переменные собраны в одном объекте `BASE_URLS` (`base_url_general`, `base_url_clients`, `base_url_products` и т.д.).

### Вариант 3: Прямо из интерфейса (во время демо)
Войдите в админ-панель → **Настройки** → вкладка **Интеграции и API**, введите нужный `base_url_general` или отдельные URL и нажмите **Применить URL** — Axios сразу переключится на новый сервер без перезапуска.

## Что уже настроено в Axios (`lib/api/client.ts`)
- Автоматическая подстановка `Authorization: Bearer <token>` из `localStorage`.
- Заголовок `Accept-Language: ru | uz`.
- Обработка `401 Unauthorized` со сбросом сессии.
- Поддержка как прямых JSON-ответов, так и обёртки `{ data: ... }` через `unwrapApiData`.
