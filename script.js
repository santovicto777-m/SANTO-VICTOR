const themeToggle = document.getElementById('themeToggle');
const body = document.body;
const yearElement = document.getElementById('year');
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');

function setTheme(theme) {
  const isDark = theme === 'dark';
  body.classList.toggle('dark', isDark);
  themeToggle.textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem('theme', theme);
}

const savedTheme = localStorage.getItem('theme') || 'light';
setTheme(savedTheme);

const topbar = document.querySelector('.topbar');
let lastScrollTop = 0;

window.addEventListener('scroll', () => {
  if (!topbar) return;

  const currentScroll = window.scrollY || document.documentElement.scrollTop;

  if (currentScroll > lastScrollTop && currentScroll > 80) {
    topbar.classList.add('is-hidden');
  } else {
    topbar.classList.remove('is-hidden');
  }

  lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
});

themeToggle.addEventListener('click', () => {
  const currentTheme = body.classList.contains('dark') ? 'dark' : 'light';
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
});

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

const savedTasks = JSON.parse(localStorage.getItem('tasks') || '[]');

function renderTasks() {
  taskList.innerHTML = '';

  savedTasks.forEach((task, index) => {
    const item = document.createElement('li');

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task;

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'task-remove';
    removeButton.setAttribute('aria-label', 'Remover tarefa');
    removeButton.textContent = '✕';
    removeButton.addEventListener('click', () => {
      savedTasks.splice(index, 1);
      localStorage.setItem('tasks', JSON.stringify(savedTasks));
      renderTasks();
    });

    item.appendChild(text);
    item.appendChild(removeButton);
    taskList.appendChild(item);
  });
}

renderTasks();

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const value = taskInput.value.trim();
  if (!value) {
    return;
  }

  savedTasks.push(value);
  localStorage.setItem('tasks', JSON.stringify(savedTasks));
  taskInput.value = '';
  renderTasks();
});

// ========== SISTEMA DE CARREGAMENTO VIA AJAX ==========

// Função para carregar conteúdo via AJAX
async function carregarConteudo(pagina, ehPassaTempos = false) {
  try {
    const response = await fetch('conteudo.json');
    if (!response.ok) throw new Error('Erro ao carregar conteúdo');
    
    const dados = await response.json();
    const conteudoPagina = dados.paginas[pagina];
    
    if (!conteudoPagina) {
      console.error(`Página ${pagina} não encontrada`);
      return;
    }

    // Definir os elementos baseado na seção
    const prefixo = ehPassaTempos ? 'passa' : 'conteudo';
    const tituloElement = document.getElementById(`titulo-conteudo${ehPassaTempos ? '-passa' : ''}`);
    const descricaoElement = document.getElementById(`descricao-conteudo${ehPassaTempos ? '-passa' : ''}`);
    const itensContainer = document.getElementById(`itens-conteudo${ehPassaTempos ? '-passa' : ''}`);
    const containerPrincipal = document.getElementById(`pagina-conteudo${ehPassaTempos ? '-passa-tempos' : ''}`);

    // Atualizar o título e descrição
    tituloElement.textContent = conteudoPagina.titulo;
    descricaoElement.textContent = conteudoPagina.conteudo;

    // Atualizar os itens
    itensContainer.innerHTML = '';

    conteudoPagina.itens.forEach(item => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'item-conteudo';
      itemDiv.innerHTML = `
        <h4>${item.titulo}</h4>
        <p>${item.descricao}</p>
      `;
      itensContainer.appendChild(itemDiv);
    });

    // Animar o carregamento (fade-in suave)
    containerPrincipal.style.opacity = '0.7';
    setTimeout(() => {
      containerPrincipal.style.opacity = '1';
    }, 200);

  } catch (error) {
    console.error('Erro ao carregar conteúdo:', error);
    const tituloElement = document.getElementById(`titulo-conteudo${ehPassaTempos ? '-passa' : ''}`);
    const descricaoElement = document.getElementById(`descricao-conteudo${ehPassaTempos ? '-passa' : ''}`);
    tituloElement.textContent = 'Erro ao Carregar';
    descricaoElement.textContent = 'Desculpe, houve um erro ao carregar o conteúdo. Tente novamente.';
  }
}

