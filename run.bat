@echo off
title NexoBank System Launcher
echo       Iniciando NexoBank System (COP)    

echo [1/4] Levantando base de datos PostgreSQL en Docker...
docker compose up -d db
timeout /t 4 /nobreak > nul

echo [2/4] Iniciando Backend Principal (NestJS - Puerto 3000)...
start "NexoBank - NestJS Backend" cmd /k "cd backend-nest && npm run start:dev"

echo [3/4] Iniciando Microservicio Analitica (Python - Puerto 8000)...
start "NexoBank - Python Analytics" cmd /k "cd service-python && call venv\Scripts\activate.bat && uvicorn main:app --reload --port 8000"

echo [4/4] Abriendo Frontend Web...
timeout /t 4 /nobreak > nul
start "" "frontend\index.html"

echo.
echo Todos los servicios de NexoBank estan arrancando.
pause
