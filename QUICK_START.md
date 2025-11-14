# 🚀 Quick Start - Bingo Lugia

## ⚡ Início Rápido (3 passos)

### Windows

1. **Certifique-se** de que o Docker Desktop está rodando
2. **Duplo clique** em `start.bat`
3. **Aguarde** alguns minutos e acesse http://localhost:3000

### Linux/Mac

1. **Certifique-se** de que o Docker está rodando
2. **Execute** no terminal:
   ```bash
   chmod +x start.sh
   ./start.sh
   ```
3. **Aguarde** alguns minutos e acesse http://localhost:3000

## 📦 O que será iniciado?

- 🐘 **PostgreSQL** (porta 5432) - Banco de dados
- 🔧 **Backend Node.js** (porta 4000) - API + WebSocket
- ⚛️ **Frontend React** (porta 3000) - Interface do jogo

## ✅ Como saber que está funcionando?

Você verá mensagens como:
```
✅ Conectado ao PostgreSQL
🎮 Bingo Lugia Backend rodando na porta 4000
🔌 WebSocket pronto para conexões
```

## 🎮 Próximos Passos

1. Acesse http://localhost:3000
2. Escolha "Jogar Solo" para testar
3. Ou crie uma sala multiplayer!

## 📖 Documentação Completa

Para instruções detalhadas, consulte [GUIA_DE_USO.md](GUIA_DE_USO.md)

## 🛑 Para Parar a Aplicação

**Windows**: Pressione `Ctrl + C` no terminal e depois execute:
```bash
docker-compose down
```

**Linux/Mac**: Pressione `Ctrl + C` no terminal e depois execute:
```bash
docker-compose down
```

## 🐛 Problemas?

Se algo der errado:

1. Certifique-se de que o Docker está rodando
2. Verifique se as portas 3000, 4000 e 5432 estão livres
3. Execute:
   ```bash
   docker-compose down -v
   docker-compose up --build
   ```

---

**Divirta-se! 🎉**
