# 🏗️ Arquitetura do Projeto - Bingo Lugia

## 📋 Visão Geral

O Bingo Lugia é uma aplicação full-stack de jogo de bingo multiplayer com suporte a temas personalizados, desenvolvida usando arquitetura de microserviços com Docker.

## 🎯 Stack Tecnológica

### Frontend
- **React 18** - Biblioteca UI
- **React Router DOM** - Roteamento
- **Socket.io Client** - WebSocket para tempo real
- **Axios** - Cliente HTTP
- **React Image Crop** - Ferramenta de recorte de imagens
- **React Toastify** - Notificações
- **CSS3** - Estilização com tema Pokémon

### Backend
- **Node.js 18** - Runtime JavaScript
- **Express 4** - Framework web
- **Socket.io** - WebSocket server
- **PostgreSQL 15** - Banco de dados relacional
- **Multer** - Upload de arquivos
- **pg** - Driver PostgreSQL

### Infraestrutura
- **Docker** - Containerização
- **Docker Compose** - Orquestração de containers

## 🗂️ Estrutura de Diretórios

```
bingo-lugia/
│
├── backend/                    # Aplicação Node.js
│   ├── src/
│   │   ├── server.js          # Ponto de entrada
│   │   ├── config/
│   │   │   └── database.js    # Pool de conexões PostgreSQL
│   │   ├── routes/
│   │   │   ├── themes.js      # CRUD de temas
│   │   │   └── rooms.js       # CRUD de salas
│   │   └── socket/
│   │       └── game.js        # Lógica WebSocket do jogo
│   ├── database/
│   │   └── init.sql           # Schema e seed do banco
│   ├── package.json
│   └── Dockerfile
│
├── frontend/                   # Aplicação React
│   ├── src/
│   │   ├── components/
│   │   │   └── BingoCard.js   # Componente da cartela
│   │   ├── pages/
│   │   │   ├── Home.js        # Menu principal
│   │   │   ├── SinglePlayer.js # Modo solo
│   │   │   ├── Multiplayer.js  # Lista de salas
│   │   │   ├── RoomLobby.js    # Sala multiplayer
│   │   │   ├── ThemeManager.js # Gestão de temas
│   │   │   └── CreateTheme.js  # Criar temas
│   │   ├── services/
│   │   │   ├── api.js         # Cliente HTTP
│   │   │   └── socket.js      # Cliente WebSocket
│   │   ├── App.js
│   │   └── index.js
│   ├── public/
│   ├── package.json
│   └── Dockerfile
│
├── uploads/                    # Imagens dos temas (volume)
├── docker-compose.yml          # Orquestração
├── GUIA_DE_USO.md
├── QUICK_START.md
└── README.md
```

## 🔄 Fluxo de Dados

### Modo Single Player (Frontend Only)

```
Usuário → React Component → Local State → BingoCard
                ↓
         Sorteio Automático
                ↓
         Validação Local
                ↓
            BINGO! 🎉
```

**Características:**
- Não faz chamadas ao backend
- Estado gerenciado 100% no React
- Cartela gerada aleatoriamente no cliente
- Sorteio a cada 3 segundos com `setInterval`

### Modo Multiplayer (Full Stack)

```
Cliente → WebSocket → Backend → PostgreSQL
   ↓                     ↓
React UI         Game Logic
   ↓                     ↓
Socket.io Client  Socket.io Server
   ↓                     ↓
Tempo Real ←──────── Broadcast
```

**Fluxo:**
1. Cliente se conecta via Socket.io
2. Entra em sala (join_room)
3. Backend gera cartela única
4. Backend inicia sorteio automático
5. Clientes marcam posições
6. Backend valida bingo
7. Primeiro a fazer bingo vence

## 🗃️ Modelo de Dados

### Tabela: `themes`
```sql
id              SERIAL PRIMARY KEY
name            VARCHAR(255) UNIQUE
description     TEXT
marker_image    VARCHAR(500)
is_default      BOOLEAN
created_at      TIMESTAMP
updated_at      TIMESTAMP
```

### Tabela: `theme_items`
```sql
id              SERIAL PRIMARY KEY
theme_id        INTEGER FK → themes(id)
image_url       VARCHAR(500)
name            VARCHAR(255)
order_index     INTEGER
created_at      TIMESTAMP
```

### Tabela: `rooms`
```sql
id              VARCHAR(50) PRIMARY KEY
theme_id        INTEGER FK → themes(id)
max_players     INTEGER
status          VARCHAR(50) (waiting|playing|finished)
current_draw    JSONB
winner_id       VARCHAR(100)
created_at      TIMESTAMP
started_at      TIMESTAMP
finished_at     TIMESTAMP
```

### Tabela: `room_players`
```sql
id                SERIAL PRIMARY KEY
room_id           VARCHAR(50) FK → rooms(id)
player_id         VARCHAR(100)
player_name       VARCHAR(255)
card              JSONB
marked_positions  JSONB
joined_at         TIMESTAMP
```

## 🔌 API Endpoints

### Temas
- `GET /api/themes` - Listar todos os temas
- `GET /api/themes/:id` - Buscar tema específico
- `POST /api/themes` - Criar novo tema
- `PUT /api/themes/:id` - Atualizar tema
- `DELETE /api/themes/:id` - Deletar tema
- `POST /api/themes/upload` - Upload de imagem
- `POST /api/themes/:id/items` - Adicionar item ao tema
- `DELETE /api/themes/:themeId/items/:itemId` - Remover item

