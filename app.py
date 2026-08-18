from flask import Flask, render_template, request, jsonify, session, redirect, url_for, send_file
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
from datetime import datetime
from functools import wraps
import os
from dotenv import load_dotenv
import re

from config import config

load_dotenv()

app = Flask(__name__, template_folder='.', static_folder='.', static_url_path='')
app.config.from_object(config[os.getenv('FLASK_ENV', 'development')])
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', app.config.get('SECRET_KEY', 'sua-chave-secreta-aqui'))
# Banco de dados:
# - No Render, usa DATABASE_URL (PostgreSQL).
# - Localmente, se DATABASE_URL não existir, usa SQLite.
database_url = os.getenv('DATABASE_URL')

# Alguns serviços ainda fornecem postgres://; SQLAlchemy moderno espera postgresql://.
if database_url and database_url.startswith('postgres://'):
    database_url = database_url.replace('postgres://', 'postgresql://', 1)

app.config['SQLALCHEMY_DATABASE_URI'] = (
    database_url
    or app.config.get('SQLALCHEMY_DATABASE_URI')
    or 'sqlite:///comunidade_crista.db'
)
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB máximo

# Configuração de uploads
UPLOAD_FOLDER = 'uploads/documents'
PROFILE_UPLOAD_FOLDER = 'uploads/profile_photos'
ALLOWED_EXTENSIONS = {'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'}
ALLOWED_PROFILE_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp', 'gif'}

# Criar pasta se não existir
for folder in [UPLOAD_FOLDER, PROFILE_UPLOAD_FOLDER]:
    if not os.path.exists(folder):
        os.makedirs(folder)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['PROFILE_UPLOAD_FOLDER'] = PROFILE_UPLOAD_FOLDER

