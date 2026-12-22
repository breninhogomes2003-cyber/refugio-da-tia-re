export const ORG_INFO = {
  name: 'Refúgio da Tia Rê',
  receiverName: 'Isabelly Vitória',
  pixKey: '9972d9dd-ab2a-44b5-82a5-ddd0834dbac2',
  cnpjFormatted: '62.427.033/0001-70',
  cnpjRaw: '62427033000170',
  city: 'Suzano, SP',
  foundedYear: 2011,
  yearsActive: 15,
  totalRescues: 800,
  currentAnimals: 160,
  email: 'contato@tiarebrasil.com.br',
} as const;

export const HERO_IMAGE = '/src/assets/images/hero_tia_re_1797741735416.jpg';

export interface RescueTransformation {
  id: string;
  name: string;
  story: string;
  beforeImage: string;
  beforeAlt: string;
  afterImage: string;
  afterAlt: string;
  statusLabel: string;
}

export const RESCUE_TRANSFORMATIONS: RescueTransformation[] = [
  {
    id: 'athena',
    name: 'Athena',
    story: 'Athena — chegou debilitada, hoje é adotada e cheia de vida.',
    beforeImage: '/src/assets/images/athena_before_1797741737123.jpg',
    beforeAlt: 'Athena antes do resgate',
    afterImage: '/src/assets/images/athena_after_1797741736500.jpg',
    afterAlt: 'Athena depois do resgate, recuperada',
    statusLabel: 'Adotada',
  },
  {
    id: 'sansao',
    name: 'Sansão',
    story: 'Sansão — pata dilacerada, passou por amputação e sobreviveu.',
    beforeImage: '/src/assets/images/sansao_before_1797741739576.jpg',
    beforeAlt: 'Sansão antes do resgate',
    afterImage: '/src/assets/images/sansao_after_1797741737603.jpg',
    afterAlt: 'Sansão depois do resgate, recuperado',
    statusLabel: 'Recuperado no refúgio',
  },
];

export interface DonationTier {
  amount: number;
  label: string;
  impact: string;
  popular?: boolean;
}

export const DONATION_TIERS: DonationTier[] = [
  {
    amount: 20,
    label: 'R$ 20',
    impact: '1 dia de alimentação completa para um resgatado',
  },
  {
    amount: 30,
    label: 'R$ 30',
    impact: 'Tigelas, coleira ou itens básicos de higiene',
  },
  {
    amount: 50,
    label: 'R$ 50',
    impact: 'Ração e remédios para 2 animais',
    popular: true,
  },
  {
    amount: 100,
    label: 'R$ 100',
    impact: 'Vermífugos de 2 animais',
  },
  {
    amount: 150,
    label: 'R$ 150',
    impact: 'Consulta veterinária e exames iniciais',
  },
  {
    amount: 200,
    label: 'R$ 200',
    impact: 'Vacinas para 4 animais',
  },
  {
    amount: 300,
    label: 'R$ 300',
    impact: 'Castração completa e medicação pós-operatória',
  },
  {
    amount: 400,
    label: 'R$ 400',
    impact: 'Tratamento veterinário de 2 animais',
  },
  {
    amount: 500,
    label: 'R$ 500',
    impact: 'Resgate, transporte e internação de emergência',
  },
  {
    amount: 1000,
    label: 'R$ 1.000',
    impact: 'Cirurgia complexa ou um mês de ração para o abrigo',
  },
];

export interface CostItem {
  category: string;
  amount: number;
  note: string;
}

export const MONTHLY_COSTS: CostItem[] = [
  {
    category: 'Ração',
    amount: 7000,
    note: 'Alimentação diária balanceada para 160 cães e gatos.',
  },
  {
    category: 'Consultas e cirurgias veterinárias',
    amount: 45000,
    note: 'Internações, exames, amputações e atendimentos de emergência.',
  },
  {
    category: 'Medicamentos e vacinas',
    amount: 16860,
    note: 'Vermífugos, antibióticos, pós-operatório e imunização.',
  },
  {
    category: 'Obras das novas baias e canis',
    amount: 5000,
    note: 'Reformas estruturais, cobertura e áreas de sombra.',
  },
  {
    category: 'Luz, água e manutenção',
    amount: 13500,
    note: 'Limpeza diária, energia, água e produtos de higiene.',
  },
];

