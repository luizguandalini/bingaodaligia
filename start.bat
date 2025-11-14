@echo off
echo ========================================
echo    BINGO LUGIA - Iniciando Aplicacao
echo ========================================
echo.
echo Verificando Docker...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ERRO: Docker nao esta instalado ou nao esta em execucao!
    echo Por favor, instale o Docker Desktop e tente novamente.
    pause
    exit /b 1
)

echo Docker detectado!
echo.
echo Parando containers anteriores...
docker-compose down

echo.
echo Iniciando containers...
echo Isso pode levar alguns minutos na primeira vez...
docker-compose up --build

pause
