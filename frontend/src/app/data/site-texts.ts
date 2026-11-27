/**
 * Textos fixos do site e configurações pessoais.
 * Troque o nome, o avatar e os links sociais aqui.
 */
export const SITE = {
  /** Nome exibido em destaque no hero. */
  name: 'Ana',
  /** Apelido carinhoso, exibido logo abaixo do nome. */
  nickname: 'japinha',
  /** Kanji decorativo ao lado do nome (花 = flor). */
  kanji: '花',
  /**
   * Avatar do hero. Coloque a foto dela em frontend/public/ (ex.: ana.jpg)
   * e troque para 'ana.jpg'. O SVG abaixo é só um placeholder.
   */
  avatarUrl: 'avatar.svg',

  /** Frases do subtítulo com efeito máquina de escrever (alternam em loop). */
  heroPhrases: [
    'Tem gente que entra num lugar. Você acontece nele.',
    'Metade pétala, metade motor — e inteira verdade.',
    'O seu sorriso tem sinais de constelação, e o mundo inteiro quer ser céu.',
  ],

  timelineAnchor: 'Por onde você passa, eu sinto vida, futuro, foco... você me dá vontade de vencer.',

  /**
   * Número de WhatsApp que recebe os recados: só dígitos, com código do país e DDD.
   * Ex.: '5511987654321'. Ao enviar, abre o WhatsApp com a mensagem já escrita.
   */
  whatsappNumber: '5516988016699',

  /** Data de início do contador "Dias que você me inspira" (AAAA-MM-DD), caso não esteja em data/stats.json. */
  sinceDate: '2026-11-27',

  /** Resposta poética padrão após o envio (as de data/content.json têm prioridade). */
  messageFallbackReply:
    'Seu recado pousou aqui como pétala em água calma — leve, mas fazendo círculos que vão longe. Obrigado por deixar um pedaço seu neste jardim.',

  footer: {
    signature:
      'Escrito para você, devagar, como quem rega uma cerejeira: sem pressa de ver florir, só pela certeza de que vale a pena.',
    sign: '— com admiração sincera, sempre.',
  },

  /** Links do rodapé. Deixe a url vazia para esconder o ícone. */
  socials: [
    { label: 'Instagram', icon: 'instagram', url: 'https://instagram.com/' },
    { label: 'Spotify', icon: 'spotify', url: 'https://open.spotify.com/' },
    { label: 'GitHub', icon: 'github', url: 'https://github.com/' },
  ],
} as const;
