#!/bin/bash

echo "========================================"
echo "   BINGO LUGIA - Iniciando Aplicação"
echo "========================================"
echo ""

# Verificar se Docker está instalado
if ! command -v docker &> /dev/null; then
    echo "❌ ERRO: Docker não está instalado!"
    echo "Por favor, instale o Docker e tente novamente."
    exit 1
fi

echo "✅ Docker detectado!"
echo ""

# Parar containers anteriores
echo "🛑 Parando containers anteriores..."
docker-compose down

echo ""
echo "🚀 Iniciando containers..."
echo "Isso pode levar alguns minutos na primeira vez..."
echo ""

docker-compose up --build
