# Documentação da API

## Base URL
```
http://localhost:5000
```

## Autenticação

A maioria dos endpoints requer autenticação. Use cookies de sessão para manter a sessão do usuário.

---

## Endpoints de Autenticação

### Registrar Novo Usuário
**POST** `/register`

**Corpo da Requisição:**
```json
{
    "username": "joao_silva",
    "email": "joao@example.com",
    "password": "senha123",
    "full_name": "João Silva"
}
```

**Resposta de Sucesso (201):**
```json
{
    "message": "Cadastro realizado com sucesso"
}
```

**Erros Possíveis:**
- 400: Usuário já existe
- 400: Email já cadastrado

---

### Fazer Login
**POST** `/login`

**Corpo da Requisição:**
```json
{
    "username": "joao_silva",
    "password": "senha123"
}
```

**Resposta de Sucesso (200):**
```json
{
    "message": "Login realizado com sucesso"
}
```

**Erros Possíveis:**
- 401: Usuário ou senha incorretos

---

### Fazer Logout
**GET** `/logout`

**Requer:** Autenticação

**Resposta:** Redireciona para a página inicial

---

## Endpoints de Posts

### Listar Todos os Posts
**GET** `/api/posts`

**Parâmetros Query:**
- `category` (opcional): Filtrar por categoria (Religião, Projetos, Testemunho, Inspiração)

**Resposta (200):**
```json
[
    {
        "id": 1,
        "title": "A Importância da Fé",
        "content": "Texto do post...",
        "category": "Religião",
        "image_url": null,
        "created_at": "2024-08-13T10:00:00",
        "author": {
            "id": 1,
            "username": "joao_silva",
            "full_name": "João Silva",
            "avatar_url": "/static/images/default-avatar.png",
            "bio": "Bio do usuário"
        },
        "likes_count": 5,
        "comments_count": 2,
        "views_count": 10
    }
]
```

---

### Criar Novo Post
**POST** `/api/posts`

**Requer:** Autenticação

**Corpo da Requisição:**
```json
{
    "title": "Meu Novo Post",
    "content": "Conteúdo do meu novo post sobre a comunidade cristã...",
    "category": "Inspiração",
    "image_url": "https://example.com/image.jpg"
}
```

**Resposta de Sucesso (201):**
```json
{
    "id": 7,
    "title": "Meu Novo Post",
    "content": "Conteúdo do meu novo post sobre a comunidade cristã...",
    "category": "Inspiração",
    "image_url": "https://example.com/image.jpg",
    "created_at": "2024-08-13T15:30:00",
    "author": {...},
    "likes_count": 0,
    "comments_count": 0,
    "views_count": 0
}
```

**Erros Possíveis:**
- 401: Não autenticado

---

### Obter Post Específico
**GET** `/api/posts/{id}`

**Parâmetros de URL:**
- `id`: ID do post

**Resposta (200):**
```json
{
    "id": 1,
    "title": "A Importância da Fé",
    "content": "Texto do post...",
    "category": "Religião",
    "image_url": null,
    "created_at": "2024-08-13T10:00:00",
    "author": {...},
    "likes_count": 5,
    "comments_count": 2,
    "views_count": 11
}
```

**Nota:** Incrementa o contador de visualizações.

**Erros Possíveis:**
- 404: Post não encontrado

---

### Atualizar Post
**PUT** `/api/posts/{id}`

**Requer:** Autenticação (autor do post)

**Parâmetros de URL:**
- `id`: ID do post

**Corpo da Requisição:**
```json
{
    "title": "Título Atualizado",
    "content": "Novo conteúdo do post...",
    "category": "Testemunho"
}
```

**Resposta (200):** Post atualizado

**Erros Possíveis:**
- 401: Não autenticado
- 403: Não autorizado (não é o autor)
- 404: Post não encontrado

---

### Deletar Post
**DELETE** `/api/posts/{id}`

**Requer:** Autenticação (autor do post)

**Parâmetros de URL:**
- `id`: ID do post

**Resposta de Sucesso (200):**
```json
{
    "message": "Post deletado com sucesso"
}
```

**Erros Possíveis:**
- 401: Não autenticado
- 403: Não autorizado
- 404: Post não encontrado

---

## Endpoints de Comentários

### Listar Comentários de um Post
**GET** `/api/posts/{post_id}/comments`

**Parâmetros de URL:**
- `post_id`: ID do post

**Resposta (200):**
```json
[
    {
        "id": 1,
        "content": "Que post inspirador!",
        "created_at": "2024-08-13T12:00:00",
        "author": {
            "id": 2,
            "username": "maria_santos",
            "full_name": "Maria Santos",
            "avatar_url": "/static/images/default-avatar.png"
        }
    }
]
```

---

### Adicionar Comentário
**POST** `/api/posts/{post_id}/comments`

**Requer:** Autenticação

**Parâmetros de URL:**
- `post_id`: ID do post

