# Site de Notícias Cristãs - Comunidade "O Cristão e a Verdade"

Um site cristão completo para compartilhamento de testemunhos, artigos, estudos bíblicos e conteúdo apropriado da comunidade. Desenvolvido com Flask, SQLAlchemy e JavaScript vanilla.

## ✨ Recursos Principais

- 📰 **Publicação de Conteúdo** - Clientes podem compartilhar conteúdos cristãos lícitos
- 📄 **Upload de Documentos** - Anexe PDF, Word, Excel e PowerPoint aos posts
- ✝️ **Validação Automática** - Sistema detecta automaticamente conteúdo apropriado/inapropriado
- 👥 **Autenticação Segura** - Sistema de login e registro com criptografia
- 🔐 **Perfil do Usuário** - Gerenciamento de conta com avatar
- 💬 **Chat em Tempo Real** - Modo global (todos) e privado (usuário-a-usuário)
- 🌍 **Comunidade Conectada** - Comunicação direta entre membros
- 💬 **Comunidade** - Comentários e curtidas em posts
- 🌙 **Tema Escuro/Claro** - Interface adaptável
- 📱 **Responsivo** - Funciona em desktop, tablet e mobile

## 📋 Categorias de Conteúdo

Usuários podem compartilhar conteúdo nas seguintes categorias:
- 📖 Testemunho
- ✨ Inspiração e Reflexão
- 📰 Artigos Cristãos
- 📚 Estudos Bíblicos
- 🎯 Eventos da Comunidade
- 🙏 Pedidos de Oração

## � Autenticação e Conta de Usuário

### Criar Conta
1. Clique em "📝 Criar Conta" no topo direito
2. Preencha os dados:
   - **Usuário:** 3-20 caracteres
   - **Email:** Válido e único
   - **Nome Completo:** Será exibido nos posts (opcional)
   - **Senha:** Mínimo 6 caracteres (recomenda-se letras, números e símbolos)
3. Confirme a senha
4. Aceite os valores cristãos
5. Clique em "Criar Conta"

### Fazer Login
1. Clique em "🔐 Entrar" no topo direito
2. Digite seu **usuário OU email**
3. Digite sua **senha**
4. Clique em "Entrar"

### Seu Perfil
Uma vez logado, você verá:
- Sua **foto de perfil** (avatar)
- Seu **nome**
- Botão de **💬 Chat** rápido
- Botão de **Sair** (logout)

## 💬 Sistema de Chat

### Chat Global (Comunitário)
- Todos os membros podem ver as mensagens
- Ideal para discussões gerais da comunidade
- Identificado pelo ícone 🌍
- Máximo 1000 caracteres por mensagem

**Como usar:**
1. Abra o chat clicando em 💬 (canto inferior direito)
2. Verifique que está em modo "Chat Comunitário" (🌍)
3. Digite sua mensagem
4. Clique em 📤 ou pressione Enter

### Chat Privado (Usuário-a-Usuário)
- Conversas confidenciais entre dois membros
- Apenas você e o destinatário veem as mensagens
- Identificado pelo ícone 💬
- Busca de usuários em tempo real

**Como usar:**
1. Abra o chat clicando em 💬
2. Clique no ícone 💬 para alternar para chat privado
3. Selecione um usuário da lista
4. Use o campo de busca para achar alguém rapidamente
5. Digite e envie sua mensagem

### Recursos do Chat
- ⚡ **Auto-refresh:** Atualiza automaticamente a cada 3 segundos
- 🔍 **Busca de Usuários:** Procure por nome ou usuário
- 🔄 **Alternância:** Mude entre global e privado facilmente
- 📱 **Compacto:** Widget flutuante não intrusivo
- 🎨 **Visual Claro:** Veja quem é o autor de cada mensagem

## �🚀 Como Instalar e Rodar

### Pré-requisitos

- Python 3.7 ou superior
- pip (gerenciador de pacotes Python)

### Instalação

1. Clone ou baixe o projeto

2. Instale as dependências:
```bash
pip install flask flask-sqlalchemy flask-login python-dotenv
```

3. Configure as variáveis de ambiente (crie um arquivo `.env`):
```
SECRET_KEY=sua-chave-secreta-aqui
DATABASE_URL=sqlite:///comunidade_crista.db
FLASK_ENV=development
```

4. Rode a aplicação:
```bash
python app.py
```

5. Abra no navegador:
```
http://localhost:5000
```

## 📁 Estrutura do Projeto

```
├── app.py                                    # Aplicação Flask principal
├── config.py                                 # Configurações
├── conteudo.json                            # Dados de conteúdo estático
├── index.html                               # Página principal
├── style.css                                # Estilos CSS (incluindo modais, chat, upload)
├── script.js                                # Scripts JavaScript (autenticação, chat, upload)
├── GUIA_LOGIN_REGISTRO_CHAT.md             # Guia de autenticação e chat para usuários
├── GUIA_UPLOAD_DOCUMENTOS.md               # Guia de upload para usuários
├── DOCUMENTACAO_AUTENTICACAO_CHAT.md       # Documentação técnica (autenticação e chat)
├── DOCUMENTACAO_UPLOAD_DOCUMENTOS.md       # Documentação técnica (upload)
├── RESUMO_AUTENTICACAO_CHAT.md             # Resumo de implementação
├── GUIA_POSTAGEM_CLIENTE.md                # Guia para clientes postar
├── DOCUMENTACAO_TECNICA.md                 # Documentação técnica geral
├── API_DOCUMENTATION.md                    # Documentação da API
├── README.md                               # Este arquivo
├── uploads/                                # Pasta de uploads (criada automaticamente)
│   └── documents/                          # Documentos compartilhados
└── comunidade_crista.db                    # Banco de dados SQLite
```

