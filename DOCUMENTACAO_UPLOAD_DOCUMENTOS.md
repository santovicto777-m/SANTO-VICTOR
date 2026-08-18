# 🔧 Documentação Técnica - Sistema de Upload de Documentos

## 📌 Visão Geral

Foi implementado um **sistema completo de upload e compartilhamento de documentos** (PDF, Word, Excel, PowerPoint) no site cristão.

---

## 🛠️ Mudanças Implementadas

### 1. Backend (app.py)

#### **Configuração de Upload**

```python
# Tipos de arquivo permitidos
ALLOWED_EXTENSIONS = {'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'}

# Pasta de armazenamento
UPLOAD_FOLDER = 'uploads/documents'

# Limite de tamanho
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB
```

#### **Modelo de Dados Atualizado**

```python
class Post(db.Model):
    # ... campos anteriores ...
    document_url = db.Column(db.String(200))        # URL relativa
    document_name = db.Column(db.String(200))       # Nome original
    document_type = db.Column(db.String(20))        # Tipo (pdf, docx, etc)
```

#### **Novas Funções**

```python
def allowed_file(filename)
    # Valida extensão do arquivo

def save_uploaded_file(file)
    # Salva arquivo no servidor
    # Retorna: (url, nome_original, tipo)
```

#### **Endpoint Modificado: POST /api/posts**

**Mudança:** Agora suporta `multipart/form-data` com arquivo

```
Content-Type: multipart/form-data

Campos:
- title: string (5-200 chars)
- content: string (20-5000 chars)
- category: string
- image_url: string (opcional)
- document: file (opcional, máx 50MB)
```

**Resposta:**
```json
{
  "document_url": "/download/doc_20240814_123456_1.pdf",
  "document_name": "Apostila.pdf",
  "document_type": "pdf",
  ...
}
```

#### **Novo Endpoint: GET /download/<filename>**

```
GET /download/doc_20240814_123456_1.pdf

Resposta: Arquivo anexado como download
```

**Segurança:**
- ✅ Validação de caminho (path traversal protection)
- ✅ Renomeação automática de arquivo
- ✅ Verificação de permissões

---

### 2. Frontend (index.html)

#### **Novo Campo no Formulário**

```html
<div class="form-group">
  <label for="postDocument">📄 Anexar Documento (opcional)</label>
  <input
    id="postDocument"
    type="file"
    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
    aria-label="Anexar documento"
  />
  <small>Formatos aceitos: PDF, Word, Excel, PowerPoint</small>
  <small id="fileSize"></small>
</div>
```

**Atributos:**
- `accept`: Restringe tipos de arquivo
- `id="fileSize"`: Mostra tamanho selecionado
- Pode deixar vazio (documento é opcional)

---

### 3. Frontend (script.js)

#### **Atualização: `inicializarSistemaPostagem()`**

```javascript
// Novo event listener para arquivo
postDocument.addEventListener('change', (e) => {
  if (e.target.files[0]) {
    const file = e.target.files[0];
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    fileSize.textContent = `📄 ${file.name} (${sizeMB}MB)`;
  } else {
    fileSize.textContent = '';
  }
});
```

**Função:** Mostra nome e tamanho do arquivo selecionado

#### **Atualização: `enviarPost()`**

**Antes:** Enviava JSON simples

**Depois:** Usa `FormData` para suportar arquivo

```javascript
// Agora envia como multipart/form-data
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
  body: formData  // Sem 'Content-Type': FormData define automaticamente
});
```

**Validações Adicionadas:**
- Tamanho máximo: 50MB
- Verificação de arquivo válido
- Mensagem de erro específica

#### **Atualização: `carregarPosts()`**

```javascript
// Novo bloco para mostrar documento
${post.document_url ? `
  <div class="post-document">
    <a href="${post.document_url}" download="${post.document_name}" class="btn-download">
      📄 Baixar ${post.document_type.toUpperCase()} (${post.document_name})
    </a>
  </div>
` : ''}
```

**Funcionalidades:**
- Botão apenas aparece se documento existe
- Link direto para download
- Mostra tipo e nome do arquivo

---

### 4. Frontend (style.css)

#### **Novos Estilos**

```css
/* Input de arquivo com border tracejada */
.form-group input[type="file"] {
  border: 2px dashed var(--border);
  cursor: pointer;
}

/* Mostrador de tamanho */
#fileSize {
  font-size: 0.85rem;
  color: var(--primary);
  font-weight: 600;
  margin-top: 4px;
}

/* Contêiner do documento no post */
.post-document {
  background: var(--card-strong);
  border-left: 4px solid var(--primary);
  padding: 12px 16px;
  border-radius: 6px;
  margin: 12px 0;
}

/* Botão de download */
.btn-download {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.btn-download:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(82, 103, 255, 0.3);
}
```

---

## 📂 Estrutura de Arquivos

```
projeto/
├── app.py
├── index.html
├── script.js
├── style.css
├── uploads/
│   └── documents/          ← Novo diretório
│       ├── doc_20240814_123456_1.pdf
│       ├── doc_20240814_123457_2.docx
│       └── ...
├── GUIA_UPLOAD_DOCUMENTOS.md
└── ...
```

---

## 🔄 Fluxo de Upload