export const TOTAL_MONTHLY_COST = 87360;

export interface TimelineMilestone {
  year: string;
  title: string;
  description: string;
  caption?: string;
  featured?: boolean;
}

export const PRIMARY_MILESTONES: TimelineMilestone[] = [
  {
    year: '2011',
    title: 'O primeiro resgate',
    description:
      'A Tia Rê acolhe os primeiros animais em casa. O que era um gesto vira uma missão.',
    caption: 'Os primeiros resgatados do Refúgio da Tia Rê',
    featured: true,
  },
  {
    year: '2015',
    title: '100 animais adotados',
    description:
      'Uma marca importante: 100 famílias encontradas para animais que tiramos das ruas.',
  },
];

export const FULL_HISTORY_MILESTONES: TimelineMilestone[] = [
  {
    year: '2018',
    title: 'Estrutura própria em Suzano',
    description:
      'Com o apoio de padrinhos e madrinhas, o refúgio amplia o espaço para baias separadas, gatil protegido e área de quarentena veterinária.',
  },
  {
    year: '2022',
    title: 'Mais de 500 vidas resgatadas',
    description:
      'Parcerias com clínicas veterinárias locais aceleram castrações, vacinas e cirurgias ortopédicas de alta complexidade.',
  },
  {
    year: '2026',
    title: '15 anos, 800 resgates, 160 animais hoje',
    description:
      'Hoje, com CNPJ formalizado (62.427.033/0001-70) e prestação de contas aberta, seguimos cuidando diariamente de 160 animais à espera de uma família.',
  },
];

export interface AdopterStory {
  id: string;
  adopterName: string;
  petName: string;
  city: string;
  year: string;
  quote: string;
  alt: string;
  image?: string;
  initials: string;
  cardTone: 'forest' | 'linen' | 'stone';
}

