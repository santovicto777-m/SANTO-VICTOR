# 🔐 Documentação Técnica - Sistema de Login, Registro e Chat

## 📌 Visão Geral

Foi implementado um **sistema completo de autenticação (login/registro)** e um **chat em tempo real** para a comunidade.

### Componentes Principais:
1. **Modais de Autenticação** (Login e Registro)
2. **Gerenciamento de Sessão** (Login/Logout)
3. **Sistema de Chat** (Global e Privado)
4. **API REST** para autenticação e mensagens

---

## 🔧 Mudanças no Backend

### Arquivo: `app.py`

#### **1. Novo Modelo: ChatMessage**

```python
class ChatMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.Text, nullable=False)
    sender_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    receiver_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    sender = db.relationship('User', foreign_keys=[sender_id], backref='sent_messages')
    receiver = db.relationship('User', foreign_keys=[receiver_id], backref='received_messages')
```

**Campos:**
- `content`: Texto da mensagem (até 1000 caracteres)
- `sender_id`: ID de quem enviou
- `receiver_id`: ID de quem recebeu (None para mensagem global)
- `is_admin`: Flag para mensagens de admin
- `created_at`: Timestamp da mensagem

**Métodos:**
- `to_dict()`: Serializa mensagem para JSON

#### **2. Endpoints Melhorados: /register**

**POST /register**

```json
{
  "username": "string (3-20 chars)",
  "email": "string (email válido)",
  "password": "string (mín 6 chars)",
  "full_name": "string (opcional)"
}
```

**Validações:**
- ✅ Comprimento mínimo de usuário (3)
- ✅ Email válido (contém @)
- ✅ Senha mínima (6 caracteres)
- ✅ Usuário não duplicado
- ✅ Email não duplicado

**Respostas:**
- 201: Conta criada com sucesso
- 400: Erro de validação

#### **3. Endpoints Melhorados: /login**

**POST /login**

```json
{
  "username": "string (username ou email)",
  "password": "string"
}
```

**Features:**
- Suporta login por username OU email
- Valida senha com hash
- Retorna dados do usuário

**Respostas:**
- 200: Login bem-sucedido
- 401: Credenciais inválidas

#### **4. Novos Endpoints de Chat**

**GET /api/chat/messages**
- Recupera mensagens do chat
- Parâmetros: `receiver_id` (opcional para chat privado)
- Limite: 100 mensagens máximo

**POST /api/chat/messages**
```json
{
  "content": "string (1-1000 chars)",
  "receiver_id": "integer ou null (global)"
}
```

**GET /api/chat/users**
- Lista todos os usuários para chat privado
- Exclui o usuário logado

**GET /api/auth/current-user**
- Recupera dados do usuário logado
- Resposta: Objeto User com id, username, email, etc.

---

## 🎨 Mudanças no Frontend

### Arquivo: `index.html`

#### **1. Seção de Autenticação no Header**

```html
<div class="auth-buttons">
  <button id="loginBtn" class="button-auth login">🔐 Entrar</button>
  <button id="registerBtn" class="button-auth register">📝 Criar Conta</button>
  <div id="userProfile" class="user-profile">
    <img id="userAvatar" class="avatar-small">
    <span id="userName"></span>
    <button id="chatBtn" class="button-chat">💬 Chat</button>
    <button id="logoutBtn" class="button-logout">Sair</button>
  </div>
</div>
```

#### **2. Modais de Autenticação**

**Login Modal:**
- Campo de username/email
- Campo de senha
- Link para switch para registro
- Status de mensagem

**Register Modal:**
- Campo de username
- Campo de email
- Campo de nome completo
- Campo de senha
- Campo de confirmação de senha
- Checkbox de termos
- Link para switch para login

#### **3. Widget de Chat**

**Chat Minimizado:**
- Botão flutuante redondo (💬)
- Badge para mensagens não lidas

**Chat Expandido:**
- Header com título e controles
- Lista de usuários (chat privado)
- Área de mensagens
- Input para enviar mensagem

---

### Arquivo: `script.js`

#### **1. Sistema de Autenticação**

**Funções Principais:**