**Corpo da Requisição:**
```json
{
    "content": "Adorei esse post! Muito inspirador."
}
```

**Resposta de Sucesso (201):**
```json
{
    "id": 4,
    "content": "Adorei esse post! Muito inspirador.",
    "created_at": "2024-08-13T16:00:00",
    "author": {...}
}
```

**Erros Possíveis:**
- 401: Não autenticado
- 404: Post não encontrado

---

## Endpoints de Curtidas

### Curtir/Descurtir Post
**POST** `/api/posts/{post_id}/like`

**Requer:** Autenticação

**Parâmetros de URL:**
- `post_id`: ID do post

**Resposta (200):**
```json
{
    "likes_count": 6,
    "liked": true
}
```

**Ou se descurtir:**
```json
{
    "likes_count": 5,
    "liked": false
}
```

**Erros Possíveis:**
- 401: Não autenticado
- 404: Post não encontrado

---

## Endpoints de Perfil

### Obter Perfil de Usuário
**GET** `/profile/{username}`

**Parâmetros de URL:**
- `username`: Username do usuário

**Resposta (200):** Página HTML com perfil do usuário

**Erros Possíveis:**
- 404: Usuário não encontrado

---

## Endpoints de Comunidade

### Listar Membros da Comunidade
**GET** `/community`

**Resposta (200):** Página HTML com lista de membros

---

### Obter Página Sobre Nós
**GET** `/about`

**Resposta (200):** Página HTML com informações sobre a comunidade

---

## Códigos de Status HTTP

| Código | Significado |
|--------|-------------|
| 200 | OK - Requisição bem-sucedida |
| 201 | Created - Recurso criado com sucesso |
| 400 | Bad Request - Erro na requisição |
| 401 | Unauthorized - Autenticação necessária |
| 403 | Forbidden - Acesso proibido |
| 404 | Not Found - Recurso não encontrado |
| 500 | Internal Server Error - Erro no servidor |

---

## Categorias de Post

- `Geral` - Assuntos gerais
- `Religião` - Conteúdo religioso e espiritual
- `Projetos` - Projetos comunitários
- `Testemunho` - Testemunhos pessoais
- `Inspiração` - Conteúdo inspirador

---

## Estrutura de Dados

### Usuário
```json
{
    "id": 1,
    "username": "joao_silva",
    "email": "joao@example.com",
    "full_name": "João Silva",
    "bio": "Amante de fé e conhecimento",
    "avatar_url": "/static/images/default-avatar.png",
    "created_at": "2024-08-01T10:00:00",
    "is_active": true
}
```

### Post
```json
{
    "id": 1,
    "title": "Título do Post",
    "content": "Conteúdo completo do post",
    "category": "Religião",
    "image_url": "https://example.com/image.jpg",
    "created_at": "2024-08-13T10:00:00",
    "updated_at": "2024-08-13T10:00:00",
    "author": {...},
    "likes_count": 5,
    "comments_count": 2,
    "views_count": 10
}
```

### Comentário
```json
{
    "id": 1,
    "content": "Texto do comentário",
    "created_at": "2024-08-13T12:00:00",
    "author": {...}
}
```

---

## Exemplos de Requisição

### Usando cURL

**Registrar:**
```bash
curl -X POST http://localhost:5000/register \
  -H "Content-Type: application/json" \
  -d '{"username":"novo_user","email":"novo@example.com","password":"senha123","full_name":"Novo Usuário"}'
```

**Login:**
```bash
curl -X POST http://localhost:5000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"joao_silva","password":"senha123"}' \
  -c cookies.txt
```

**Criar Post:**
```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"title":"Novo Post","content":"Conteúdo do post","category":"Inspiração"}'
```

**Listar Posts:**
```bash
curl http://localhost:5000/api/posts
```

**Filtrar por Categoria:**
```bash
curl http://localhost:5000/api/posts?category=Religião
```

### Usando JavaScript/Fetch

```javascript
// Registrar
fetch('/register', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        username: 'novo_user',
        email: 'novo@example.com',
        password: 'senha123',
        full_name: 'Novo Usuário'
    })
})
.then(response => response.json())
.then(data => console.log(data));

// Criar Post
fetch('/api/posts', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        title: 'Novo Post',
        content: 'Conteúdo do post',
        category: 'Inspiração'
    })
})
.then(response => response.json())
.then(data => console.log(data));

// Listar Posts
fetch('/api/posts')
    .then(response => response.json())
    .then(data => console.log(data));
```

---

## Rate Limiting

Atualmente não há rate limiting implementado, mas é recomendado adicionar em produção.

---

## Notas de Segurança

- Sempre use HTTPS em produção
- Não exponha chaves secretas em requisições
- Valide todas as entradas no servidor
- Use tokens CSRF para operações sensíveis
- Implemente rate limiting para prevenir abuso

---

## Versão da API

Versão Atual: 1.0

---

## Suporte

Para mais informações ou dúvidas sobre a API, consulte o README.md ou abra uma issue no projeto.