## 📝 Como Postar Conteúdo

**Para usuários (clientes):**
1. Faça login ou crie uma conta
2. Clique em "📤 Postar Conteúdo" no menu
3. Preencha o formulário com:
   - Título (5-200 caracteres)
   - Categoria (Testemunho, Inspiração, etc.)
   - Conteúdo (20-5000 caracteres)
   - Imagem (opcional - URL)
   - **Documento** (opcional - PDF, Word, Excel, PowerPoint)
4. Confirme que o conteúdo é apropriado e cristão
5. Clique em "Compartilhar Conteúdo"

O post será validado automaticamente e, se apropriado, aparecerá na seção "Conteúdos Compartilhados".

## 📄 Compartilhar Documentos

### Tipos Aceitos
- 📕 **PDF** (.pdf)
- 📗 **Word** (.doc, .docx)
- 📙 **Excel** (.xls, .xlsx)
- 📓 **PowerPoint** (.ppt, .pptx)

### Limite de Tamanho
- **Máximo:** 50 MB por arquivo
- **Recomendado:** < 10 MB (carrega mais rápido)

### Como Anexar
1. Preencha o formulário de postagem
2. Clique em "📄 Anexar Documento"
3. Selecione o arquivo no seu computador
4. Veja o nome e tamanho aparecer
5. Clique em "Compartilhar Conteúdo"

### Comunidade Acessa
- Depois de publicado, qualquer membro vê um botão **"📄 Baixar"**
- Clicam para baixar o documento
- Útil para compartilhar apostilas, artigos, dados, apresentações

## 🔒 Validação de Conteúdo

O sistema valida automaticamente:
- ✓ Conteúdo relacionado a temas cristãos
- ✓ Ausência de linguagem inapropriada
- ✓ Tamanho adequado de texto e imagem
- ✗ Bloqueia: violência, ódio, discriminação, etc.

## 🔐 Segurança

- Autenticação de usuário obrigatória para postar
- Validação server-side de todo conteúdo
- Proteção contra XSS (Cross-Site Scripting)
- Senhas com hash seguro (bcrypt)
- Limite de taxa para prevenir spam

## 📚 Documentação Adicional

- **[GUIA_LOGIN_REGISTRO_CHAT.md](GUIA_LOGIN_REGISTRO_CHAT.md)** - Guia completo de autenticação e chat para usuários
- **[GUIA_UPLOAD_DOCUMENTOS.md](GUIA_UPLOAD_DOCUMENTOS.md)** - Guia prático para compartilhar documentos
- **[DOCUMENTACAO_AUTENTICACAO_CHAT.md](DOCUMENTACAO_AUTENTICACAO_CHAT.md)** - Documentação técnica do sistema de login/registro/chat
- **[DOCUMENTACAO_UPLOAD_DOCUMENTOS.md](DOCUMENTACAO_UPLOAD_DOCUMENTOS.md)** - Documentação técnica do sistema de upload
- **[RESUMO_AUTENTICACAO_CHAT.md](RESUMO_AUTENTICACAO_CHAT.md)** - Resumo executivo da implementação
- **[GUIA_POSTAGEM_CLIENTE.md](GUIA_POSTAGEM_CLIENTE.md)** - Guia completo para usuários postar conteúdo
- **[DOCUMENTACAO_TECNICA.md](DOCUMENTACAO_TECNICA.md)** - Detalhes técnicos gerais
- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Documentação de todos os endpoints da API

## 🎨 Personalização

### Mudar cores
Edite as variáveis CSS em `style.css`:
```css
:root {
  --bg: #abf0cd;
  --primary: #5267ff;
  --primary-dark: #3648d9;
}
```

### Mudar categorias
Edite em `app.py`:
```python
categorias_permitidas = ['Geral', 'Testemunho', ...]
```

E em `index.html`:
```html
<option value="Testemunho">📖 Testemunho</option>
```

## 🧪 Testes

Para testar a postagem:

1. Crie uma conta de teste
2. Tente postar conteúdo cristão apropriado
3. Sistema deve aceitar
4. Tente postar sem palavras-chave cristãs
5. Sistema deve rejeitar com mensagem de erro

## ⚙️ Configuração para Produção

1. Mude `FLASK_ENV` para `production`
2. Use um banco de dados robusto (PostgreSQL, MySQL)
3. Configure HTTPS/SSL
4. Use um servidor WSGI (Gunicorn, uWSGI)
5. Configure um proxy reverso (Nginx, Apache)

Exemplo com Gunicorn:
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## 📞 Contato

- Email: santovictor777@gmail.com
- Localização: Huambo-Angola, Santo António

## 📖 Referência Bíblica

> "E voltaram os setenta com alegria, dizendo: Senhor, até os demônios se nos sujeitam em teu nome." — Lucas 10:17

## 📄 Licença

Este projeto é de código aberto para uso cristão.

---

**Versão:** 2.2.0  
**Última Atualização:** 2024  
**Status:** Ativo e em desenvolvimento

### Principais Mudanças da v2.1 para v2.2
- 📄 Sistema completo de upload de documentos
- 🔒 Suporte a PDF, Word, Excel, PowerPoint
- 🔐 Limite de 50MB por arquivo
- 📥 Download seguro de documentos
- ⚡ Validação de tipo de arquivo
- 🎯 Integração perfeita com sistema de posts
- 📝 Documentação completa de upload