### Salas
- `GET /api/rooms` - Listar salas ativas
- `GET /api/rooms/:id` - Buscar sala específica
- `POST /api/rooms` - Criar nova sala

### Health Check
- `GET /api/health` - Status da API

## 📡 Eventos WebSocket

### Cliente → Servidor
- `join_room` - Entrar em sala
- `start_game` - Iniciar jogo
- `mark_position` - Marcar posição na cartela
- `leave_room` - Sair da sala
- `disconnect` - Desconectar

### Servidor → Cliente
- `joined_room` - Confirmação de entrada
- `player_joined` - Novo jogador entrou
- `player_left` - Jogador saiu
- `game_started` - Jogo iniciado
- `item_drawn` - Item sorteado
- `bingo` - Alguém fez bingo
- `game_ended` - Jogo finalizado
- `error` - Erro ocorrido

## 🎲 Lógica de Validação do Bingo

### Algoritmo de Verificação

```javascript
function checkBingo(card, size = 5) {
  const matrix = convertToMatrix(card, size);
  const patterns = [];

  // 1. Verificar linhas (5 possibilidades)
  for (let row = 0; row < size; row++) {
    if (allMarked(matrix[row])) {
      patterns.push({ type: 'horizontal', index: row });
    }
  }

  // 2. Verificar colunas (5 possibilidades)
  for (let col = 0; col < size; col++) {
    if (allMarked(getColumn(matrix, col))) {
      patterns.push({ type: 'vertical', index: col });
    }
  }

  // 3. Diagonal principal (\)
  if (allMarked(getDiagonal(matrix, 0))) {
    patterns.push({ type: 'diagonal', index: 0 });
  }

  // 4. Diagonal secundária (/)
  if (allMarked(getDiagonal(matrix, 1))) {
    patterns.push({ type: 'diagonal', index: 1 });
  }

  return { hasBingo: patterns.length > 0, patterns };
}
```

**Total de Padrões Vencedores:** 12
- 5 linhas horizontais
- 5 colunas verticais
- 2 diagonais

## 🔐 Segurança

### Validações Implementadas
- ✅ Upload de imagens limitado a 5MB
- ✅ Tipos de arquivo permitidos: JPG, PNG, GIF, WEBP
- ✅ Validação de tema padrão (não pode ser deletado)
- ✅ Limite de caracteres em inputs
- ✅ Sanitização de nomes de arquivo

### Melhorias Futuras
- [ ] Autenticação de usuários (JWT)
- [ ] Rate limiting nas APIs
- [ ] Validação de sessão WebSocket
- [ ] HTTPS/WSS em produção
- [ ] CORS configurável por ambiente

## ⚡ Performance

### Otimizações Implementadas
- Pool de conexões PostgreSQL (max: 20)
- Índices no banco de dados
- Armazenamento de sessões ativas em memória (Map)
- Intervalo de sorteio configurável (3s)
- Lazy loading de imagens no frontend

### Escalabilidade
- Backend stateless (exceto sessions WebSocket)
- Possibilidade de adicionar Redis para sessions
- Banco de dados com índices otimizados
- Docker permite escalar horizontalmente

## 🎨 Design System

### Paleta de Cores (Tema Pokémon)
```css
--pokemon-yellow: #ffcb05
--pokemon-blue: #3b4cca
--pokemon-red: #ff0000
--pokemon-white: #ffffff
--pokemon-black: #2b2b2b
--pokemon-gray: #dedede
```

### Componentes Reutilizáveis
- `BingoCard` - Cartela de bingo
- `pokemon-button` - Botões estilizados
- `pokemon-card` - Cards com borda Pokémon
- `pokemon-header` - Cabeçalho estilo Poké Ball

## 🧪 Testing (Futuro)

### Testes Sugeridos
- [ ] Unit tests (Jest)
- [ ] Integration tests (Supertest)
- [ ] E2E tests (Cypress)
- [ ] WebSocket tests (Socket.io mock)

## 📊 Monitoramento (Futuro)

### Métricas Importantes
- Número de salas ativas
- Jogadores online
- Taxa de upload de imagens
- Tempo médio de jogo
- Erros de WebSocket

## 🚀 Deploy em Produção

### Checklist
- [ ] Configurar variáveis de ambiente
- [ ] Usar HTTPS/WSS
- [ ] Configurar CORS adequadamente
- [ ] Adicionar autenticação
- [ ] Configurar backup do PostgreSQL
- [ ] Adicionar CDN para imagens
- [ ] Configurar logs centralizados
- [ ] Monitoring e alertas

### Recomendações de Infraestrutura
- **Cloud**: AWS, Google Cloud, Digital Ocean
- **Database**: PostgreSQL gerenciado (RDS, Cloud SQL)
- **Storage**: S3, Google Cloud Storage para imagens
- **CDN**: CloudFlare, AWS CloudFront
- **Orchestration**: Kubernetes ou Docker Swarm

## 📝 Notas Técnicas

### Geração de Cartela
- Usa algoritmo de embaralhamento Fisher-Yates
- Célula central sempre marcada como FREE
- Cartelas únicas por jogador no multiplayer

### WebSocket vs HTTP
- **WebSocket**: Sorteio de itens, marcações em tempo real
- **HTTP REST**: CRUD de temas, criação de salas, uploads

### Persistência
- Estado do jogo persistido no PostgreSQL
- Permite reconexão de jogadores
- Histórico de partidas mantido

---

**Desenvolvido com ❤️ usando React, Node.js e PostgreSQL**
