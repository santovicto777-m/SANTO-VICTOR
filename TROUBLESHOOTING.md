# 🔧 Guia de Troubleshooting - Sistema de Postagem

## Problemas Comuns e Soluções

### ❌ "Você precisa estar logado para postar"

**Problema:** Tentou postar sem estar autenticado

**Solução:**
1. Clique em "Login" no menu (se tiver conta)
2. Ou crie uma nova conta em "Registrar"
3. Depois acesse a seção de postagem

---

### ❌ "O conteúdo contém palavras inapropriadas"

**Problema:** O sistema detectou linguagem inapropriada

**Solução:**
1. Revise seu texto
2. Evite palavras como: violência, ódio, discriminação
3. Use linguagem respeitosa e cristã
4. Tente novamente

---

### ❌ "O conteúdo deve estar relacionado com temas cristãos"

**Problema:** Seu post não contém palavras-chave cristãs

**Solução:**
Inclua palavras-chave como:
- ✓ Jesus, Cristo
- ✓ Deus, Fé, Oração
- ✓ Bíblia, Evangelho
- ✓ Testemunho, Inspiração
- ✓ Comunidade, Igreja

**Exemplo corrigido:**
- ❌ "Dicas para cozinhar melhor"
- ✓ "Reflexão: Como servi os pobres em nome de Jesus (Mateus 25:31-46)"

---

### ❌ "Título deve ter pelo menos 5 caracteres"

**Problema:** O título é muito curto

**Solução:**
- Mínimo: 5 caracteres
- Máximo: 200 caracteres
- Seja descritivo

**Exemplos válidos:**
- ✓ "Meu Testemunho"
- ✓ "Reflexão sobre Fé"
- ✓ "Como Orar Diariamente"

---

### ❌ "Conteúdo deve ter pelo menos 20 caracteres"

**Problema:** O conteúdo é muito breve

**Solução:**
- Mínimo: 20 caracteres
- Máximo: 5000 caracteres
- Descreva com mais detalhes

---

### ❌ "Título não pode exceder 200 caracteres"

**Problema:** O título é muito longo

**Solução:**
- Encurte o título
- Use 10-100 caracteres idealmente
- Seja conciso

---

### ❌ "Conteúdo não pode exceder 5000 caracteres"

**Problema:** O conteúdo é muito longo

**Solução:**
1. Reduza o texto para 5000 caracteres máximo
2. Divida em múltiplos posts se necessário
3. Use linguagem mais concisa

**Dica:** Conte caracteres com a ferramenta do site

---

### ❌ "URL da imagem inválida"

**Problema:** A URL da imagem não é válida

**Solução:**
- Deixe vazio se não tiver imagem (opcional)
- Ou use uma URL completa válida:
  - ✓ `https://exemplo.com/imagem.jpg`
  - ✓ `https://cdn.site.com/foto.png`
  - ❌ `imagem.jpg`
  - ❌ `http://site-invalido`

---

### ❌ "Você deve confirmar que o conteúdo é apropriado"

**Problema:** Não marcou a caixa de confirmação

**Solução:**
1. Marque a caixa ✓ "Confirmo que este conteúdo é apropriado e cristão"
2. Depois clique em Compartilhar

---

### ⏳ "Processando seu conteúdo..." (Preso por muito tempo)

**Problema:** O envio está travado

**Solução:**
1. Espere 30 segundos
2. Se continuar, recarregue a página (F5)
3. Tente postar novamente
4. Se persistir, verifique sua conexão de internet

---

### ⚠️ "Erro ao compartilhar conteúdo. Tente novamente mais tarde."

**Problema:** Erro no servidor

**Solução:**
1. Recarregue a página
2. Verifique sua conexão de internet
3. Tente novamente em alguns minutos
4. Se o erro persistir, contate: santovictor777@gmail.com

---

### ❓ Meu post foi rejeitado/não aparece