db = SQLAlchemy()
db.init_app(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'

PALAVRAS_CRISTAOS_APROPRIADAS = ['jesus', 'cristo', 'deus', 'fé', 'oração', 'bíblia', 'evangelho', 'testemunho', 'inspiração', 'reflexão', 'comunidade', 'cristão', 'espírito', 'santo', 'amor', 'graça', 'misericórdia', 'estudos', 'eventos', 'igreja', 'devocional', 'louvor', 'adoração', 'reino', 'salvação']
PALAVRAS_INAPROPRIADAS = ['violência', 'ódio', 'discriminação', 'blasfêmia', 'profanidade']

def validar_conteudo_cristao(titulo, conteudo):
    """Valida se o conteúdo é apropriado e cristão"""
    texto_completo = (titulo + ' ' + conteudo).lower()
    
    # Verificar se contém palavras inapropriadas
    for palavra in PALAVRAS_INAPROPRIADAS:
        if palavra in texto_completo:
            return False, f'O conteúdo contém linguagem inapropriada.'
    
    # Verificar se tem características de conteúdo cristão
    tem_palavras_apropriadas = any(palavra in texto_completo for palavra in PALAVRAS_CRISTAOS_APROPRIADAS)
    
    if not tem_palavras_apropriadas:
        return False, 'O conteúdo deve estar relacionado com temas cristãos apropriados.'
    
    return True, 'Validado'

def allowed_file(filename):
    """Verifica se a extensão do arquivo é permitida"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def save_uploaded_file(file):
    """Salva o arquivo enviado no servidor"""
    if not file or file.filename == '':
        return None, None, None
    
    if not allowed_file(file.filename):
        return None, None, f'Tipo de arquivo não permitido. Aceitos: {", ".join(ALLOWED_EXTENSIONS)}'
    
    # Gerar nome seguro para o arquivo
    ext = file.filename.rsplit('.', 1)[1].lower()
    timestamp = datetime.utcnow().strftime('%Y%m%d_%H%M%S')
    safe_filename = secure_filename(f'doc_{timestamp}_{current_user.id}.{ext}')
    
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], safe_filename)
    file.save(filepath)
    
    # Retornar URL relativa e informações
    document_url = f'/download/{safe_filename}'
    return document_url, file.filename, ext


def save_profile_photo(file):
    """Salva a foto de perfil do usuário"""
    if not file or file.filename == '':
        return None, None

    ext = file.filename.rsplit('.', 1)[1].lower() if '.' in file.filename else ''
    if ext not in ALLOWED_PROFILE_EXTENSIONS:
        return None, f'Tipo de imagem não permitido. Aceitos: {", ".join(ALLOWED_PROFILE_EXTENSIONS)}'

    timestamp = datetime.utcnow().strftime('%Y%m%d_%H%M%S')
    safe_filename = secure_filename(f'profile_{timestamp}_{file.filename}')
    filepath = os.path.join(app.config['PROFILE_UPLOAD_FOLDER'], safe_filename)
    file.save(filepath)

    return f'/profile-photos/{safe_filename}', None

# Modelos do Banco de Dados
class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    full_name = db.Column(db.String(120))
    bio = db.Column(db.Text)
    avatar_url = db.Column(db.String(200), default='/static/images/default-avatar.png')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)
    
    posts = db.relationship('Post', backref='author', lazy=True, cascade='all, delete-orphan')
    comments = db.relationship('Comment', backref='author', lazy=True, cascade='all, delete-orphan')
    likes = db.relationship('Like', backref='user', lazy=True, cascade='all, delete-orphan')
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'full_name': self.full_name,
            'avatar_url': self.avatar_url,
            'bio': self.bio,
            'created_at': self.created_at.isoformat()
        }

class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(50), default='Geral')  # Religião, Projetos, Testemunho, Inspiração
    image_url = db.Column(db.String(200))
    document_url = db.Column(db.String(200))  # URL do documento anexado
    document_name = db.Column(db.String(200))  # Nome original do documento
    document_type = db.Column(db.String(20))  # Tipo de arquivo (pdf, docx, xlsx, etc)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    views_count = db.Column(db.Integer, default=0)
    
    comments = db.relationship('Comment', backref='post', lazy=True, cascade='all, delete-orphan')
    likes = db.relationship('Like', backref='post', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'category': self.category,
            'image_url': self.image_url,
            'document_url': self.document_url,
            'document_name': self.document_name,
            'document_type': self.document_type,
            'created_at': self.created_at.isoformat(),
            'author': self.author.to_dict(),
            'likes_count': len(self.likes),
            'comments_count': len(self.comments),
            'views_count': self.views_count
        }

class Comment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey('post.id'), nullable=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'content': self.content,
            'created_at': self.created_at.isoformat(),
            'author': self.author.to_dict()
        }

class Like(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey('post.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class ChatMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.Text, nullable=False)
    sender_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    receiver_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)  # None para mensagem global
    is_admin = db.Column(db.Boolean, default=False)  # True se enviada por admin
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    sender = db.relationship('User', foreign_keys=[sender_id], backref='sent_messages')
    receiver = db.relationship('User', foreign_keys=[receiver_id], backref='received_messages')
    
    def to_dict(self):
        return {
            'id': self.id,
            'content': self.content,
            'sender': {
                'id': self.sender.id,
                'username': self.sender.username,
                'full_name': self.sender.full_name,
                'avatar_url': self.sender.avatar_url
            },
            'is_admin': self.is_admin,
            'created_at': self.created_at.isoformat()
        }

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Rotas
@app.route('/')
def index():
    page = request.args.get('page', 1, type=int)
    posts = Post.query.order_by(Post.created_at.desc()).paginate(page=page, per_page=10)
    categories = ['Geral', 'Religião', 'Projetos', 'Testemunho', 'Inspiração']
    return render_template('index.html', posts=posts, categories=categories)

@app.route('/style.css')
def serve_css():
    return send_file('style.css', mimetype='text/css')

@app.route('/script.js')
def serve_js():
    return send_file('script.js', mimetype='application/javascript')

@app.route('/conteudo.json')
def serve_conteudo():
    return send_file('conteudo.json', mimetype='application/json')

@app.route('/Bib.jpg.webp')
def serve_background():
    return send_file('Bib.jpg.webp', mimetype='image/webp')

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        if request.content_type and 'multipart/form-data' in request.content_type:
            username = request.form.get('username', '').strip()
            email = request.form.get('email', '').strip()
            password = request.form.get('password', '')
            full_name = request.form.get('full_name', '').strip()
            avatar_url = request.form.get('avatar_url', '').strip()
            avatar_file = request.files.get('avatar')
        else:
            data = request.get_json(silent=True) or {}
            username = data.get('username', '').strip()
            email = data.get('email', '').strip()
            password = data.get('password', '')
            full_name = data.get('full_name', '').strip()
            avatar_url = data.get('avatar_url', '').strip()
            avatar_file = None

        # Validações
        if not username or len(username) < 3:
            return jsonify({'error': 'Usuário deve ter no mínimo 3 caracteres'}), 400

        if not email or '@' not in email:
            return jsonify({'error': 'Email inválido'}), 400

        if not password or len(password) < 6:
            return jsonify({'error': 'Senha deve ter no mínimo 6 caracteres'}), 400

        if User.query.filter_by(username=username).first():
            return jsonify({'error': 'Usuário já existe'}), 400

        if User.query.filter_by(email=email).first():
            return jsonify({'error': 'Email já cadastrado'}), 400

        profile_photo_url = None
        if avatar_file and avatar_file.filename:
            profile_photo_url, error = save_profile_photo(avatar_file)
            if not profile_photo_url:
                return jsonify({'error': error or 'Imagem inválida'}), 400
        elif avatar_url:
            if not avatar_url.startswith(('http://', 'https://')):
                return jsonify({'error': 'URL da foto de perfil inválida'}), 400
            profile_photo_url = avatar_url

        user = User(username=username, email=email, full_name=full_name, avatar_url=profile_photo_url or '/static/images/default-avatar.png')
        user.set_password(password)
        db.session.add(user)
        db.session.commit()

        login_user(user)
        return jsonify({'message': 'Cadastro realizado com sucesso', 'user': user.to_dict()}), 201

    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        data = request.get_json()
        username_or_email = data.get('username', '').strip()
        password = data.get('password', '')
        
        # Tentar encontrar por username ou email
        user = User.query.filter_by(username=username_or_email).first()
        if not user:
            user = User.query.filter_by(email=username_or_email).first()
        
        if user and user.check_password(password):
            login_user(user)
            return jsonify({'message': 'Login realizado com sucesso', 'user': user.to_dict()}), 200
        
        return jsonify({'error': 'Usuário ou senha incorretos'}), 401
    
    return render_template('login.html')

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('index'))

@app.route('/profile/<username>')
def profile(username):
    user = User.query.filter_by(username=username).first_or_404()
    posts = Post.query.filter_by(user_id=user.id).order_by(Post.created_at.desc()).all()
    return render_template('profile.html', user=user, posts=posts)

@app.route('/api/posts', methods=['GET', 'POST'])
def posts_api():
    if request.method == 'POST':
        if not current_user.is_authenticated:
            return jsonify({'error': 'Não autenticado'}), 401
        
        # Verificar se é multipart/form-data (com arquivo) ou JSON
        if request.content_type and 'multipart/form-data' in request.content_type:
            titulo = request.form.get('title', '').strip()
            conteudo = request.form.get('content', '').strip()
            categoria = request.form.get('category', 'Geral')
            imagem = request.form.get('image_url', '').strip()
            arquivo = request.files.get('document')
        else:
            data = request.get_json()
            titulo = data.get('title', '').strip()
            conteudo = data.get('content', '').strip()
            categoria = data.get('category', 'Geral')
            imagem = data.get('image_url', '').strip()
            arquivo = None
        
        # Validações básicas
        if not titulo or len(titulo) < 5:
            return jsonify({'error': 'Título deve ter pelo menos 5 caracteres'}), 400
        
        if not conteudo or len(conteudo) < 20:
            return jsonify({'error': 'Conteúdo deve ter pelo menos 20 caracteres'}), 400
        
        if len(titulo) > 200:
            return jsonify({'error': 'Título não pode exceder 200 caracteres'}), 400
        
        if len(conteudo) > 5000:
            return jsonify({'error': 'Conteúdo não pode exceder 5000 caracteres'}), 400
        
        # Validar conteúdo cristão apropriado
        valido, mensagem = validar_conteudo_cristao(titulo, conteudo)
        if not valido:
            return jsonify({'error': mensagem}), 400
        
        # Validar URL da imagem se fornecida
        if imagem and not imagem.startswith(('http://', 'https://')):
            return jsonify({'error': 'URL da imagem inválida'}), 400
        
        # Categorias permitidas
        categorias_permitidas = ['Geral', 'Testemunho', 'Inspiração', 'Artigos', 'Estudos', 'Eventos', 'Oração']
        if categoria not in categorias_permitidas:
            categoria = 'Geral'
        
        # Processar arquivo se fornecido
        document_url = None
        document_name = None
        document_type = None
        
        if arquivo and arquivo.filename != '':
            document_url, document_name, document_type = save_uploaded_file(arquivo)
            if document_url is None:
                return jsonify({'error': document_type}), 400
        
        # Criar post
        post = Post(
            title=titulo,
            content=conteudo,
            category=categoria,
            image_url=imagem if imagem else None,
            document_url=document_url,
            document_name=document_name,
            document_type=document_type,
            user_id=current_user.id
        )
        db.session.add(post)
        db.session.commit()
        
        return jsonify(post.to_dict()), 201
    
    # GET - Recuperar posts
    page = request.args.get('page', 1, type=int)
    category = request.args.get('category')
    limit = request.args.get('limit', 50, type=int)
    
    # Limitar o número máximo de posts por page
    limit = min(limit, 100)
    
    query = Post.query
    
    if category:
        query = query.filter_by(category=category)
    
    posts = query.order_by(Post.created_at.desc()).limit(limit).all()
    return jsonify([post.to_dict() for post in posts])

@app.route('/api/posts/<int:post_id>', methods=['GET', 'PUT', 'DELETE'])
def post_detail(post_id):
    post = Post.query.get_or_404(post_id)
    
    if request.method == 'GET':
        post.views_count += 1
        db.session.commit()
        return jsonify(post.to_dict())
    
    if request.method == 'PUT':
        if not current_user.is_authenticated or post.user_id != current_user.id:
            return jsonify({'error': 'Não autorizado'}), 403
        
        data = request.get_json()
        post.title = data.get('title', post.title)
        post.content = data.get('content', post.content)
        post.category = data.get('category', post.category)
        post.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify(post.to_dict())
    
    if request.method == 'DELETE':
        if not current_user.is_authenticated or post.user_id != current_user.id:
            return jsonify({'error': 'Não autorizado'}), 403
        
        db.session.delete(post)
        db.session.commit()
        
        return jsonify({'message': 'Post deletado com sucesso'}), 200

@app.route('/api/posts/<int:post_id>/like', methods=['POST'])
@login_required
def like_post(post_id):
    post = Post.query.get_or_404(post_id)
    
    existing_like = Like.query.filter_by(user_id=current_user.id, post_id=post_id).first()
    
    if existing_like:
        db.session.delete(existing_like)
    else:
        like = Like(user_id=current_user.id, post_id=post_id)
        db.session.add(like)
    
    db.session.commit()
    
    return jsonify({
        'likes_count': len(post.likes),
        'liked': not existing_like
    })

@app.route('/api/posts/<int:post_id>/comments', methods=['GET', 'POST'])
def post_comments(post_id):
    post = Post.query.get_or_404(post_id)
    
    if request.method == 'GET':
        comments = Comment.query.filter_by(post_id=post_id).order_by(Comment.created_at.desc()).all()
        return jsonify([comment.to_dict() for comment in comments])
    
    if not current_user.is_authenticated:
        return jsonify({'error': 'Não autenticado'}), 401
    
    data = request.get_json()
    comment = Comment(
        content=data.get('content'),
        user_id=current_user.id,
        post_id=post_id
    )
    db.session.add(comment)
    db.session.commit()
    
    return jsonify(comment.to_dict()), 201

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/community')
def community():
    users = User.query.all()
    return render_template('community.html', users=users)

# ========== ENDPOINTS DE CHAT ==========

@app.route('/api/chat/messages', methods=['GET', 'POST'])
@login_required
def chat_messages():
    """GET: Recuperar mensagens | POST: Enviar mensagem"""
    
    if request.method == 'POST':
        data = request.get_json()
        conteudo = data.get('content', '').strip()
        receiver_id = data.get('receiver_id')  # None para global
        
        # Validações
        if not conteudo or len(conteudo) < 1:
            return jsonify({'error': 'Mensagem não pode estar vazia'}), 400
        
        if len(conteudo) > 1000:
            return jsonify({'error': 'Mensagem muito longa (máximo 1000 caracteres)'}), 400
        
        # Criar mensagem
        mensagem = ChatMessage(
            content=conteudo,
            sender_id=current_user.id,
            receiver_id=receiver_id,
            is_admin=False
        )
        
        db.session.add(mensagem)
        db.session.commit()
        
        return jsonify(mensagem.to_dict()), 201
    
    # GET - Recuperar mensagens
    limit = request.args.get('limit', 50, type=int)
    receiver_id = request.args.get('receiver_id', type=int)
    limit = min(limit, 100)  # Máximo 100 mensagens
    
    query = ChatMessage.query
    
    if receiver_id:
        # Chat privado entre dois usuários
        query = query.filter(
            ((ChatMessage.sender_id == current_user.id) & (ChatMessage.receiver_id == receiver_id)) |
            ((ChatMessage.sender_id == receiver_id) & (ChatMessage.receiver_id == current_user.id))
        )
    else:
        # Chat global (receiver_id é None)
        query = query.filter_by(receiver_id=None)
    
    mensagens = query.order_by(ChatMessage.created_at.desc()).limit(limit).all()
    mensagens.reverse()  # Mostrar mais antigas primeiro
    
    return jsonify([msg.to_dict() for msg in mensagens])

@app.route('/api/chat/users', methods=['GET'])
@login_required
def chat_users():
    """Recuperar lista de usuários para chat privado"""
    usuarios = User.query.filter(User.id != current_user.id).all()
    
    return jsonify([{
        'id': user.id,
        'username': user.username,
        'full_name': user.full_name,
        'avatar_url': user.avatar_url
    } for user in usuarios])

@app.route('/api/auth/current-user', methods=['GET'])
def get_current_user():
    """Recuperar dados do usuário logado"""
    if current_user.is_authenticated:
        return jsonify(current_user.to_dict())
    return jsonify({'error': 'Não autenticado'}), 401

@app.route('/download/<filename>')
def download_document(filename):
    """Download seguro de documentos"""
    try:
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(filename))

        # Validar se o arquivo existe e está na pasta correta
        if not os.path.exists(filepath) or not os.path.isfile(filepath):
            return jsonify({'error': 'Arquivo não encontrado'}), 404

        # Validar que o arquivo está realmente na pasta de uploads
        real_path = os.path.realpath(filepath)
        upload_path = os.path.realpath(app.config['UPLOAD_FOLDER'])

        if not real_path.startswith(upload_path):
            return jsonify({'error': 'Acesso negado'}), 403

        return send_file(filepath, as_attachment=True, download_name=filename)
    except Exception as e:
        return jsonify({'error': f'Erro ao baixar arquivo: {str(e)}'}), 500


@app.route('/profile-photos/<filename>')
def serve_profile_photo(filename):
    filepath = os.path.join(app.config['PROFILE_UPLOAD_FOLDER'], secure_filename(filename))
    if not os.path.exists(filepath):
        return jsonify({'error': 'Foto de perfil não encontrada'}), 404
    return send_file(filepath, mimetype='image/jpeg')

@app.errorhandler(404)
def not_found(error):
    return render_template('404.html'), 404

@app.errorhandler(500)
def server_error(error):
    return render_template('500.html'), 500

# Inicializa as tabelas também quando a aplicação é iniciada pelo
# Gunicorn/Render. O bloco __main__ não é executado nesse cenário.
with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