// Adicionar listeners aos botões de conteúdo
const botaoConteudo = document.querySelectorAll('.btn-content');
botaoConteudo.forEach(botao => {
  botao.addEventListener('click', function(e) {
    e.preventDefault();
    const pagina = this.getAttribute('data-page');
    const ehPassaTempos = this.classList.contains('tag-btn');
    
    carregarConteudo(pagina, ehPassaTempos);

    // Destacar o botão clicado (apenas entre seus irmãos)
    const grupoButtons = this.parentElement.querySelectorAll('.btn-content');
    grupoButtons.forEach(b => b.classList.remove('ativo'));
    this.classList.add('ativo');
  });
});

// Carregar conteúdo padrão ao abrir a página
document.addEventListener('DOMContentLoaded', () => {
  // Carregamento automático do primeiro conteúdo da Biblioteca (opcional)
  const botoesGerais = document.querySelectorAll('.btn-content:not(.tag-btn)');
  if (botoesGerais.length > 0) {
    botoesGerais[0].click();
  }

  // Inicializar sistema de postagem
  inicializarSistemaPostagem();
  carregarPosts();
});

// ========== SISTEMA DE POSTAGEM DE CONTEÚDO ==========

// Palavras-chave para validação de conteúdo cristão apropriado
const CONTEUDO_APROPRIADO = ['jesus', 'cristo', 'deus', 'fé', 'oração', 'bíblia', 'evangelho', 'testemunho', 'inspiração', 'reflexão', 'comunidade', 'cristão', 'espírito', 'santo', 'amor', 'graça', 'misericórdia'];
const CONTEUDO_INAPROPRIADO = ['violência', 'ódio', 'discriminação', 'blasfêmia', 'profanidade', 'obsceno', 'pornô'];

// Função para validar conteúdo cristão
function validarConteudoCristao(titulo, conteudo) {
  const textoCompleto = (titulo + ' ' + conteudo).toLowerCase();
  
  // Verificar se contém palavras inapropriadas
  for (let palavra of CONTEUDO_INAPROPRIADO) {
    if (textoCompleto.includes(palavra)) {
      return {
        valido: false,
        mensagem: '⚠️ O conteúdo contém palavras inapropriadas. Verifique e tente novamente.'
      };
    }
  }

  // Verificar se tem características de conteúdo cristão
  let temPalavrasApropiadas = false;
  for (let palavra of CONTEUDO_APROPRIADO) {
    if (textoCompleto.includes(palavra)) {
      temPalavrasApropiadas = true;
      break;
    }
  }

  if (!temPalavrasApropiadas) {
    return {
      valido: false,
      mensagem: '✝️ O conteúdo deve estar relacionado com temas cristãos apropriados.'
    };
  }

  return { valido: true, mensagem: '✅ Conteúdo validado com sucesso!' };
}

// Função para contar caracteres
function inicializarSistemaPostagem() {
  const postForm = document.getElementById('postForm');
  const postContent = document.getElementById('postContent');
  const charCount = document.getElementById('charCount');
  const postDocument = document.getElementById('postDocument');
  const fileSize = document.getElementById('fileSize');

  if (postContent) {
    postContent.addEventListener('input', (e) => {
      charCount.textContent = `${e.target.value.length}/5000 caracteres`;
    });
  }

  // Event listener para arquivo
  if (postDocument) {
    postDocument.addEventListener('change', (e) => {
      if (e.target.files[0]) {
        const file = e.target.files[0];
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        fileSize.textContent = `📄 ${file.name} (${sizeMB}MB)`;
      } else {
        fileSize.textContent = '';
      }
    });
  }

  if (postForm) {
    postForm.addEventListener('submit', enviarPost);
  }
}

