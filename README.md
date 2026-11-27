# 🌸 Sakura Muse

Um site-tributo romântico, em estética *anime dark + sakura*: pétalas caindo, 11 qualidades com textos poéticos, uma timeline do que ela desperta (tudo escrito em segunda pessoa, falando direto com ela), um player com lyrics sincronizadas, contador, metas, frases rotativas e um mural de recados.

- **Front-end:** Angular 22 (standalone, signals, zoneless, SCSS) → GitHub Pages
- **Back-end:** Python + FastAPI, **sem banco de dados** (JSON em arquivo) → Render

```
.
├── .github/workflows/deploy.yml   # publica o front no GitHub Pages
├── backend/                       # FastAPI  (ver backend/README.md)
│   ├── app/
│   │   ├── main.py  config.py  storage.py  schemas.py  auth.py
│   │   ├── routers/   tracks · quotes · messages · goals · stats · timeline
│   │   └── data/      *.json (seed: faixas com LRC, frases, metas, timeline…)
│   ├── requirements.txt  render.yaml  .env.example
└── frontend/                      # Angular  (ver frontend/README.md)
    ├── public/   avatar, favicon, covers/
    └── src/app/  core · data · player · sections · shared · pages
```

---

## 1. Rodar localmente

**Back-end** (Python 3.11+):

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # Windows  (Linux/macOS: source .venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env            # Linux/macOS: cp — depois edite ADMIN_API_KEY
uvicorn app.main:app --reload --port 8000
```

**Front-end** (Node.js ≥ 22.22.3 ou 24+):

```bash
cd frontend
npm install
npm start                          # http://localhost:4200
```

## 2. Personalizar

| O quê                                   | Onde                                        |
| --------------------------------------- | ------------------------------------------- |
| Nome ("Ana"), apelido ("japinha"), avatar, hero, rodapé     | `frontend/src/app/data/site-texts.ts`       |
| As 11 qualidades                        | `frontend/src/app/data/qualities.ts`        |
| Timeline, frases, metas, músicas        | `backend/app/data/*.json`                   |
| Respostas do formulário / fallback das lyrics | `backend/app/data/content.json`       |

## 3. Trocar a URL da API

Edite `frontend/src/environments/environment.prod.ts`:

```ts
apiUrl: 'https://SEU-SERVICO.onrender.com',
```

(`environment.ts` é o local, `http://localhost:8000`.)

## 4. Subir o back-end no Render

1. Suba este repositório no GitHub.
2. No Render: **New → Blueprint** e aponte para o repo (ele lê `backend/render.yaml`, com `rootDir: backend`).
   Ou **New → Web Service** manual com:
   - Root directory: `backend`
   - Build: `pip install -r requirements.txt`
   - Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Health check: `/health`
3. Em **Environment**, configure:
   - `ADMIN_API_KEY` — uma senha longa e aleatória
   - `CORS_ORIGINS` — `https://SEU_USUARIO.github.io`
   - `SINCE_DATE` — data de início do contador, ex. `2026-01-01`

> ⚠️ **Render free tem disco efêmero:** a cada restart/deploy (e depois de ~15 min sem visitas o serviço dorme), os JSONs voltam ao seed do repositório — recados novos e metas marcadas se perdem. O seed é recriado automaticamente no boot. Para persistir, use um plano com disco e `DATA_DIR=/var/data` (há um bloco comentado no `render.yaml`).
> A primeira visita após o serviço dormir pode levar ~30–60 s; o site mostra skeletons e um aviso enquanto a API acorda.

## 5. Publicar o front no GitHub Pages

1. Ajuste a URL da API (passo 3) e faça push na `main`.
2. No GitHub: **Settings → Pages → Source: GitHub Actions**.
3. O workflow `.github/workflows/deploy.yml` builda com `--base-href /<nome-do-repo>/` e publica.
   O site fica em `https://SEU_USUARIO.github.io/<nome-do-repo>/`.

As rotas usam hash (`/#/admin`), então recarregar a página nunca dá 404.

## 6. Área de admin

Rodapé → "cuidar do jardim" (`/#/admin`). Informe a `ADMIN_API_KEY` para ler recados, adicionar frases, metas e faixas (MP3 por URL ou YouTube, com LRC e/ou letra em texto) e dar "+1 dia" no contador. Marcar metas na própria home também pede a chave.

## Sobre as músicas de exemplo

As 3 faixas do seed usam MP3s instrumentais de demonstração (SoundHelix) com letras originais escritas para este projeto. Troque por músicas suas no admin ou em `backend/app/data/tracks.json`. Para o visualizador ler o áudio real, o arquivo precisa vir com CORS — o jeito mais simples é colocá-lo em `frontend/public/audio/`.
