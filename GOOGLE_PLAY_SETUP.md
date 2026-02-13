# 📱 GUIA PARA PUBLICAR NA GOOGLE PLAY STORE

## ✅ Arquivos Prontos na Área de Trabalho:

1. **`komprai-release.aab`** - App Bundle assinado (2.97 MB)
2. **`mapping.txt`** - Arquivo de desofuscação para análise de crashes

---

## 🔧 PASSO 1: Upload do Arquivo de Desofuscação

1. Acesse a [Google Play Console](https://play.google.com/console)
2. Selecione seu app **KOMPRAI**
3. Vá em **Produção** > **Versões**
4. Clique na versão **1** (código de versão 1)
5. Role até a seção **"Desofuscação de arquivos"**
6. Clique em **"Fazer upload de um arquivo de desofuscação"**
7. Faça upload do arquivo **`mapping.txt`** da sua Área de Trabalho
8. Salve

✅ Isso resolve o aviso: *"Não há um arquivo de desofuscação associado a este App Bundle"*

---

## 👥 PASSO 2: Configurar Testadores

### Opção A: Teste Interno (Recomendado para começar)

1. Vá em **Teste** > **Teste interno**
2. Clique em **"Criar faixa de teste"**
3. Configure:
   - **Nome da faixa:** "Teste Interno"
   - **Tipo:** Teste interno
4. Adicione sua versão:
   - Selecione a versão **1**
   - Adicione à faixa
5. Adicione testadores:
   - Clique em **"Adicionar testadores"**
   - Adicione emails dos testadores (máx. 100)
   - OU crie uma lista de testadores
6. Salve e publique a faixa

### Opção B: Teste Fechado (Para mais controle)

1. Vá em **Teste** > **Teste fechado**
2. Siga os mesmos passos da Opção A
3. Os testadores receberão um link para baixar o app

### Opção C: Teste Aberto (Para beta pública)

1. Vá em **Teste** > **Teste aberto**
2. Configure similar às opções anteriores
3. Qualquer pessoa pode se inscrever para testar

✅ Isso resolve: *"Esta versão não será disponibilizada aos usuários porque você ainda não especificou testadores"*

---

## 📤 PASSO 3: Publicar na Produção

1. Vá em **Produção** > **Versões**
2. Verifique se todos os requisitos estão completos:
   - ✅ AAB enviado
   - ✅ Arquivo de desofuscação enviado
   - ✅ Política de privacidade configurada
   - ✅ Classificação de conteúdo
   - ✅ Imagens e descrição do app
3. Clique em **"Revisar versão"**
4. Revise todas as informações
5. Clique em **"Iniciar lançamento para produção"**

---

## 📋 Checklist Final:

- [ ] AAB (`komprai-release.aab`) enviado
- [ ] Arquivo de desofuscação (`mapping.txt`) enviado
- [ ] Faixa de teste configurada com testadores
- [ ] Política de privacidade adicionada
- [ ] Classificação de conteúdo preenchida
- [ ] Imagens do app (ícone, screenshots) adicionadas
- [ ] Descrição e textos do app preenchidos
- [ ] Versão revisada e aprovada

---

## 💡 Dicas:

- **Teste Interno** é perfeito para testar você mesmo primeiro
- O **mapping.txt** é essencial para debugar crashes depois do lançamento
- Você pode adicionar múltiplos testadores separando por vírgulas
- O app ficará disponível apenas para os testadores até você publicar em produção

---

**🎉 Sucesso! Seu app KOMPRAI está pronto para ser publicado!**