// Função para enviar post
async function enviarPost(event) {
  event.preventDefault();

  const postTitle = document.getElementById('postTitle').value.trim();
  const postContent = document.getElementById('postContent').value.trim();
  const postCategory = document.getElementById('postCategory').value;
  const postImage = document.getElementById('postImage').value.trim();
  const postDocument = document.getElementById('postDocument').files[0];
  const agreeTerms = document.getElementById('agreeTerms').checked;
  const submitBtn = document.getElementById('submitPostBtn');
  const statusMsg = document.getElementById('postStatus');

  // Validações básicas
  if (!postTitle || !postContent || !postCategory) {
    statusMsg.textContent = '❌ Preencha todos os campos obrigatórios!';
    statusMsg.style.color = '#dc3545';
    return;
  }

  if (!agreeTerms) {
    statusMsg.textContent = '❌ Você deve confirmar que o conteúdo é apropriado e cristão!';
    statusMsg.style.color = '#dc3545';
    return;
  }

  // Validar tamanho do documento
  if (postDocument && postDocument.size > 50 * 1024 * 1024) {
    statusMsg.textContent = '❌ Documento muito grande (máximo 50MB)!';
    statusMsg.style.color = '#dc3545';
    return;
  }

  // Validar conteúdo cristão
  const validacao = validarConteudoCristao(postTitle, postContent);
  if (!validacao.valido) {
    statusMsg.textContent = validacao.mensagem;
    statusMsg.style.color = '#dc3545';
    return;
  }

  // Desabilitar botão enquanto envia
  submitBtn.disabled = true;
  submitBtn.textContent = '📤 Enviando...';
  statusMsg.textContent = '⏳ Processando seu conteúdo...';
  statusMsg.style.color = '#0d6efd';

  try {
    // Usar FormData para suportar upload de arquivo
    const formData = new FormData();
    formData.append('title', postTitle);
    formData.append('content', postContent);
    formData.append('category', postCategory);
    formData.append('image_url', postImage || '');
    if (postDocument) {
      formData.append('document', postDocument);
    }

    const response = await fetch('/api/posts', {
      method: 'POST',
      body: formData
    });

    if (response.status === 401) {
      statusMsg.textContent = '🔐 Você precisa estar logado para postar! Faça login primeiro.';
      statusMsg.style.color = '#dc3545';
      submitBtn.disabled = false;
      submitBtn.textContent = '📤 Compartilhar Conteúdo';
      return;
    }

    if (!response.ok) {
      throw new Error(`Erro na requisição: ${response.status}`);
    }

    const novoPost = await response.json();

    statusMsg.textContent = '✅ Conteúdo compartilhado com sucesso! Obrigado por sua contribuição.';
    statusMsg.style.color = '#198754';

    // Limpar formulário
    document.getElementById('postForm').reset();
    document.getElementById('charCount').textContent = '0/5000 caracteres';
    document.getElementById('fileSize').textContent = '';

    // Recarregar posts
    setTimeout(() => {
      carregarPosts();
      statusMsg.textContent = '';
    }, 2000);

  } catch (error) {
    console.error('Erro ao enviar post:', error);
    statusMsg.textContent = '❌ Erro ao compartilhar conteúdo. Tente novamente mais tarde.';
    statusMsg.style.color = '#dc3545';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = '📤 Compartilhar Conteúdo';
  }
}

// Função para carregar e exibir posts
async function carregarPosts() {
  const postsList = document.getElementById('postsList');

  try {
    const response = await fetch('/api/posts');
    if (!response.ok) {
      throw new Error('Erro ao carregar posts');
    }

    const posts = await response.json();

    if (posts.length === 0) {
      postsList.innerHTML = `
        <article class="card empty-state">
          <p>📭 Nenhum conteúdo compartilhado ainda.</p>
          <p>Seja o primeiro a compartilhar seu testemunho cristão!</p>
        </article>
      `;
      return;
    }

    postsList.innerHTML = '';

    posts.forEach(post => {
      const postCard = document.createElement('article');
      postCard.className = 'card post-card';
      
      const dataPost = new Date(post.created_at);
      const dataFormatada = dataPost.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });

      postCard.innerHTML = `
        <div class="post-header">
          <div>
            <h3>${escapeHtml(post.title)}</h3>
            <p class="post-meta">
              👤 ${escapeHtml(post.author.full_name || post.author.username)} 
              | 📅 ${dataFormatada} 
              | 🏷️ ${post.category}
            </p>
          </div>
        </div>
        
        ${post.image_url ? `<img src="${post.image_url}" alt="${escapeHtml(post.title)}" class="post-image">` : ''}
        
        <div class="post-content">
          ${escapeHtml(post.content.substring(0, 300))}...
        </div>

        ${post.document_url ? `
          <div class="post-document">
            <a href="${post.document_url}" download="${post.document_name}" class="btn-download">
              📄 Baixar ${post.document_type.toUpperCase()} (${post.document_name})
            </a>
          </div>
        ` : ''}
        
        <div class="post-footer">
          <span>❤️ ${post.likes_count} curtidas</span>
          <span>💬 ${post.comments_count} comentários</span>
          <span>👁️ ${post.views_count} visualizações</span>
        </div>
      `;

      postsList.appendChild(postCard);
    });

  } catch (error) {
    console.error('Erro ao carregar posts:', error);
    postsList.innerHTML = `
      <article class="card error-state">
        <p>❌ Erro ao carregar conteúdos. Tente novamente mais tarde.</p>
      </article>
    `;
  }
}

