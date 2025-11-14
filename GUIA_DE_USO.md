# 📖 Guia de Uso - Bingo Lugia

## 🚀 Como Iniciar o Projeto

### 1. Pré-requisitos
Certifique-se de ter instalado:
- Docker Desktop
- Git (opcional)

### 2. Iniciar a Aplicação

Abra o terminal na pasta do projeto e execute:

```bash
docker-compose up --build
```

Aguarde alguns minutos enquanto:
- ✅ PostgreSQL é iniciado e configurado
- ✅ Backend Node.js é construído e iniciado
- ✅ Frontend React é construído e iniciado

### 3. Acessar a Aplicação

Após a inicialização completa, acesse:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000/api/health

## 🎮 Como Jogar

### Modo Single Player (Solo)

1. Na tela inicial, clique em **"Jogar Solo"**
2. Clique em **"▶️ Iniciar Sorteio"**
3. Os itens serão sorteados automaticamente a cada 3 segundos
4. Clique nas células da cartela quando o item correspondente for sorteado
5. Complete uma linha, coluna ou diagonal para fazer **BINGO!**
6. Use **"🔄 Novo Jogo"** para reiniciar com uma nova cartela

**Características:**
- ✅ Não precisa de internet/backend
- ✅ Jogue no seu ritmo
- ✅ Sorteio automático
- ✅ Validação instantânea de bingo

### Modo Multiplayer (Online)

#### Criar uma Sala

1. Na tela inicial, clique em **"Multiplayer"**
2. Clique em **"➕ Criar Nova Sala"**
3. Selecione um tema
4. Defina o número máximo de jogadores (padrão: 10)
5. Clique em **"Criar Sala"**
6. Digite seu nome e entre na sala

#### Entrar em uma Sala Existente

1. Na tela de **Multiplayer**, visualize as salas disponíveis
2. Clique em **"🚪 Entrar"** na sala desejada
3. Digite seu nome para entrar

#### Jogando Multiplayer

1. **Aguarde** outros jogadores entrarem
2. Quando houver pelo menos 2 jogadores, qualquer um pode clicar em **"▶️ Iniciar Jogo"**
3. Os itens serão sorteados automaticamente a cada 3 segundos
4. Clique nos itens da sua cartela quando forem sorteados
5. O **primeiro jogador a fazer BINGO vence**!
6. O jogo termina quando alguém faz bingo

**Dicas:**
- 👥 Mínimo de 2 jogadores para iniciar
- ⚡ O sorteio é sincronizado para todos
- 🏆 Apenas o primeiro a fazer bingo vence
- 📊 Acompanhe os itens sorteados na barra lateral

## 🎨 Criar Temas Personalizados

### Passo 1: Acessar Gerenciador de Temas

1. Na tela inicial, clique em **"Gerenciar Temas"**
2. Clique em **"➕ Criar Novo Tema"**

### Passo 2: Informações do Tema

1. **Nome do Tema**: Dê um nome único (ex: "Cavaleiros do Zodíaco")
2. **Descrição** (opcional): Descreva seu tema
3. **Tipo de Marcador**:
   - **Emoji**: Use um emoji como marcador (ex: ⭐, 🔥, 💫)
   - **Imagem**: Faça upload de uma imagem personalizada
4. Clique em **"Próximo →"**

### Passo 3: Adicionar Imagens

1. **Nome do Item**: Digite o nome do personagem/item
2. **Selecionar Imagem**: Escolha uma imagem do seu computador
3. **Recortar** (opcional): Ajuste o recorte para enquadrar melhor
4. Clique em **"➕ Adicionar Item"**
5. Repita até ter **pelo menos 24 imagens**
6. Clique em **"Próximo →"**

**Dicas para Imagens:**
- 📐 Imagens quadradas funcionam melhor
- 📏 Use a ferramenta de recorte para ajustar
- 🖼️ Formatos aceitos: JPG, PNG, GIF, WEBP
- 📦 Tamanho máximo: 5MB por imagem
- 🔢 Mínimo de 24 imagens (para preencher a cartela 5x5)

### Passo 4: Revisar e Criar

1. Revise todas as informações
2. Clique em **"✅ Criar Tema"**
3. Aguarde o upload e processamento
4. Seu tema estará pronto para usar!

