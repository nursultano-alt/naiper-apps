@echo off
chcp 65001 > nul
cd /d "%~dp0"
title Деплой портала apps.naiper.dev (Cloudflare Workers)

echo ====================================================================
echo   ПУБЛИКАЦИЯ МНОГОСТРАНИЧНОГО САЙТА НА ПОДДОМЕН apps.naiper.dev
echo   (Корневой домен naiper.dev и туннель class.naiper.dev не затронуты)
echo ====================================================================
echo.

echo [1/3] Сборка папки dist/...
call node build_dist.mjs
if %ERRORLEVEL% NEQ 0 (
    echo [ОШИБКА] Сборка dist/ не удалась.
    pause
    exit /b 1
)

echo.
echo [2/3] Проверка авторизации Cloudflare Wrangler...
call npx --yes wrangler whoami > nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [!] Требуется разовый вход в Cloudflare (откроется браузер)...
    call npx --yes wrangler login
    if %ERRORLEVEL% NEQ 0 (
        echo [ОШИБКА] Не удалось войти в Cloudflare Wrangler.
        pause
        exit /b 1
    )
)

echo.
echo [3/3] Деплой на https://apps.naiper.dev ...
call npx --yes wrangler deploy
if %ERRORLEVEL% NEQ 0 (
    echo [ОШИБКА] Wrangler deploy завершился с ошибкой.
    pause
    exit /b 1
)

echo.
echo Готово! Откройте https://apps.naiper.dev
pause
