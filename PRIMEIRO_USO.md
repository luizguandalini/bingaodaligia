# 🎯 Guia de Primeiro Uso - Bingo Lugia

## 👋 Bem-vindo!

Este guia vai te ajudar a usar o Bingo Lugia pela primeira vez em apenas alguns minutos.

## ⚡ 3 Passos Rápidos

### 1️⃣ Iniciar a Aplicação

**No Windows:**
- Duplo clique no arquivo `start.bat`
- OU abra o terminal e digite: `start.bat`

**No Linux/Mac:**
```bash
chmod +x start.sh
./start.sh
```

**Aguarde ~2 minutos** enquanto os containers são criados. Você verá:
```
✅ Conectado ao PostgreSQL
🎮 Bingo Lugia Backend rodando na porta 4000
🔌 WebSocket pronto para conexões
```

### 2️⃣ Abrir no Navegador

Abra seu navegador e acesse:
```
http://localhost:3000
```

### 3️⃣ Começar a Jogar!

Você verá 3 opções:

- **🎮 Jogar Solo** - Comece por aqui!
- **🌐 Multiplayer** - Para jogar com amigos
- **🎨 Gerenciar Temas** - Para criar temas personalizados

---

## 🎮 Seu Primeiro Jogo (Solo)

### Passo a Passo

1. **Clique em "Jogar Solo"**

2. **Clique em "▶️ Iniciar Sorteio"**
   - Os emojis começarão a ser sorteados a cada 3 segundos
   - Você verá o emoji atual grande no painel lateral

3. **Marque as células**
   - Quando um emoji for sorteado, clique na célula correspondente na cartela
   - Uma ⭐ estrela aparecerá sobre o emoji marcado
   - O emoji ficará levemente transparente

4. **Faça BINGO!**
   - Complete uma linha, coluna ou diagonal
   - Você verá uma mensagem de "🎉 BINGO! 🎉"

5. **Jogar Novamente**
   - Clique em "🔄 Novo Jogo" para uma nova cartela

### 💡 Dicas

- A célula central já vem marcada (FREE)
- Você pode pausar o sorteio a qualquer momento
- Os itens sorteados aparecem na lista na barra lateral
- Só é possível marcar itens que já foram sorteados

---

## 🌐 Seu Primeiro Jogo Multiplayer

### Como Criar uma Sala

1. **Clique em "Multiplayer"** no menu principal

2. **Clique em "➕ Criar Nova Sala"**

3. **Configure a sala:**
   - Escolha um tema (comece com "Emojis Clássicos")
   - Defina o número máximo de jogadores (deixe 10)
   - Clique em "Criar Sala"

4. **Digite seu nome** e clique em "Entrar"

5. **Compartilhe o código da sala** com amigos
   - O código aparece no título (ex: "Sala ABC123")
   - Eles devem ir em Multiplayer e entrar na sala pelo código

6. **Inicie o jogo** quando tiver 2+ jogadores
   - Clique em "▶️ Iniciar Jogo"
   - O sorteio começa automaticamente

7. **Jogue!**
   - Marque os itens sorteados na sua cartela
   - O primeiro a fazer BINGO vence!

### 💡 Dicas Multiplayer

- Mínimo de 2 jogadores para iniciar
- Todos os jogadores veem os mesmos itens sorteados
- Cada jogador tem uma cartela diferente
- O jogo termina quando alguém faz BINGO

---

## 🎨 Criar Seu Primeiro Tema

### Exemplo: Tema "Frutas"

1. **Clique em "Gerenciar Temas"** no menu principal

2. **Clique em "➕ Criar Novo Tema"**

3. **Passo 1: Informações**
   - Nome: "Frutas Deliciosas"
   - Descrição: "Tema com frutas variadas"
   - Marcador: Escolha um emoji de fruta (🍓)
   - Clique em "Próximo →"

4. **Passo 2: Adicionar Imagens**

   Para cada fruta:
   - Digite o nome (ex: "Morango")
   - Clique em "Selecionar Imagem" e escolha uma imagem de morango
   - Ajuste o recorte se quiser (opcional)
   - Clique em "➕ Adicionar Item"

   **Repita até ter 24+ imagens de frutas diferentes**

   Sugestões: Morango, Banana, Maçã, Uva, Laranja, Melancia, Abacaxi, Manga, Pêra, Kiwi, Cereja, Limão, etc.

5. **Passo 3: Revisar**
   - Confira se está tudo certo
   - Clique em "✅ Criar Tema"
   - Aguarde o upload (pode demorar alguns segundos)

6. **Pronto!**
   - Seu tema estará disponível em "Gerenciar Temas"
   - Você pode usá-lo no modo solo ou multiplayer

### 💡 Dicas para Temas

- Use imagens de boa qualidade
- Prefira imagens quadradas ou use o crop
- Nomes curtos ficam melhores na interface
- Mínimo de 24 imagens (para preencher a cartela 5x5)
- Você pode adicionar mais de 24 para variedade

---

## ❓ Perguntas Frequentes

### Como jogar com amigos?

1. Um jogador cria a sala em Multiplayer
2. Compartilha o código da sala (ex: "ABC123")
3. Amigos entram na mesma sala usando o código
4. Quando todos estiverem prontos, iniciem o jogo

### Posso jogar offline?

Sim! O modo "Jogar Solo" funciona 100% offline no navegador.
Você não precisa de internet ou do backend rodando.

### Como deletar um tema?

1. Vá em "Gerenciar Temas"
2. Encontre o tema que quer deletar
3. Clique no botão "🗑️ Deletar"
4. Confirme a ação

**Nota:** Temas padrão (como "Emojis Clássicos") não podem ser deletados.

### O que significa "FREE"?

A célula central da cartela é marcada automaticamente como "FREE" (livre).
Ela já conta como marcada para completar linhas, colunas e diagonais.

### Como parar a aplicação?

1. Pressione `Ctrl + C` no terminal onde está rodando
2. Execute: `docker-compose down`

### Como atualizar o jogo?

Se você fez mudanças no código:
```bash
docker-compose down
docker-compose up --build
```

---

## 🎯 Checklist do Primeiro Uso

Marque conforme for completando:

- [ ] Iniciei a aplicação com sucesso
- [ ] Acessei http://localhost:3000
- [ ] Joguei um jogo solo completo
- [ ] Fiz meu primeiro BINGO!
- [ ] Criei uma sala multiplayer
- [ ] Joguei multiplayer (mesmo que sozinho)
- [ ] Acessei "Gerenciar Temas"
- [ ] Criei meu primeiro tema personalizado
- [ ] Joguei com meu tema personalizado
- [ ] Li a documentação completa

---

## 📚 Próximos Passos

Depois de completar o primeiro uso, explore:

1. **[GUIA_DE_USO.md](GUIA_DE_USO.md)** - Manual completo
2. **[ARQUITETURA.md](ARQUITETURA.md)** - Como funciona por baixo dos panos
3. **[FEATURES.md](FEATURES.md)** - Todas as funcionalidades disponíveis

---

## 🆘 Precisa de Ajuda?

- **Erros ao iniciar**: Veja [GUIA_DE_USO.md - Resolução de Problemas](GUIA_DE_USO.md#-resolução-de-problemas)
- **Dúvidas sobre como jogar**: Releia este guia
- **Problemas técnicos**: Consulte [ARQUITETURA.md](ARQUITETURA.md)

---

**🎮 Divirta-se jogando Bingo Lugia! 🎉**

Se tiver dúvidas, consulte a documentação completa em [GUIA_DE_USO.md](GUIA_DE_USO.md)