## 🎯 Regras de Validação do Bingo

O jogo valida as seguintes combinações vencedoras:

### ✅ Horizontais
- Qualquer uma das 5 linhas completas

### ✅ Verticais
- Qualquer uma das 5 colunas completas

### ✅ Diagonais
- Diagonal principal (canto superior esquerdo → canto inferior direito)
- Diagonal secundária (canto superior direito → canto inferior esquerdo)

**Observação:** A célula central é marcada como **FREE** (livre) e já vem marcada por padrão.

## 🛠️ Comandos Úteis

### Parar a aplicação
```bash
docker-compose down
```

### Ver logs em tempo real
```bash
docker-compose logs -f
```

### Reconstruir após mudanças
```bash
docker-compose up --build
```

### Limpar tudo e começar do zero
```bash
docker-compose down -v
docker-compose up --build
```

### Acessar banco de dados PostgreSQL
```bash
docker exec -it bingo-postgres psql -U bingo_user -d bingo_db
```

## 🐛 Resolução de Problemas

### Porta já em uso

Se você receber erro de porta em uso:

**Porta 3000 (Frontend):**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID [NUMERO_DO_PID] /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

**Porta 4000 (Backend):**
```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID [NUMERO_DO_PID] /F

# Linux/Mac
lsof -ti:4000 | xargs kill -9
```

### Containers não iniciam

1. Verifique se o Docker Desktop está rodando
2. Execute: `docker-compose down -v`
3. Execute: `docker-compose up --build`

### Erro de conexão com banco de dados

1. Aguarde alguns segundos após iniciar
2. O backend aguarda o PostgreSQL estar pronto
3. Verifique os logs: `docker-compose logs postgres`

### Imagens de temas não aparecem

1. Verifique se o backend está rodando
2. Verifique se a URL da imagem está correta
3. Certifique-se de que o upload foi concluído

## 📚 Estrutura do Projeto

```
bingo-lugia/
├── backend/              # API Node.js + WebSocket
│   ├── src/
│   │   ├── server.js    # Servidor principal
│   │   ├── config/      # Configuração do banco
│   │   ├── routes/      # Rotas da API
│   │   └── socket/      # Lógica WebSocket
│   ├── database/
│   │   └── init.sql     # Schema do PostgreSQL
│   └── Dockerfile
├── frontend/            # React App
│   ├── src/
│   │   ├── components/  # Componentes React
│   │   ├── pages/       # Páginas
│   │   └── services/    # API e WebSocket clients
│   └── Dockerfile
├── uploads/             # Imagens dos temas (gerado)
└── docker-compose.yml   # Orquestração
```

## 🎯 Recursos Principais

- ✅ **Cartela 5x5** com célula central livre
- ✅ **Modo Single Player** (100% frontend)
- ✅ **Modo Multiplayer** (WebSocket em tempo real)
- ✅ **Temas Personalizados** com upload e crop de imagens
- ✅ **Sorteio Automático** a cada 3 segundos
- ✅ **Validação Completa** (horizontal, vertical, diagonal)
- ✅ **UI tema Pokémon** com animações
- ✅ **Responsive Design** para mobile e desktop

## 💡 Dicas e Truques

1. **Performance**: Em modo multiplayer, recomendamos máximo de 20 jogadores por sala
2. **Temas**: Crie temas com pelo menos 50 imagens para mais variedade
3. **Mobile**: O jogo é totalmente responsivo, experimente no celular!
4. **Marcadores**: Use emojis coloridos para temas divertidos
5. **Recorte**: Use o crop quadrado (1:1) para melhores resultados

## 🎨 Sugestões de Temas

- 🦸 Super-heróis
- 🎬 Filmes/Séries
- 🎮 Videogames
- 🐾 Animais
- 🌍 Países/Bandeiras
- 🍕 Comidas
- ⚽ Times de futebol
- 🎵 Artistas/Bandas
- 📚 Livros
- 🌸 Flores/Plantas

## 📞 Suporte

Se encontrar problemas:
1. Verifique este guia primeiro
2. Consulte os logs: `docker-compose logs`
3. Reinicie os containers: `docker-compose restart`

---

**Divirta-se jogando Bingo Lugia! 🎮🎉**