export const ADOPTER_STORIES: AdopterStory[] = [
  {
    id: 'adotante-1',
    adopterName: 'Camila & Rafael',
    petName: 'Amora',
    city: 'Mogi das Cruzes, SP',
    year: '2025',
    quote:
      'Fomos conhecer o refúgio em um sábado e a Amora deitou no nosso colo na mesma hora. Hoje não imaginamos a casa sem ela.',
    alt: 'Adotante com o animal adotado no Refúgio da Tia Rê',
    image: '/src/assets/images/adotante_familia_1797741738849.jpg',
    initials: 'CR',
    cardTone: 'linen',
  },
  {
    id: 'adotante-2',
    adopterName: 'Mariana Souza',
    petName: 'Bidu',
    city: 'Suzano, SP',
    year: '2024',
    quote:
      'O Bidu chegou assustado, mas a equipe nos acompanhou em toda a adaptação. Em duas semanas já corria pelo quintal.',
    alt: 'Adotante com o animal adotado no Refúgio da Tia Rê',
    initials: 'MS',
    cardTone: 'forest',
  },
  {
    id: 'adotante-3',
    adopterName: 'Fernanda & Lucas',
    petName: 'Mel',
    city: 'Poá, SP',
    year: '2024',
    quote:
      'Ver o carinho da Tia Rê com cada animal nos deu certeza de que estávamos adotando de um lugar sério e transparente.',
    alt: 'Adotante com o animal adotado no Refúgio da Tia Rê',
    initials: 'FL',
    cardTone: 'stone',
  },
  {
    id: 'adotante-4',
    adopterName: 'Roberto Almeida',
    petName: 'Thor',
    city: 'São Paulo, SP',
    year: '2023',
    quote:
      'Adotar um cão adulto foi a melhor decisão da minha vida. O Thor é calmo, companheiro e já chegou castrado e vacinado.',
    alt: 'Adotante com o animal adotado no Refúgio da Tia Rê',
    initials: 'RA',
    cardTone: 'linen',
  },
  {
    id: 'adotante-5',
    adopterName: 'Juliana Ferreira',
    petName: 'Nina',
    city: 'Suzano, SP',
    year: '2023',
    quote:
      'A Nina era uma gatinha tímida que passou por tratamento no refúgio. Hoje dorme toda noite aos pés da minha cama.',
    alt: 'Adotante com o animal adotado no Refúgio da Tia Rê',
    initials: 'JF',
    cardTone: 'stone',
  },
  {
    id: 'adotante-6',
    adopterName: 'Patrícia & Diego',
    petName: 'Pipoca',
    city: 'Itaquaquecetuba, SP',
    year: '2022',
    quote:
      'Acompanhamos o resgate da Pipoca pelo Instagram até o dia da adoção. Mudou a rotina e a alegria da nossa família.',
    alt: 'Adotante com o animal adotado no Refúgio da Tia Rê',
    initials: 'PD',
    cardTone: 'forest',
  },
  {
    id: 'adotante-7',
    adopterName: 'Eduardo Mendes',
    petName: 'Chico',
    city: 'Guarulhos, SP',
    year: '2021',
    quote:
      'O processo de adoção responsável mostra o respeito que eles têm por cada vida que salvam desde 2011.',
    alt: 'Adotante com o animal adotado no Refúgio da Tia Rê',
    initials: 'EM',
    cardTone: 'linen',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'seguranca',
    question: 'A doação é segura?',
    answer:
      'Sim. O Pix é feito diretamente no aplicativo do seu banco utilizando a chave oficial 9972d9dd-ab2a-44b5-82a5-ddd0834dbac2. Antes de confirmar o pagamento, sempre confira o nome do recebedor: Isabelly Vitória.',
  },
  {
    id: 'minimo',
    question: 'Existe valor mínimo?',
    answer:
      'O valor mínimo para gerar o Pix é de R$ 10. Qualquer quantia ajuda diretamente a manter alimentação, medicamentos e atendimento veterinário para os 160 animais acolhidos hoje.',
  },
  {
    id: 'destino',
    question: 'Para onde vai o dinheiro exatamente?',
    answer:
      '100% das doações são direcionadas ao custeio mensal do abrigo (R$ 87.360/mês): R$ 45.000 em consultas e cirurgias veterinárias, R$ 16.860 em medicamentos e vacinas, R$ 13.500 em luz, água e manutenção, R$ 7.000 em ração e R$ 5.000 em obras das novas baias e canis.',
  },
  {
    id: 'comprovante',
    question: 'Recebo comprovante?',
    answer:
      'Assim que você conclui o pagamento no seu banco, recebe o comprovante bancário oficial na hora. Caso precise de declaração de doação ou recibo institucional, basta enviar o comprovante para contato@tiarebrasil.com.br.',
  },
  {
    id: 'adotar-voluntario',
    question: 'Posso adotar ou ser voluntário?',
    answer:
      'Sim! Fazemos adoção responsável com entrevista e acompanhamento, e recebemos voluntários para apoio em feiras, limpeza das baias, transporte de animais e divulgação. Fale com a equipe pelo e-mail contato@tiarebrasil.com.br.',
  },
];

export const SOCIAL_LINKS = [
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@Refugiodatiaregina',
    description: 'Histórias completas e prestação de contas.',
    href: 'https://www.youtube.com/@Refugiodatiaregina',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: '/refugiodatiare',
    description: 'Álbum de adoções e avisos da comunidade.',
    href: 'https://web.facebook.com/refugiodatiare/?_rdc=1&_rdr#',
  },
];

export type InfoModalType =
  | 'video'
  | 'adocao'
  | 'voluntariado'
  | 'documentacao'
  | 'privacidade'
  | 'termos'
  | null;