// Função para escapar HTML (prevenir XSS)
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// ========== SISTEMA DE AUTENTICAÇÃO ==========

const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const userProfile = document.getElementById('userProfile');
const userName = document.getElementById('userName');
const userAvatar = document.getElementById('userAvatar');
const logoutBtn = document.getElementById('logoutBtn');
const switchToRegister = document.getElementById('switchToRegister');
const switchToLogin = document.getElementById('switchToLogin');

let currentUser = null;

// Verificar se está logado ao carregar
async function verificarStatusLogin() {
  try {
    const response = await fetch('/api/auth/current-user');

    if (response.status === 401) {
      currentUser = null;
      mostrarBotoesLogin();
      return;
    }

    if (response.ok) {
      currentUser = await response.json();
      atualizarInterfaceUsuario();
      return;
    }

    currentUser = null;
    mostrarBotoesLogin();
  } catch (error) {
    currentUser = null;
    mostrarBotoesLogin();
  }
}

function mostrarBotoesLogin() {
  const authButtons = document.querySelector('.auth-buttons');
  if (authButtons) {
    authButtons.style.display = 'flex';
  }
  if (userProfile) {
    userProfile.style.display = 'none';
  }
  if (loginBtn) loginBtn.style.display = 'inline-block';
  if (registerBtn) registerBtn.style.display = 'inline-block';
}

function atualizarInterfaceUsuario() {
  const authButtons = document.querySelector('.auth-buttons');
  if (authButtons) {
    authButtons.style.display = 'flex';
    authButtons.style.justifyContent = 'space-between';
  }
  if (loginBtn) loginBtn.style.display = 'none';
  if (registerBtn) registerBtn.style.display = 'none';
  if (userProfile) {
    userProfile.style.display = 'flex';
    userName.textContent = currentUser.full_name || currentUser.username;
    userAvatar.src = currentUser.avatar_url || '/static/images/default-avatar.png';
    userAvatar.alt = currentUser.username;
  }
}

// Abrir/Fechar Modais
function abrirModal(modal) {
  modal.style.display = 'block';
  modal.classList.add('show');
}

function fecharModal(modal) {
  modal.style.display = 'none';
  modal.classList.remove('show');
}

// Eventos dos Modais
if (loginBtn) {
  loginBtn.addEventListener('click', () => {
    fecharModal(registerModal);
    abrirModal(loginModal);
  });
}

if (registerBtn) {
  registerBtn.addEventListener('click', () => {
    fecharModal(loginModal);
    abrirModal(registerModal);
  });
}

// Botões de fechamento dos modais
document.querySelectorAll('.modal-close').forEach(btn => {
  btn.addEventListener('click', (e) => {
    fecharModal(e.target.closest('.modal'));
  });
});

// Switch entre login e registro
if (switchToRegister) {
  switchToRegister.addEventListener('click', (e) => {
    e.preventDefault();
    fecharModal(loginModal);
    abrirModal(registerModal);
  });
}

if (switchToLogin) {
  switchToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    fecharModal(registerModal);
    abrirModal(loginModal);
  });
}

// Fechar modal ao clicar fora
window.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    fecharModal(e.target);
  }
});

// Login
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const statusMsg = document.getElementById('loginStatus');
    
    try {
      const response = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        statusMsg.textContent = '❌ ' + (data.error || 'Erro ao fazer login');
        statusMsg.style.color = '#dc3545';
        return;
      }
      
      statusMsg.textContent = '✅ Login realizado com sucesso!';
      statusMsg.style.color = '#198754';
      
      // Atualizar usuário
      verificarStatusLogin();
      
      setTimeout(() => {
        fecharModal(loginModal);
        loginForm.reset();
      }, 1500);
      
    } catch (error) {
      console.error('Erro:', error);
      statusMsg.textContent = '❌ Erro na conexão. Tente novamente.';
      statusMsg.style.color = '#dc3545';
    }
  });
}

