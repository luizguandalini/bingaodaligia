# 🎮 Bingo Lugia

<div align="center">

**Jogo de Bingo Multiplayer com Tema Pokémon**

Aplicação completa desenvolvida com React, Node.js, PostgreSQL e Docker

[🚀 Quick Start](#-quick-start) • [📖 Documentação](#-documentação) • [✨ Features](#-funcionalidades) • [🎮 Como Jogar](#-como-jogar)

</div>

---

## 🎯 Visão Geral

Bingo Lugia é uma aplicação moderna de bingo que permite:

- 🎲 **Jogar Solo** - Mode offline totalmente funcional no navegador
- 🌐 **Jogar Online** - Multiplayer em tempo real com WebSocket
- 🎨 **Criar Temas** - Sistema completo de temas personalizados com upload e crop de imagens
- ⭐ **Tema Pokémon** - Interface visual inspirada nos jogos Pokémon
- 📱 **Responsivo** - Funciona perfeitamente em desktop, tablet e mobile

## ✨ Funcionalidades

### 🎮 Modos de Jogo

| Modo | Descrição | Recursos |
|------|-----------|----------|
| **Single Player** | Jogue sozinho | ✅ Offline<br>✅ Sorteio automático<br>✅ Validação instantânea |
| **Multiplayer** | Jogue com amigos | ✅ Tempo real<br>✅ Salas personalizadas<br>✅ Primeiro a fazer bingo vence |

### 🎨 Sistema de Temas

- ✅ **Tema Padrão**: 50 emojis variados incluídos
- ✅ **Temas Personalizados**: Crie quantos quiser
- ✅ **Upload de Imagens**: Suporta JPG, PNG, GIF, WEBP (até 5MB)
- ✅ **Ferramenta de Crop**: Recorte e ajuste suas imagens
- ✅ **Marcadores Customizados**: Use emojis ou imagens personalizadas

### 🏆 Validação de Bingo

Detecta **12 padrões vencedores**:
- ✅ 5 Linhas Horizontais
- ✅ 5 Colunas Verticais
- ✅ 2 Diagonais (principal e secundária)

## 🚀 Tecnologias

- **Frontend**: React + CSS (tema Pokémon)
- **Backend**: Node.js + Express + WebSocket (Socket.io)
- **Database**: PostgreSQL 15
- **Containerização**: Docker + Docker Compose

## 📋 Pré-requisitos

- Docker
- Docker Compose

## 🚀 Quick Start

### Opção 1: Scripts de Inicialização (Recomendado)

**Windows:**
```bash
# Duplo clique em start.bat ou execute:
start.bat
```

**Linux/Mac:**
```bash
chmod +x start.sh
./start.sh
```

### Opção 2: Docker Compose Manual

```bash
# Inicie os containers
docker-compose up --build

# Aguarde alguns minutos e acesse
http://localhost:3000
```

### 🎯 Portas Utilizadas

| Serviço | Porta | URL |
|---------|-------|-----|
| Frontend React | 3000 | http://localhost:3000 |
| Backend API | 4000 | http://localhost:4000 |
| PostgreSQL | 5432 | localhost:5432 |

### ✅ Como saber que funcionou?

Você verá no terminal:
```
✅ Conectado ao PostgreSQL
🎮 Bingo Lugia Backend rodando na porta 4000
🔌 WebSocket pronto para conexões
```

## 🎲 Como Jogar

### Single Player
1. Selecione "Jogar Solo"
2. Escolha um tema (padrão ou customizado)
3. Clique nos itens sorteados para marcar
4. Complete uma linha, coluna ou diagonal para fazer BINGO!

### Multiplayer
1. Selecione "Jogar Online"
2. Crie ou entre em uma sala
3. Aguarde outros jogadores
4. Marque os itens sorteados
5. Primeiro a fazer BINGO vence!

## 🎨 Criar Temas Personalizados

1. Acesse "Gerenciar Temas"
2. Clique em "Criar Novo Tema"
3. Faça upload das imagens (mínimo 24 para preencher a cartela)
4. Recorte as imagens se necessário
5. Escolha o marcador (a "estrela" do tema)
6. Salve o tema

## 📂 Estrutura do Projeto

```
bingo-lugia/
├── frontend/          # Aplicação React
├── backend/           # API Node.js
├── uploads/           # Imagens dos temas (gerado automaticamente)
└── docker-compose.yml # Orquestração dos containers
```

## 🛠️ Desenvolvimento

Para desenvolver localmente com hot reload ativo, os volumes estão configurados no docker-compose.yml.

### Comandos úteis:

```bash
# Parar os containers
docker-compose down

# Ver logs
docker-compose logs -f

# Reconstruir containers
docker-compose up --build

# Acessar banco de dados
docker exec -it bingo-postgres psql -U bingo_user -d bingo_db
```

## 📖 Documentação

- **[QUICK_START.md](QUICK_START.md)** - Guia de início rápido (3 passos)
- **[GUIA_DE_USO.md](GUIA_DE_USO.md)** - Manual completo de uso
- **[ARQUITETURA.md](ARQUITETURA.md)** - Documentação técnica detalhada
- **[FEATURES.md](FEATURES.md)** - Lista completa de funcionalidades
- **[RESUMO_PROJETO.md](RESUMO_PROJETO.md)** - Resumo do projeto

## 🛑 Parar a Aplicação

```bash
# Pressione Ctrl+C no terminal e depois:
docker-compose down

# Para remover volumes também (limpar banco):
docker-compose down -v
```

## 🐛 Solução de Problemas

### Porta em uso
```bash
# Windows - Liberar porta 3000
netstat -ano | findstr :3000
taskkill /PID [NUMERO_DO_PID] /F

# Linux/Mac - Liberar porta 3000
lsof -ti:3000 | xargs kill -9
```

### Containers não iniciam
```bash
docker-compose down -v
docker-compose up --build
```

Mais soluções em [GUIA_DE_USO.md](GUIA_DE_USO.md)

## 🎨 Screenshots

### Menu Principal
Interface inspirada em Pokémon com navegação intuitiva.

### Modo Single Player
Jogue sozinho com sorteio automático e validação instantânea.

### Modo Multiplayer
Salas em tempo real com sincronização via WebSocket.

### Criar Temas
Wizard em 3 passos com upload e crop de imagens.

## 💡 Exemplos de Temas

Alguns temas sugeridos para criar:
- 🦸 Super-heróis (Marvel, DC)
- 🎬 Filmes/Séries (Star Wars, Harry Potter)
- 🎮 Videogames (Mario, Zelda, Pokémon)
- ⚽ Times de futebol
- 🎵 Artistas/Bandas
- 🌸 Natureza (flores, animais)

## 🏗️ Tecnologias

### Stack Principal
- **Frontend**: React 18, React Router, Socket.io Client, React Image Crop
- **Backend**: Node.js 18, Express 4, Socket.io, Multer
- **Database**: PostgreSQL 15 Alpine
- **DevOps**: Docker, Docker Compose

### Arquitetura
- 🔄 API RESTful para CRUD
- 📡 WebSocket para tempo real
- 🗄️ PostgreSQL com schema normalizado
- 🐳 3 containers orquestrados

## 📊 Estatísticas do Projeto

- 📝 **~5000** linhas de código
- 📁 **39+** arquivos criados
- 🎨 **10+** componentes React
- 🔌 **10+** endpoints API
- 📡 **12+** eventos WebSocket
- 📚 **5** documentos completos

## 🤝 Contribuindo

Este projeto é livre para uso pessoal e educacional. Sinta-se à vontade para:
- 🐛 Reportar bugs
- 💡 Sugerir novas features
- 🔧 Fazer fork e melhorias

## 📞 Suporte

Problemas? Consulte:
1. [QUICK_START.md](QUICK_START.md) - Início rápido
2. [GUIA_DE_USO.md](GUIA_DE_USO.md) - Solução de problemas
3. Issues do GitHub

## 📝 Licença

Este projeto é livre para uso pessoal e educacional.

---

<div align="center">

**Desenvolvido com ❤️ usando React, Node.js e PostgreSQL**

🎮 Divirta-se jogando Bingo Lugia! 🎉

</div>
