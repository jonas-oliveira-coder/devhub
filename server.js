import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { PrismaClient } from './generated/prisma/client.ts';

const app = express();
app.use(express.json());

// CORS Middleware
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

const prisma = new PrismaClient();

// Chave secreta efêmera gerada em tempo de execução caso a variável de ambiente não exista
const ephemeralSecret = crypto.randomBytes(32).toString('hex');

function getSecret() {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  // TODO(security): Gerar segredo efêmero e avisar no console em ambiente de teste/sandbox
  console.warn('WARNING(security): Usando segredo JWT efêmero gerado aleatoriamente. Sessões serão invalidadas se o servidor reiniciar.');
  return ephemeralSecret;
}

// Middleware de Autenticação JWT
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2) {
    return res.status(401).json({ error: 'Erro no formato do token' });
  }

  const [scheme, token] = parts;
  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ error: 'Token malformatado' });
  }

  const secret = getSecret();
  jwt.verify(token, secret, { algorithms: ['HS256'] }, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Token inválido ou expirado' });
    }

    if (!decoded || !decoded.userId) {
      return res.status(401).json({ error: 'Token inválido: ID do desenvolvedor ausente' });
    }

    const userId = parseInt(decoded.userId, 10);
    if (isNaN(userId)) {
      return res.status(401).json({ error: 'Token inválido: ID do desenvolvedor deve ser numérico' });
    }

    req.userId = userId;
    return next();
  });
}

// Rota pública para buscar projetos do banco de dados (GET)
app.get('/projetos', async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      include: {
        developer: {
          select: {
            nome: true,
            githubUrl: true
          }
        }
      }
    });
    return res.json(projects);
  } catch (error) {
    console.error('Erro ao buscar projetos:', error);
    return res.status(500).json({ error: 'Erro interno no servidor ao tentar buscar os projetos' });
  }
});

// Rota protegida para cadastrar projetos
app.post('/projetos', authMiddleware, async (req, res) => {
  const { titulo, descricao, tecnologiaPrincipal } = req.body;

  // Validação dos dados de entrada
  if (!titulo || typeof titulo !== 'string' || titulo.trim() === '') {
    return res.status(400).json({ error: 'O título é obrigatório e deve ser uma string não vazia' });
  }
  if (!descricao || typeof descricao !== 'string' || descricao.trim() === '') {
    return res.status(400).json({ error: 'A descrição é obrigatória e deve ser uma string não vazia' });
  }
  if (!tecnologiaPrincipal || typeof tecnologiaPrincipal !== 'string' || tecnologiaPrincipal.trim() === '') {
    return res.status(400).json({ error: 'A tecnologia principal é obrigatória e deve ser uma string não vazia' });
  }

  try {
    // Falha Segura (Fail Safe): Verificar se o desenvolvedor de fato existe no banco
    const developer = await prisma.developer.findUnique({
      where: { id: req.userId }
    });

    if (!developer) {
      return res.status(404).json({ error: 'Desenvolvedor correspondente não encontrado' });
    }

    // Salva o projeto no Prisma utilizando o developerId obtido dinamicamente do req.userId
    const project = await prisma.project.create({
      data: {
        titulo,
        descricao,
        tecnologiaPrincipal,
        developerId: req.userId
      }
    });

    return res.status(201).json(project);
  } catch (error) {
    // TODO(security): Não expor detalhes internos de erros de banco ou SQL para o cliente
    console.error('Erro ao salvar projeto:', error);
    return res.status(500).json({ error: 'Erro interno no servidor ao tentar salvar o projeto' });
  }
});

// Rota auxiliar de testes para registrar um desenvolvedor e gerar o Token correspondente
app.post('/desenvolvedores', async (req, res) => {
  const { nome, githubUrl } = req.body;

  if (!nome || typeof nome !== 'string' || nome.trim() === '') {
    return res.status(400).json({ error: 'O nome é obrigatório e deve ser uma string não vazia' });
  }
  if (!githubUrl || typeof githubUrl !== 'string' || githubUrl.trim() === '') {
    return res.status(400).json({ error: 'O githubUrl é obrigatório e deve ser uma string não vazia' });
  }

  try {
    const developer = await prisma.developer.create({
      data: { nome, githubUrl }
    });

    const secret = getSecret();
    // Gerar token contendo o userId do desenvolvedor recém-criado
    const token = jwt.sign({ userId: developer.id }, secret, { expiresIn: '1h', algorithm: 'HS256' });

    return res.status(201).json({
      developer,
      token
    });
  } catch (error) {
    console.error('Erro ao registrar desenvolvedor:', error);
    return res.status(500).json({ error: 'Erro interno ao cadastrar desenvolvedor de teste' });
  }
});

// Rota de login para desenvolvedores cadastrados
app.post('/login', async (req, res) => {
  const { githubUrl } = req.body;

  if (!githubUrl || typeof githubUrl !== 'string' || githubUrl.trim() === '') {
    return res.status(400).json({ error: 'O githubUrl é obrigatório e deve ser uma string não vazia' });
  }

  try {
    const developer = await prisma.developer.findUnique({
      where: { githubUrl }
    });

    if (!developer) {
      return res.status(401).json({ error: 'Desenvolvedor não cadastrado' });
    }

    const secret = getSecret();
    const token = jwt.sign({ userId: developer.id }, secret, { expiresIn: '1h', algorithm: 'HS256' });

    return res.status(200).json({
      message: 'Login realizado com sucesso!',
      developer,
      token
    });
  } catch (error) {
    console.error('Erro ao realizar login:', error);
    return res.status(500).json({ error: 'Erro interno no servidor ao tentar realizar login' });
  }
});

const PORT = process.env.PORT || 3333;
const HOST = '127.0.0.1'; // Garantir que escuta apenas em localhost para testes locais seguros

app.listen(PORT, HOST, () => {
  console.log(`Servidor ativo em http://${HOST}:${PORT}`);
});
