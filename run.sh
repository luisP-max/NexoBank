#!/bin/bash

echo "     Iniciando NexoBank System (COP)     "

# Función para apagar los servicios en segundo plano al salir (Ctrl + C)
cleanup() {
    echo ""
    echo "Deteniendo servidores NestJS y Python..."
    kill $NEST_PID $PYTHON_PID 2>/dev/null
    exit 0
}
trap cleanup SIGINT SIGTERM

# 1. Levantar PostgreSQL en Docker
echo "[1/4] Levantando base de datos PostgreSQL en Docker..."
docker compose up -d db
sleep 3

# 2. Iniciar Backend Principal (NestJS - Puerto 3000)
echo "[2/4] Iniciando Backend Principal (NestJS - Puerto 3000)..."
(cd backend-nest && npm run start:dev) &
NEST_PID=$!

# 3. Iniciar Microservicio de Analítica (Python - Puerto 8000)
echo "[3/4] Iniciando Microservicio Analítica (Python - Puerto 8000)..."
(cd service-python && source venv/bin/activate && uvicorn main:app --reload --port 8000) &
PYTHON_PID=$!

# 4. Abrir Frontend Web
echo "[4/4] Abriendo Frontend Web..."
sleep 4
if command -v xdg-open > /dev/null; then
    xdg-open frontend/index.html &
fi

echo ""
echo "Todos los servicios de NexoBank están activos."
echo "Presiona Ctrl + C en esta terminal para detener los servidores."
wait