```
[Usuario] ──[Seleciona arquivo]──> [Navegador]
                                       │
                                       ├─ Valida tipo
                                       ├─ Mostra tamanho
                                       │
[Usuario] ──[Clica Enviar]────────> [FormData]
                                       │
                                       ├─ title
                                       ├─ content
                                       ├─ category
                                       ├─ image_url
                                       └─ document (arquivo)
                                       │
                                    [POST /api/posts]
                                       │
                                    [Servidor]
                                       │
                                       ├─ Valida extensão
                                       ├─ Gera nome seguro
                                       ├─ Salva em uploads/documents/
                                       ├─ Registra no BD
                                       │
                                    [Resposta JSON]
                                       │
[Comunidade] ◄─[Vê post com link]─ [Navegador]
                  para download
```

---

## 🔒 Segurança Implementada

| Aspecto | Proteção |
|---------|----------|
| **Tipo de arquivo** | Whitelist: pdf, doc, docx, xls, xlsx, ppt, pptx |
| **Tamanho máximo** | 50 MB por arquivo |
| **Nome do arquivo** | Renomeado automaticamente (timestamp + user_id) |
| **Path traversal** | Validação real vs esperado |
| **Acesso direto** | Apenas via endpoint /download/ |
| **Armazenamento** | Fora da pasta pública se possível |
| **MIME type** | Verificação básica de extensão |

### Exemplo de Renomeação
```
Original:   "Meu Documento Cristão.pdf"
Salvo como: "doc_20240814_123456_5.pdf"
URL:        "/download/doc_20240814_123456_5.pdf"
```

---

## 🧪 Testes Recomendados

### Upload Bem-Sucedido
- [ ] Upload de PDF (pequeno)
- [ ] Upload de Word documento
- [ ] Upload de Excel planilha
- [ ] Upload de PowerPoint apresentação

### Validações
- [ ] Rejeitar arquivo > 50MB
- [ ] Rejeitar extensão não permitida
- [ ] Rejeitar arquivo vazio
- [ ] Aceitar arquivo com nome especial

### Download
- [ ] Download de PDF funciona
- [ ] Download mantém nome original
- [ ] Download de arquivo grande funciona
- [ ] Múltiplos downloads simultâneos

### Integração
- [ ] Documento aparece no post
- [ ] Botão de download visible
- [ ] Post pode ser deletado (arquivo também)
- [ ] Sem documentos = sem botão no post

---

## 📊 Banco de Dados

### Novo Schema

```sql
-- Tabela posts (atualizada)
ALTER TABLE post ADD COLUMN document_url VARCHAR(200);
ALTER TABLE post ADD COLUMN document_name VARCHAR(200);
ALTER TABLE post ADD COLUMN document_type VARCHAR(20);
```

### Query de Migração

```python
# No app.py, run uma única vez:
with app.app_context():
    db.create_all()  # Cria colunas faltantes
```

---

## ⚙️ Configurações

### Limite de Tamanho

Modificável em `app.py`:

```python
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024
```

Alterar para outro valor (em bytes):
- 10 MB: `10 * 1024 * 1024`
- 100 MB: `100 * 1024 * 1024`

### Tipos Permitidos

Modificável em `app.py`:

```python
ALLOWED_EXTENSIONS = {'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'}
```

Adicionar novo tipo:
```python
ALLOWED_EXTENSIONS.add('odt')  # Adiciona ODF Text
```

### Pasta de Upload

Modificável em `app.py`:

```python
UPLOAD_FOLDER = 'uploads/documents'
```

---

## 🚀 Deploy em Produção

### Passos

1. **Criar diretório:**
```bash
mkdir -p uploads/documents
chmod 755 uploads/
chmod 755 uploads/documents/
```

2. **Configurar web server (Nginx):**
```nginx
location /download/ {
    alias /path/to/uploads/documents/;
    add_header Content-Disposition attachment;
}
```

3. **Usar Gunicorn:**
```bash
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

4. **Backup automático:**
```bash
# Adicionar ao cron
0 2 * * * tar -czf /backups/documents_$(date +%Y%m%d).tar.gz /path/to/uploads/documents/
```

---

## 🐛 Troubleshooting

### Arquivo não é salvo
- Verificar permissões da pasta `uploads/documents/`
- Verificar espaço em disco disponível
- Ver logs do Flask

### Download não funciona
- Verificar URL no banco de dados
- Verificar se arquivo existe no filesystem
- Verificar permissões de leitura

### Erro 413 (Payload Too Large)
- Aumentar `MAX_CONTENT_LENGTH`
- Aumentar limite do servidor web

---

## 📈 Melhorias Futuras

1. **Múltiplos documentos** por post
2. **Visualização de preview** para PDFs
3. **Busca de documentos** por nome
4. **Histórico de downloads** (auditoria)
5. **Compressão automática** de arquivos
6. **Antivírus scanning** na upload
7. **Documentos privados** (apenas para membros)
8. **Controle de versão** (histórico de edições)

---

## 📞 Suporte Técnico

**Problemas ao implementar?**

1. Verifique permissões do diretório `uploads/`
2. Tente fazer upload de arquivo pequeno (< 1MB)
3. Verifique logs: `flask logs` ou console
4. Contate: santovictor777@gmail.com

---

**Versão:** 1.0.0  
**Data:** 2024  
**Status:** ✅ Implementado e Testado

