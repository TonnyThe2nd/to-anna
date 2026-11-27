# Sakura Muse — Front-end (Angular 22)

Standalone components, signals, zoneless, SCSS.

## Rodar localmente

Requer **Node.js ≥ 22.22.3** (ou 24+) — exigência do Angular CLI 22.

```bash
cd frontend
npm install
npm start          # http://localhost:4200 (API esperada em http://localhost:8000)
```

## Onde mexer

| O quê                                     | Arquivo                                   |
| ----------------------------------------- | ----------------------------------------- |
| Nome, apelido, kanji, avatar, frases do hero, rodapé, redes | `src/app/data/site-texts.ts`     |
| As 11 qualidades (textos curto e longo)   | `src/app/data/qualities.ts`               |
| URL da API (local / produção)             | `src/environments/environment*.ts`        |
| Paleta e mixins                           | `src/styles/_tokens.scss`                 |
| Capas das músicas                         | `public/covers/`                          |

**Foto no avatar:** coloque a imagem em `public/` (ex.: `public/ana.jpg`) e troque `avatarUrl` em `site-texts.ts`.

## Estrutura

```
src/app/
  core/
    api.ts                       URL base + rotas protegidas + resolução de assets
    models.ts
    guards/admin.guard.ts        protege /#/admin
    interceptors/                X-Admin-Key (só em rotas protegidas) + toasts de erro
    player/player.service.ts     motor de áudio (Web Audio + fallback sem CORS)
    player/youtube.adapter.ts    faixas source="youtube"
    services/                    Track, Lyrics, Quote, Message, Goal, Stats, Timeline, Admin, Toast
  data/                          textos do site
  player/                        player, lyrics, visualizer, track-list
  sections/                      hero, qualities(+modal), timeline, goals, quotes, message-form, footer
  shared/                        canvas de sakura, cursor, toasts, diálogo de chave, ícones, reveal
  pages/                         home e admin
```

## Player e lyrics

- **LRC** (`[mm:ss.xx]texto`): linha ativa centralizada, rosa sakura, escala 1.08, glow e karaokê (preenchimento da esquerda para a direita, liga/desliga no botão de microfone). Clique numa linha para pular até ela.
- **Texto puro**: rolagem automática proporcional à música (pausa se você rolar manualmente).
- **Sem letra**: frase poética de fallback vinda da API.
- Botão ⤢ alterna para **lyrics em tela cheia** (Esc sai; espaço = play/pause; ←/→ = ±5s).

### Visualizador e CORS

O visualizador lê o áudio real pela Web Audio API **somente** se o MP3 vier com cabeçalho CORS (ou do mesmo domínio). Os MP3s de demonstração (SoundHelix) não enviam CORS, então o player detecta isso, troca para um `<audio>` sem CORS (para o som não ficar mudo) e anima ondas simuladas.
Para ondas reais, coloque os arquivos em `public/audio/` e use `audioUrl: "audio/minha-musica.mp3"`.

## Admin

Acesse `/#/admin` (link "cuidar do jardim" no rodapé) e informe a `ADMIN_API_KEY`. A chave fica no `localStorage` deste navegador; "sair" apaga.

## Build / deploy

```bash
npm run build:pages     # base-href /sakura-muse/ — ajuste para o nome do seu repositório
```

O workflow `.github/workflows/deploy.yml` faz isso automaticamente (usa o nome do repositório como base-href).
