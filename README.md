# 🐾 Petlup API

API REST do **Petlup**, uma plataforma de adoção responsável de cães e gatos. Cuida de usuários, anúncios de pets, contato para adoção, blog e denúncias.

Front-end: [Petlup](https://github.com/thailsondiniz/petlup_website)

## Tecnologias

- Node.js e Express
- MongoDB com Mongoose
- Autenticação com JWT e senhas com bcryptjs
- Upload com Multer e armazenamento de imagens no Cloudinary
- E-mails com Resend
- Limite de requisições com express-rate-limit

## Como rodar

**Pré-requisitos:** Node.js 20 ou superior, um MongoDB (local ou Atlas) e contas no Cloudinary e no Resend.

```bash
git clone https://github.com/thailsondiniz/petlup_api.git
cd petlup_api
npm install
cp .env.example .env   # preencha as variáveis
npm run dev
```

A API sobe em `http://localhost:3000`. Para testar: `GET /api/ping`.

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor com recarga automática (nodemon) |
| `npm start` | Servidor em modo de produção |

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `MONGO_URI` | String de conexão do MongoDB |
| `JWT_SECRET` | Segredo usado para assinar os tokens (use um valor longo e aleatório) |
| `PORT` | Porta do servidor (padrão: `3000`) |
| `CLOUDINARY_CLOUD_NAME` | Nome da conta no Cloudinary |
| `CLOUDINARY_API_KEY` | Chave da API do Cloudinary |
| `CLOUDINARY_API_SECRET` | Segredo da API do Cloudinary |
| `RESEND_API_KEY` | Chave da API do Resend. O servidor não inicia sem ela |
| `RESEND_FROM_EMAIL` | Remetente dos e-mails |
| `FRONTEND_URL` | URL do front-end, usada nos links de redefinição de senha e de compartilhamento |
| `API_URL` | URL pública da API, usada no compartilhamento e no self-ping |

## Endpoints

🔒 exige o cabeçalho `Authorization: Bearer <token>` · 👑 exige também perfil de administrador

### Usuários (`/api/users`)

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/register` | Público | Cria uma conta (`name`, `email`, `telefone`, `password`) |
| POST | `/login` | Público | Retorna o token (válido por 30 dias) |
| GET | `/:id` | Público | Perfil público |
| POST | `/auth/forgot-password` | Público | Envia o link de redefinição por e-mail |
| POST | `/auth/reset-password` | Público | Define a nova senha (`token`, `id`, `password`) |
| GET | `/favorites/my` | 🔒 | Lista os favoritos |
| POST | `/favorites/toggle/:petId` | 🔒 | Adiciona ou remove um favorito |
| PUT | `/:id` | 🔒 | Atualiza nome e descrição do próprio perfil |
| PUT | `/:id/foto` | 🔒 | Atualiza a foto de perfil (campo `imagemPerfil`) |
| PUT | `/:id/capa` | 🔒 | Atualiza a capa (campo `imagemCapa`) |

### Pets (`/api/pets`)

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/` | Público | Lista paginada. Query: `page`, `limit`, `sort` (`recent` ou `old`), `status` |
| POST | `/mylocation` | Público | Filtra por `estado` e `cidade` |
| GET | `/stats/public` | Público | Total de adoções e adoções do dia |
| GET | `/user/:id` | Público | Pets de um usuário |
| GET | `/:id` | Público | Detalhes de um pet |
| GET | `/:id/share` | Público | Página com Open Graph para redes sociais, que redireciona ao anúncio |
| GET | `/my` | 🔒 | Pets do usuário logado |
| POST | `/` | 🔒 | Cadastra um pet (`multipart/form-data`, até 3 `imagens`) |
| PATCH | `/:id` | 🔒 dono | Atualiza o anúncio. `status: false` marca como adotado |
| DELETE | `/:id` | 🔒 dono ou 👑 | Remove o anúncio e as imagens |

Campos do pet: `especie` (`Cachorro` ou `Gato`), `nome`, `raca`, `idade`, `sexo` (`Macho` ou `Femea`, sem acento), `estado`, `cidade` e `descricao` (opcional).

### Adoção, blog, denúncias e apoio

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/api/adoptions/contact/:petId` | Público | Registra o interesse (`nome`, `whatsapp`, `mensagem`) e retorna o link do WhatsApp |
| GET | `/api/posts` | Público | Lista até 10 posts |
| GET | `/api/posts/:id` | Público | Detalhes de um post |
| POST | `/api/posts` | 👑 | Cria um post (`title`, `content`, `image`) |
| PUT / DELETE | `/api/posts/:id` | 👑 | Edita ou remove um post |
| POST | `/api/reports` | Público | Denuncia um anúncio (`pet`, `motivo`; `nome`, `email` e `descricao` opcionais) |
| GET | `/api/reports` | 👑 | Lista as denúncias |
| GET | `/api/reports/:id` | 👑 | Detalhes de uma denúncia |
| PUT | `/api/reports/:id` | 👑 | Atualiza o status (`pendente`, `resolvida`, `descartada`) |
| GET | `/api/reports/stats/dashboard` | 👑 | Métricas do painel |
| GET | `/api/enums/racas` | Público | Raças aceitas, por espécie |
| GET | `/api/ping` | Público | Verificação de saúde |

## Regras de negócio

- Imagens: JPEG, PNG ou WebP, com até 5 MB cada.
- Limites por IP a cada 15 minutos: 15 logins, 5 pedidos de recuperação de senha, 10 redefinições e 15 cadastros de pet.
- O link de redefinição de senha vale por 1 hora, com intervalo de 2 minutos entre envios.
- Cadastros repetidos do mesmo pet em menos de 90 segundos são recusados.

## Estrutura

```
server.js          # Inicialização, rotas e conexão com o banco
src/
├── config/        # Cloudinary
├── controllers/   # Tratamento das requisições
├── middleware/    # Autenticação, permissões, upload e rate limit
├── models/        # Schemas do Mongoose
├── routes/        # Definição das rotas
└── services/      # Regras de negócio e integrações
```

## Deploy

Preparada para o [Render](https://render.com): comando de build `npm install` e de início `npm start`. Com `RENDER_EXTERNAL_URL` (definida pelo próprio Render) ou `API_URL`, a API chama `/api/ping` a cada 10 minutos para não hibernar.

Para criar o primeiro administrador, altere o campo `role` do usuário para `admin` direto no banco.
