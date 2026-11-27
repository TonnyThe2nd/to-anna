# Sakura Muse — API (FastAPI)

API sem banco de dados: tudo vive em arquivos JSON em `app/data/`, carregados para a memória no boot e regravados a cada escrita (de forma atômica e protegida por `asyncio.Lock`).

## Rodar localmente

Requer **Python 3.11+**.

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate   |   Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # e troque ADMIN_API_KEY
uvicorn app.main:app --reload --port 8000
```

- Swagger: http://localhost:8000/docs
- Health: http://localhost:8000/health

> Localmente, por padrão, as escritas vão para os próprios arquivos de `app/data/` (que também são o seed).
> Para testar sem alterar o seed, defina `DATA_DIR=./.data` no `.env`.

## Variáveis de ambiente

| Variável        | Para quê                                                                    |
| --------------- | --------------------------------------------------------------------------- |
| `ADMIN_API_KEY` | Valor esperado no header `X-Admin-Key`. Sem ela, rotas protegidas dão 401.  |
| `CORS_ORIGINS`  | Origens liberadas, separadas por vírgula (ex.: `https://usuario.github.io`). |
| `SINCE_DATE`    | Início do contador "Dias que você me inspira" (`AAAA-MM-DD`).                |
| `DATA_DIR`      | (Opcional) pasta dos JSONs — use um disco persistente no Render pago.       |

## Endpoints

| Método | Rota                       | Auth | Descrição                                  |
| ------ | -------------------------- | ---- | ------------------------------------------ |
| GET    | `/health`                  |      | `{ "status": "ok" }`                       |
| GET    | `/api/tracks`              |      | Faixas (com lyrics embutidas)              |
| GET    | `/api/tracks/{id}`         |      | Uma faixa                                  |
| GET    | `/api/tracks/{id}/lyrics`  |      | `{ lrc, plainLyrics, fallback }`           |
| POST   | `/api/tracks`              | 🔑   | Adiciona faixa                             |
| DELETE | `/api/tracks/{id}`         | 🔑   | Remove faixa                               |
| GET    | `/api/quotes`              |      | Frases                                     |
| GET    | `/api/quotes/random`       |      | Frase aleatória                            |
| POST   | `/api/quotes`              | 🔑   | Adiciona frase                             |
| GET    | `/api/messages`            | 🔑   | Lista recados                              |
| POST   | `/api/messages`            |      | Envia recado → `{ id, reply }` (resposta poética) |
| GET    | `/api/goals`               |      | Metas                                      |
| POST   | `/api/goals`               | 🔑   | Cria meta                                  |
| PATCH  | `/api/goals/{id}`          | 🔑   | Edita / conclui (`{ "done": true }`)       |
| DELETE | `/api/goals/{id}`          | 🔑   | Remove meta                                |
| GET    | `/api/timeline`            |      | Os 6 momentos de "O que eu sinto"          |
| GET    | `/api/stats`               |      | `{ days_inspired, since_date, total_messages, total_tracks, total_goals_done }` |
| POST   | `/api/stats/tick`          | 🔑   | +1 no contador                             |

🔑 = header `X-Admin-Key: <ADMIN_API_KEY>`.

### Modelo de faixa

```json
{
  "id": "trk-xxxx",
  "title": "Pétalas no Asfalto",
  "artist": "Sakura Muse Ensemble",
  "coverUrl": "covers/petalas-no-asfalto.svg",
  "audioUrl": "https://…/musica.mp3",
  "source": "file",
  "lrc": "[00:12.00]Primeira linha\n[00:19.00]Segunda linha",
  "plainLyrics": "Primeira linha\nSegunda linha",
  "durationSec": 372
}
```

- `source: "youtube"` → `audioUrl` pode ser qualquer link do YouTube (ou só o ID).
- `coverUrl` relativo (ex.: `covers/x.svg`) é resolvido contra o site do front.

## Arquivos de dados (`app/data/`)

`tracks.json`, `quotes.json`, `messages.json`, `goals.json`, `stats.json`, `timeline.json` e `content.json` (respostas poéticas do formulário e frases de fallback das lyrics).

## Deploy no Render

Veja o `render.yaml`. **Atenção:** no plano free o disco é efêmero — a cada restart/deploy os JSONs voltam ao seed do repositório (recados e metas marcadas se perdem). O seed é recriado automaticamente no boot. Para persistir, use um plano com disco e `DATA_DIR=/var/data`.