// Registro
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const fullName = document.getElementById('registerFullName').value;
    const password = document.getElementById('registerPassword').value;
    const passwordConfirm = document.getElementById('registerPasswordConfirm').value;
  const avatarFile = document.getElementById('registerAvatar').files[0];
  const statusMsg = document.getElementById('registerStatus');

    // Validações
    if (password !== passwordConfirm) {
      statusMsg.textContent = '❌ As senhas não conferem!';
      statusMsg.style.color = '#dc3545';
      return;
    }

    if (username.length < 3) {
      statusMsg.textContent = '❌ Usuário deve ter no mínimo 3 caracteres!';
      statusMsg.style.color = '#dc3545';
      return;
    }

    try {
      const formData = new FormData();
      formData.append('username', username);
      formData.append('email', email);
      formData.append('full_name', fullName);
      formData.append('password', password);
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      const response = await fetch('/register', {
        method: 'POST',
        body: formData
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        statusMsg.textContent = '❌ ' + (data.error || 'Erro ao criar conta');
        statusMsg.style.color = '#dc3545';
        return;
      }

      statusMsg.textContent = '✅ Conta criada com sucesso! Bem-vindo!';
      statusMsg.style.color = '#198754';
      
      // Atualizar usuário
      verificarStatusLogin();
      
      setTimeout(() => {
        fecharModal(registerModal);
        registerForm.reset();
      }, 1500);
      
    } catch (error) {
      console.error('Erro:', error);
      statusMsg.textContent = '❌ Erro na conexão. Tente novamente.';
      statusMsg.style.color = '#dc3545';
    }
  });
}

// Logout
if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    try {
      await fetch('/logout');
      currentUser = null;
      verificarStatusLogin();
      window.location.href = '#inicio';
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  });
}

// ========== SISTEMA DE CHAT ==========

const chatWidget = document.getElementById('chatWidget');
const chatToggle = document.getElementById('chatToggle');
const chatMinimized = document.getElementById('chatMinimized');
const chatExpanded = document.getElementById('chatExpanded');
const chatMinimizeBtn = document.getElementById('chatMinimizeBtn');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const chatMessages = document.getElementById('chatMessages');
const chatTitle = document.getElementById('chatTitle');
const chatSubtitle = document.getElementById('chatSubtitle');
const chatTypeToggle = document.getElementById('chatTypeToggle');
const usersList = document.getElementById('usersList');
const usersContainer = document.getElementById('usersContainer');
const userSearchInput = document.getElementById('userSearchInput');
const chatBadge = document.getElementById('chatBadge');

let chatMode = 'global'; // 'global' ou 'private'
let selectedUser = null;
let allUsers = [];
let messageCheckInterval = null;

// Inicializar chat
function inicializarChat() {
  if (!currentUser) {
    return; // Chat só disponível se logado
  }

  chatToggle.addEventListener('click', alternarChat);
  chatMinimizeBtn.addEventListener('click', minimizarChat);
  chatTypeToggle.addEventListener('click', alternarModoChat);
  chatForm.addEventListener('submit', enviarMensagem);
  userSearchInput?.addEventListener('input', filtrarUsuarios);
  
  carregarMensagens();
  carregarUsuarios();
  
  // Auto-refresh de mensagens a cada 3 segundos
  messageCheckInterval = setInterval(carregarMensagens, 3000);
}

function alternarChat() {
  if (chatExpanded.style.display === 'none') {
    chatExpanded.style.display = 'flex';
    chatMinimized.style.display = 'none';
  } else {
    chatExpanded.style.display = 'none';
    chatMinimized.style.display = 'block';
  }
}

function minimizarChat() {
  chatExpanded.style.display = 'none';
  chatMinimized.style.display = 'block';
}

async function carregarMensagens() {
  if (!currentUser) return;
  
  try {
    const url = chatMode === 'global' 
      ? '/api/chat/messages'
      : `/api/chat/messages?receiver_id=${selectedUser.id}`;
    
    const response = await fetch(url);
    if (!response.ok) return;
    
    const mensagens = await response.json();
    renderizarMensagens(mensagens);
  } catch (error) {
    console.error('Erro ao carregar mensagens:', error);
  }
}

