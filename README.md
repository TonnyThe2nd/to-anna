# 🌸 Sakura Muse

<<<<<<< HEAD
Um site-tributo romântico, em estética *anime dark + sakura*: pétalas caindo, qualidades com textos poéticos, uma timeline do que ela desperta (tudo escrito em segunda pessoa, falando direto com ela), um player com lyrics, contador, metas, frases rotativas e recados por WhatsApp.

**O site é 100% estático** e roda inteiro no GitHub Pages, sem servidor: carrega na hora, sem esperar API acordar.

- **Front-end:** Angular 22 (standalone, signals, zoneless, SCSS) → GitHub Pages
- **Dados:** arquivos JSON em `frontend/public/data/`, publicados junto com o site
- **Recados:** abrem o WhatsApp com a mensagem já escrita para o seu número
- `backend/` (FastAPI) ficou no repositório só como referência; **o site não usa mais**. Pode desligar o serviço no Render.

```
.
├── .github/workflows/deploy.yml   # publica o site no GitHub Pages
└── frontend/
    ├── public/
    │   ├── data/     tracks · quotes · timeline · goals · stats · content (.json)
    │   ├── covers/   avatar.svg  favicon.svg
    └── src/app/      core · data · player · sections · shared · pages
```

---

## 1. Rodar localmente

Node.js ≥ 22.22.3 ou 24+:

```bash
cd frontend
npm install
npm start          # http://localhost:4200
```

## 2. Personalizar

| O quê                                                    | Onde                                      |
| -------------------------------------------------------- | ----------------------------------------- |
| Nome, apelido, avatar, frases do topo, rodapé, redes     | `frontend/src/app/data/site-texts.ts`     |
| **Número do WhatsApp** que recebe os recados (`whatsappNumber`) | `frontend/src/app/data/site-texts.ts` |
| As qualidades (cards e textos longos)                    | `frontend/src/app/data/qualities.ts`      |
| Músicas e letras                                         | `frontend/public/data/tracks.json`        |
| Frases rotativas                                         | `frontend/public/data/quotes.json`        |
| Timeline "O que você desperta em mim"                    | `frontend/public/data/timeline.json`      |
| Metas (marque `"done": true` quando cumprir)             | `frontend/public/data/goals.json`         |
| Data de início do contador (`since_date`) e dias extras  | `frontend/public/data/stats.json`         |
| Respostas após o recado / frases quando não há letra     | `frontend/public/data/content.json`       |

Depois de editar, faça commit e push: o GitHub Pages republica sozinho.

### Importar letras

```bash
cd backend
python scripts/import_lyrics.py letras.json            # --offset-ms 2000 para atrasar a sincronia
```

O script atualiza `frontend/public/data/tracks.json`. Aceita `letra_sincronizada` (vira LRC) e `letra` (texto puro).

## 3. Publicar no GitHub Pages

1. No GitHub: **Settings → Pages → Source: GitHub Actions**.
2. Faça push na `main`. O workflow builda com `--base-href /<nome-do-repo>/` e publica em
   `https://SEU_USUARIO.github.io/<nome-do-repo>/`.

## Músicas e visualizador

As faixas tocam pelo YouTube (`"source": "youtube"`), e nelas o visualizador usa ondas simuladas, porque o YouTube não deixa ler o áudio. Para ondas reais, coloque o MP3 em `frontend/public/audio/` e use `"source": "file"`, `"audioUrl": "audio/minha-musica.mp3"`.
=======
>>>>>>> 7de55668f1c3300b85b27a7e56e05515c7c98ebd