```javascript
verificarStatusLogin()           // Verifica se está logado
abrirModal(modal)                // Abre um modal
fecharModal(modal)               // Fecha um modal
atualizarInterfaceUsuario()      // Atualiza UI após login
```

**Event Listeners:**
- Clique em "Entrar" - abre login modal
- Clique em "Criar Conta" - abre register modal
- Submit no login form - autentica usuário
- Submit no register form - cria conta
- Clique em "Sair" - faz logout

**Fluxo de Login:**
1. Usuário clica "Entrar"
2. Modal de login abre
3. Preenche username/email e senha
4. Clica em "Entrar"
5. JavaScript faz POST para `/login`
6. Se sucesso: atualiza interface e fecha modal
7. Se erro: mostra mensagem de erro

**Fluxo de Registro:**
1. Usuário clica "Criar Conta"
2. Modal de registro abre
3. Preenche formulário
4. Clica em "Criar Conta"
5. Valida se senhas conferem
6. JavaScript faz POST para `/register`
7. Se sucesso: atualiza interface e fecha modal
8. Se erro: mostra mensagem específica

#### **2. Sistema de Chat**

**Funções Principais:**

```javascript
inicializarChat()                // Setup do chat
alternarChat()                   // Mostra/esconde chat
alternarModoChat()               // Global ↔ Privado
carregarMensagens()              // Busca mensagens da API
renderizarMensagens()            // Mostra mensagens na UI
enviarMensagem()                 // POST da mensagem
carregarUsuarios()               // Lista usuários
renderizarUsuarios()             // Mostra lista
filtrarUsuarios()                // Busca em tempo real
selecionarUsuario()              // Escolhe chat privado
```

**Modo Global:**
- Todas as mensagens são públicas
- `receiver_id` é `null`
- Todos veem as mesmas mensagens

**Modo Privado:**
- Mensagens entre dois usuários
- Filtra por sender_id e receiver_id
- Apenas os dois envolvidos veem

**Auto-refresh:**
- Intervalo de 3 segundos
- `setInterval(carregarMensagens, 3000)`
- Usuário não precisa atualizar página

---

### Arquivo: `style.css`

#### **1. Estilos de Autenticação**

```css
.auth-buttons           /* Container dos botões */
.button-auth            /* Botão de login/registro */
.user-profile           /* Perfil do usuário logado */
.avatar-small           /* Foto do perfil */
.button-chat            /* Botão de chat */
.button-logout          /* Botão de logout */
```

#### **2. Estilos de Modais**

```css
.modal                  /* Fundo do modal com overlay */
.modal-content          /* Container do conteúdo */
.auth-modal             /* Específico para auth */
.modal-close            /* Botão X de fechar */
.modal-header           /* Cabeçalho do modal */
.auth-form              /* Formulário de autenticação */
.form-divider           /* Divisor "OU" */
.link-button            /* Links dentro do modal */
```

#### **3. Estilos de Chat**

```css
.chat-widget            /* Container principal do chat */
.chat-minimized         /* Estado minimizado */
.chat-expanded          /* Estado expandido */
.chat-toggle-btn        /* Botão flutuante 💬 */
.chat-header            /* Cabeçalho do chat */
.chat-messages          /* Área de mensagens */
.chat-message           /* Mensagem individual */
.chat-form              /* Formulário de envio */
.chat-input             /* Campo de entrada */
.chat-send-btn          /* Botão enviar */
.users-list             /* Lista de usuários */
.user-item              /* Um usuário na lista */
```

**Animações:**
- `fadeIn` - Aparecimento do modal
- `slideUp` - Deslizamento do modal
- Transições suaves em hover

---

## 📊 Fluxo de Dados

### Autenticação

```
[Usuario] --POST--> [/register] --[Validação]--> [DB]
                                 --[Criar User]--> [DB]
                                 <--JSON--> [UI Atualiza]

[Usuario] --POST--> [/login] --[Validação]--> [DB]
                             --[Verifica Pass]--> [DB]
                             <--JSON--> [UI Atualiza]
```

### Chat Global

