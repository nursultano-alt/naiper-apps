﻿$ErrorActionPreference = "Continue"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Set-Location -LiteralPath $PSScriptRoot

Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "  ПУБЛИКАЦИЯ ПОРТАЛА NAIPER APPS НА ПОДДОМЕН apps.naiper.dev" -ForegroundColor Cyan
Write-Host "  (Основной сайт naiper.dev и туннель class.naiper.dev не затронуты)" -ForegroundColor DarkGray
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""

try {
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        throw "Не найден Node.js. Установите Node.js LTS (https://nodejs.org) и повторите запуск."
    }

    Write-Host "[1/4] Сборка папки dist/..." -ForegroundColor Yellow
    & node ".\build_dist.mjs"
    if ($LASTEXITCODE -ne 0) {
        throw "Ошибка при сборке dist/ (код $LASTEXITCODE)."
    }

    Write-Host ""
    Write-Host "[2/4] Проверка входа в Cloudflare Wrangler..." -ForegroundColor Yellow
    $whoami = & npx --yes wrangler whoami 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0 -or $whoami -match "not authenticated") {
        Write-Host ""
        Write-Host "[!] Вход в Cloudflare ещё не выполнен на этом ПК." -ForegroundColor Yellow
        Write-Host "    Сейчас откроется браузер — войдите в Cloudflare и нажмите 'Allow'." -ForegroundColor White
        Write-Host ""
        & npx --yes wrangler login
        if ($LASTEXITCODE -ne 0) {
            throw "Вход через wrangler login не завершён (код $LASTEXITCODE)."
        }
    } else {
        Write-Host "[OK] Авторизация Cloudflare уже активна." -ForegroundColor Green
    }

    Write-Host ""
    Write-Host "[3/4] Публикация на https://apps.naiper.dev..." -ForegroundColor Yellow
    & npx --yes wrangler deploy
    if ($LASTEXITCODE -ne 0) {
        throw "Ошибка публикации wrangler deploy (код $LASTEXITCODE)."
    }

    Write-Host ""
    Write-Host "[4/4] Проверка живого поддомена..." -ForegroundColor Yellow
    try {
        $resp = Invoke-WebRequest -Uri "https://apps.naiper.dev/api/health" -UseBasicParsing -TimeoutSec 15
        Write-Host "[OK] https://apps.naiper.dev ответил HTTP $($resp.StatusCode)" -ForegroundColor Green
    } catch {
        Write-Host "[!] Сайт опубликован, но DNS/SSL поддомена может обновляться 10-60 секунд: $($_.Exception.Message)" -ForegroundColor Yellow
    }

    Write-Host ""
    Write-Host "ГОТОВО! Сайт доступен по адресу: https://apps.naiper.dev" -ForegroundColor Green
}
catch {
    Write-Host ""
    Write-Host "[ОШИБКА] $($_.Exception.Message)" -ForegroundColor Red
}
finally {
    Write-Host ""
    Read-Host "Нажмите Enter, чтобы закрыть окно"
}
