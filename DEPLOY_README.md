# Naiper Apps Portal (`apps.naiper.dev`)

Многостраничный портал для open-source десктопных приложений на Rust и Tauri 2 с главным разделом под программу **Кэрин (KerinClass)**.

## Страницы
- `/` (`public/index.html`) — Главная, витрина интерфейсов Кэрин, обзор Rust-экосистемы.
- `/apps` (`public/apps.html`) — Каталог приложений (`Кэрин`, `Construct0r`, `Operat0r`, `ZenFlow`, `zove-rust`) с фильтрацией.
- `/download` (`public/download.html`) — Центр загрузки Кэрин (заглушка Alpha + матрица готовности + команды сборки).
- `/guide` (`public/guide.html`) — Пошаговая инструкция (запуск, 3 способа подключения студентов, раунды, Джем, демо).
- `/architecture` (`public/architecture.html`) — Архитектура (SVG-схема Tauri 2 + Node SSE + Cloudflare Tunnel) и UI-токены.
- `/faq` (`public/faq.html`) — Поисковый FAQ по категориям.
- `/support` (`public/support.html`) — Конструктор обращений/баг-репортов на `nursultan.o@portalcollege.com` (Gmail / `mailto:` / буфер обмена).

## Поддомен на `naiper.dev`
- Конфигурация `wrangler.json` привязана исключительно к **`apps.naiper.dev`** (`"name": "naiper-apps"`).
- Корневой сайт **`naiper.dev`** (`naiper-dev`) и живой туннель занятий **`class.naiper.dev`** (`kerin-class`) не затрагиваются.
- Для публикации в 1 клик запустите `deploy_apps_naiper.bat` (или `node build_dist.mjs && npx wrangler deploy` после `npx wrangler login`).