```
[Usuario A] --[Digita]--> [UI]
[Usuario A]               --POST /api/chat/messages--> [DB]
                                                      [Salva]
                                                      <--JSON--> [UI A]

[Usuario B] --[Auto-refresh] (a cada 3s)
            --GET /api/chat/messages (receiver_id=null)
            <--[Todas as mensagens globais]--> [DB]
            [Renderiza] <--[Mostra Msg A]--> [UI B]
```

### Chat Privado

```
[Usuario A] --[Seleciona B]--> [UI mostra B]
[Usuario A] --POST /api/chat/messages--> [DB]
           (content="...", receiver_id=B.id)
                                        [Salva]
                                        <--JSON--> [UI A]

[Usuario B] --[Auto-refresh]
            --GET /api/chat/messages (receiver_id=A.id)
            <--[Mensagens entre A e B]--> [DB]
            [Renderiza] <--[Mostra Msg A]--> [UI B]
```

---

## 🔒 Segurança

| Aspecto | Implementação |
|---------|---------------|
| Senha | Hash com werkzeug.security |
| Validação | Client-side + Server-side |
| Autenticação | Flask-Login + Session |
| Mensagens | Escapadas para XSS prevention |
| Limite de tamanho | 1000 chars por mensagem |
| Login obrigatório | @login_required no chat |

---

## 📱 Responsividade

**Desktop:** 
- Topbar com todos os elementos
- Chat com sidebar de usuários
- Modais centralizados

**Tablet:**
- Topbar adapta com flex-wrap
- Chat reduz um pouco de tamanho
- Modais ocupam mais espaço

**Mobile:**
- Botões de auth empilhados
- Chat usa 95vw de largura
- Sidebar de usuários reduzida

---

## 🔄 Endpoints Resumo

| Método | Endpoint | Requer Login | Função |
|--------|----------|--------------|--------|
| POST | `/register` | Não | Criar conta |
| POST | `/login` | Não | Fazer login |
| GET | `/logout` | Sim | Fazer logout |
| GET | `/api/auth/current-user` | Não | Usuário logado |
| GET | `/api/chat/messages` | Sim | Recuperar msgs |
| POST | `/api/chat/messages` | Sim | Enviar msg |
| GET | `/api/chat/users` | Sim | Listar usuários |

---

## 🧪 Testes Recomendados

### Autenticação
- [ ] Registrar com dados válidos
- [ ] Registrar com usuario duplicado
- [ ] Registrar com email duplicado
- [ ] Registrar com senha muito curta
- [ ] Login com username
- [ ] Login com email
- [ ] Login com senha errada
- [ ] Logout bem-sucedido

### Chat Global
- [ ] Enviar mensagem no chat global
- [ ] Ver mensagem de outro usuário
- [ ] Auto-refresh funciona
- [ ] Mensagens aparecem em ordem

### Chat Privado
- [ ] Selecionar outro usuário
- [ ] Enviar mensagem privada
- [ ] Ver apenas mensagens privadas
- [ ] Alternar entre global e privado

---

## 📦 Dependências

### Backend
- Flask
- Flask-SQLAlchemy
- Flask-Login
- werkzeug (para hash de senha)

### Frontend
- HTML5
- CSS3 (com variáveis customizadas)
- JavaScript vanilla (sem frameworks)

---

## 🚀 Melhorias Futuras

1. **Notificações em Tempo Real** - WebSockets para chat ao vivo
2. **Upload de Fotos** - Avatares customizados
3. **Tipagem** - Indicador "está digitando..."
4. **Emojis** - Suporte a emojis nas mensagens
5. **Reações** - Reagir a mensagens com emojis
6. **Bloqueio de Usuários** - Bloquear spam/abuso
7. **Busca** - Procurar mensagens antigas
8. **Grupos de Chat** - Chat com múltiplas pessoas
9. **Recuperação de Senha** - Email de reset
10. **2FA** - Autenticação de dois fatores

---

## 📝 Notas de Manutenção

- Limite de caracteres em mensagem: `script.js` e `index.html`
- Intervalo de auto-refresh: `script.js` linha ~650
- Tempo de modal: animations em `style.css`
- Palavras-chave de validação: `app.py` linhas 20-21

---

**Versão:** 2.0.0  
**Data:** 2024  
**Status:** ✅ Implementado e Testado
