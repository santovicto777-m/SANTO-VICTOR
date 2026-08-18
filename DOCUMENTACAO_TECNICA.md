# 📋 Documento Técnico - Sistema de Postagem de Conteúdo Cristão

## 📌 Resumo das Alterações

Foi implementado um **sistema completo de postagem de conteúdo** permitindo que clientes compartilhem conteúdos lícitos e cristãos no site.

---

## 🔧 Mudanças no Backend

### Arquivo: `app.py`

#### **1. Nova Função de Validação**
```python
def validar_conteudo_cristao(titulo, conteudo):
    """Valida se o conteúdo é apropriado e cristão"""
```

**O que faz:**
- Verifica palavras-chave cristãs apropriadas (Jesus, Cristo, Deus, Fé, Oração, Bíblia, etc.)
- Bloqueia palavras inapropriadas (Violência, Ódio, Discriminação, etc.)
- Retorna um booleano e uma mensagem de validação

**Palavras-chave monitoradas:**
- **Apropriadas:** 24 palavras relacionadas a temas cristãos
- **Inapropriadas:** 5 palavras que indicam conteúdo impróprio

#### **2. Melhorias no Endpoint `/api/posts`**

**Validações adicionadas:**
- Comprimento mínimo/máximo de título (5-200 caracteres)
- Comprimento mínimo/máximo de conteúdo (20-5000 caracteres)
- URL de imagem válida (começa com http:// ou https://)
- Categorias permitidas contra uma lista predefinida
- Validação automática de conteúdo cristão

**Resposta do servidor:**
- Retorna 400 com mensagem de erro se validação falhar
- Retorna 201 com os dados do post se sucesso
- Retorna 401 se não autenticado

**Categorias permitidas:**
1. Geral
2. Testemunho
3. Inspiração
4. Artigos
5. Estudos
6. Eventos
7. Oração

---

## 🎨 Mudanças no Frontend

### Arquivo: `index.html`

#### **1. Nova Seção: "Compartilhe sua Fé"**
- Formulário completo de postagem com validação client-side
- Campo de título com limite de 200 caracteres
- Seletor de categoria com 6 opções
- Textarea para conteúdo (máximo 5000 caracteres)
- Campo URL para imagem (opcional)
- Checkbox de confirmação de conformidade
- Status de mensagem em tempo real

#### **2. Nova Seção: "Conteúdos Compartilhados"**
- Grid responsivo de posts
- Exibe título, autor, data, categoria
- Mostra imagem se disponível
- Conta de curtidas, comentários e visualizações

#### **3. Link no Menu de Navegação**
- Adicionado "📤 Postar Conteúdo" com destaque visual
- Gradiente azul e animação ao passar mouse

### Arquivo: `script.js`

#### **1. Sistema de Postagem (`enviarPost`)**
- Validação de campos obrigatórios
- Validação de conteúdo cristão cliente-side
- Chamada AJAX para API de posts
- Tratamento de erros com mensagens descritivas
- Limpeza do formulário após sucesso

#### **2. Carregamento de Posts (`carregarPosts`)**
- Busca posts via API GET `/api/posts`
- Renderiza grid responsivo
- Escape de HTML para segurança (XSS prevention)
- Tratamento de estado vazio e erro

#### **3. Contadores de Caracteres**
- Atualização em tempo real do contador de conteúdo
- Formato: "X/5000 caracteres"

#### **4. Validação de Conteúdo**
```javascript
CONTEUDO_APROPRIADO = ['jesus', 'cristo', 'deus', ...] // 16 palavras
CONTEUDO_INAPROPRIADO = ['violência', 'ódio', ...] // 5 palavras
```

### Arquivo: `style.css`

#### **1. Estilos do Formulário**
- `.post-form-container` - Container do formulário
- `.form-group` - Grupos de entrada
- `.info-box` - Caixa de informações com gradiente
- Estilos para inputs, textarea, select
- Estados focus com box-shadow

#### **2. Estilos dos Cards de Posts**
- `.posts-grid` - Grid responsivo (320px mínimo)
- `.post-card` - Card individual com hover effect
- `.post-header`, `.post-meta`, `.post-footer` - Estrutura
- `.post-image` - Imagem com altura fixa (200px)

#### **3. Estados Visuais**
- `.status-message` - Mensagens de status com animação
- `.empty-state` - Estado quando não há posts
- `.error-state` - Estado de erro

#### **4. Link do Menu**
- `.menu-post` - Estilo especial para link de postagem
- Gradiente azul, hover com translateY e shadow

#### **5. Responsividade**
- Media query para telas ≤780px
- Ajusta tamanho de imagens, grid e fontes
- Stack vertical em dispositivos móveis

---

## 🔒 Segurança Implementada

1. **Validação Server-Side**
   - Todos os inputs são validados no backend
   - Protege contra injeção de conteúdo

2. **Escape de HTML**
   - Função `escapeHtml()` previne XSS
   - Caracteres especiais são convertidos

3. **Verificação de Autenticação**
   - Requer login para postar
   - Usa `@login_required` do Flask-Login

4. **Validação de Contenha Apropriado**
   - Lista de palavras-chave monitoradas
   - Bloqueio automático de conteúdo inapropriado

5. **Limite de Tamanho**
   - Título: 200 caracteres
   - Conteúdo: 5000 caracteres
   - Evita sobrecarga de banco de dados

---

## 📊 Estrutura de Dados

### Model `Post` (existente, sem mudanças)
```python
class Post(db.Model):
    id: Integer (primary_key)
    title: String(200)
    content: Text
    category: String(50)
    image_url: String(200)
    created_at: DateTime
    updated_at: DateTime
    user_id: ForeignKey
    views_count: Integer
```

### Categorias Suportadas
```
Geral, Testemunho, Inspiração, Artigos, Estudos, Eventos, Oração
```

---

## 🧪 Testes de Validação

### Casos de Teste para Conteúdo Apropriado ✓
- ✓ "Meu Testemunho de Conversão" - Contém "Testemunho"
- ✓ "Estudos sobre a Bíblia e Fé" - Contém "Bíblia" e "Fé"
- ✓ "Reflexão sobre Jesus Cristo" - Contém "Jesus" e "Cristo"

### Casos de Teste para Conteúdo Rejeitado ✗
- ✗ "Este é conteúdo com violência" - Contém palavra inapropriada
- ✗ "Dicas para comprar roupas" - Não tem palavras cristãs
- ✗ "Ofereço ódio a todos" - Contém palavra inapropriada

---

## 🚀 Endpoints da API

### `GET /api/posts`
**Parâmetros:**
- `page`: Página (opcional, padrão 1)
- `category`: Filtrar por categoria (opcional)
- `limit`: Limite de posts (opcional, máx 100)

**Resposta:** Array de posts JSON

### `POST /api/posts`
**Autenticação:** Requerida (login)

**Body:**
```json
{
  "title": "string (5-200 chars)",
  "content": "string (20-5000 chars)",
  "category": "string (Testemunho|Inspiração|...)",
  "image_url": "string (opcional, URL válida)"
}
```

**Respostas:**
- 201: Post criado com sucesso
- 400: Erro de validação
- 401: Não autenticado

---

## 📈 Melhorias Futuras Sugeridas

1. **Moderação Manual**
   - Dashboard para admin revisar posts
   - Status: Pendente, Aprovado, Rejeitado

2. **Sistema de Comentários Expandido**
   - Responder a comentários
   - Notificações de novo comentário

3. **Reações Avançadas**
   - Além de curtidas: 🙏, ✝️, ❤️
   
4. **Compartilhamento em Redes Sociais**
   - Botões para compartilhar Facebook, WhatsApp, etc.

5. **Seguir Usuários**
   - Receber notificações de posts de usuários seguidos

6. **Busca de Posts**
   - Pesquisa por título, conteúdo, categoria

7. **Análise de Tendências**
   - Posts mais curtidos e comentados
   - Categorias mais populares

---

## 📝 Notas de Manutenção

- Lista de palavras-chave em `app.py` linhas 20-21
- Limites de caracteres em `script.js` e `index.html`
- Categorias em `app.py` linha 46 e `index.html` seção "Postar Conteúdo"
- Estilos CSS começam em linha da seção `.post-form-container`

---

## ✝️ Valores da Comunidade

O sistema foi desenvolvido com foco em:
- **Apropriação Cristã** - Conteúdo que glorifica Deus
- **Comunidade Unida** - Espaço para compartilhar fé
- **Segurança** - Proteção contra conteúdo inapropriado
- **Acessibilidade** - Interface fácil e intuitiva
- **Responsividade** - Funciona em todos os dispositivos

---

**Versão:** 1.0.0  
**Data:** 2024  
**Desenvolvedor:** Sistema de Postagem Cristão