**Problema:** Post foi criado mas não aparece

**Possíveis razões:**
1. Ainda está em moderação (aguarde 24 horas)
2. Contém conteúdo inapropriado
3. Violou as diretrizes da comunidade
4. Erro no servidor

**O que fazer:**
1. Verifique se recebeu email de notificação
2. Revise o conteúdo
3. Tente postar novamente com conteúdo diferente
4. Contate o suporte se necessário

---

### 📱 Formulário não aparece no celular

**Problema:** Formulário está invisível ou quebrado em mobile

**Solução:**
1. Recarregue a página
2. Gire o telefone para modo paisagem
3. Limpe o cache do navegador (Ctrl+Shift+Delete)
4. Use outro navegador (Chrome, Firefox, Edge)

---

### 💾 Meu navegador não salva o login

**Problema:** Perde o login ao fechar o navegador

**Solução:**
- Isso é normal por motivos de segurança
- Faça login novamente quando voltar
- Marcas "Lembrar de mim" (se disponível) ajuda

---

### 🎨 Estilos ou cores estão estranhos

**Problema:** Site não está com aparência correta

**Solução:**
1. Pressione Ctrl+Shift+Delete (limpar cache)
2. Recarregue a página com Ctrl+F5
3. Tente outro navegador
4. Tente desabilitar extensões do navegador

---

### 📝 Não consigo editar/deletar meu post

**Problema:** Post foi criado mas não consegue modificar

**Solução:**
1. Só quem criou o post pode editá-lo
2. Se estava logado com outra conta, não verá opção
3. Contacte o admin se achar que é um erro

---

## 🆘 Problemas Técnicos

### Flask não inicia

**Erro:** "Address already in use"
```bash
# Solução: A porta 5000 está ocupada
python app.py --port 5001  # Use outra porta
```

### Banco de dados corrompido

**Erro:** "SQLAlchemy database error"
```bash
# Solução: Delete o arquivo .db e recrie
del comunidade_crista.db
python app.py  # Recria o banco
```

### Importação de módulo falhando

**Erro:** "ModuleNotFoundError: No module named 'flask'"
```bash
# Solução: Instale as dependências
pip install -r requirements.txt
# Ou instale manualmente:
pip install flask flask-sqlalchemy flask-login python-dotenv
```

---

## 📞 Contato para Suporte

Se nenhuma solução acima funcionou:

- **Email:** santovictor777@gmail.com
- **Localização:** Huambo-Angola, Santo António

**Ao contactar, inclua:**
1. Descrição do problema
2. Mensagem de erro exata (se houver)
3. Seu navegador e versão
4. Dispositivo (desktop/tablet/mobile)
5. Passos para reproduzir o problema

---

## ✅ Dicas de Sucesso

### Para um post bem-sucedido:

1. **Use palavras cristãs:**
   - Inclua pelo menos 1-2 palavras como: Jesus, Deus, Fé, Bíblia, etc.

2. **Seja respeitoso:**
   - Evite linguagem forte ou ofensiva
   - Trate todos com amor cristão

3. **Seja conciso:**
   - Título: 10-100 caracteres
   - Conteúdo: 100-2000 caracteres (geralmente)

4. **Escolha categoria apropriada:**
   - Testemunho → histórias pessoais de fé
   - Inspiração → reflexões motivacionais
   - Artigos → análises e estudos
   - Estudos → profundo em Bíblia

5. **Inclua uma imagem (opcional):**
   - Melhora visualização
   - Use URL válida e confiável

6. **Revise antes de enviar:**
   - Verifique ortografia
   - Leia duas vezes
   - Certifique-se de que faz sentido

---

## 🙏 Oração

> "O Senhor é minha luz e minha salvação; a quem temerei? O Senhor é a força da minha vida; de quem me recearei?" — Salmo 27:1

Que suas contribuições tragam inspiração e força à comunidade cristã! ✝️