function renderizarMensagens(mensagens) {
  chatMessages.innerHTML = '';
  
  if (mensagens.length === 0) {
    chatMessages.innerHTML = '<p class="chat-empty">Nenhuma mensagem ainda. Seja o primeiro!</p>';
    return;
  }
  
  mensagens.forEach(msg => {
    const msgEl = document.createElement('div');
    msgEl.className = `chat-message ${msg.sender.id === currentUser.id ? 'own' : 'other'}`;
    
    msgEl.innerHTML = `
      <div class="message-info">
        <strong>${escapeHtml(msg.sender.full_name || msg.sender.username)}</strong>
        <small>${new Date(msg.created_at).toLocaleTimeString('pt-BR')}</small>
      </div>
      <div class="message-content">${escapeHtml(msg.content)}</div>
    `;
    
    chatMessages.appendChild(msgEl);
  });
  
  // Scroll para o final
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function enviarMensagem(e) {
  e.preventDefault();
  
  if (!currentUser) {
    alert('Você precisa estar logado para enviar mensagens!');
    return;
  }
  
  const conteudo = chatInput.value.trim();
  if (!conteudo) return;
  
  try {
    const response = await fetch('/api/chat/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: conteudo,
        receiver_id: chatMode === 'private' ? selectedUser.id : null
      })
    });
    
    if (!response.ok) throw new Error('Erro ao enviar');
    
    chatInput.value = '';
    carregarMensagens();
    
  } catch (error) {
    console.error('Erro:', error);
    alert('Erro ao enviar mensagem. Tente novamente.');
  }
}

async function carregarUsuarios() {
  if (!currentUser) return;
  
  try {
    const response = await fetch('/api/chat/users');
    if (!response.ok) return;
    
    allUsers = await response.json();
    renderizarUsuarios(allUsers);
  } catch (error) {
    console.error('Erro ao carregar usuários:', error);
  }
}

function renderizarUsuarios(usuarios) {
  usersContainer.innerHTML = '';
  
  usuarios.forEach(user => {
    const userEl = document.createElement('div');
    userEl.className = `user-item ${selectedUser?.id === user.id ? 'active' : ''}`;
    
    userEl.innerHTML = `
      <img src="${user.avatar_url}" alt="${user.username}" class="user-avatar">
      <div class="user-info">
        <div class="user-name">${escapeHtml(user.full_name || user.username)}</div>
        <small>@${escapeHtml(user.username)}</small>
      </div>
    `;
    
    userEl.addEventListener('click', () => selecionarUsuario(user));
    usersContainer.appendChild(userEl);
  });
}

function filtrarUsuarios(e) {
  const termo = e.target.value.toLowerCase();
  const usuariosFiltrados = allUsers.filter(user =>
    user.username.toLowerCase().includes(termo) ||
    user.full_name?.toLowerCase().includes(termo)
  );
  renderizarUsuarios(usuariosFiltrados);
}

function selecionarUsuario(user) {
  selectedUser = user;
  chatTitle.textContent = user.full_name || user.username;
  chatSubtitle.textContent = `@${user.username}`;
  
  // Atualizar UI
  document.querySelectorAll('.user-item').forEach(el => {
    el.classList.remove('active');
  });
  event.currentTarget.classList.add('active');
  
  carregarMensagens();
}

function alternarModoChat() {
  if (chatMode === 'global') {
    chatMode = 'private';
    usersList.style.display = 'block';
    chatTypeToggle.textContent = '💬';
    chatTitle.textContent = 'Chat Privado';
    chatSubtitle.textContent = 'Selecione um usuário';
    
    if (selectedUser) {
      carregarMensagens();
    }
  } else {
    chatMode = 'global';
    usersList.style.display = 'none';
    chatTypeToggle.textContent = '🌍';
    chatTitle.textContent = 'Chat Comunitário';
    chatSubtitle.textContent = 'Comunidade Global';
    carregarMensagens();
  }
}

// Carregar estado inicial
document.addEventListener('DOMContentLoaded', () => {
  verificarStatusLogin();
  
  // Inicializar chat quando o usuário fizer login
  const checkUserInterval = setInterval(() => {
    if (currentUser && !messageCheckInterval) {
      inicializarChat();
      clearInterval(checkUserInterval);
    }
  }, 500);
});
