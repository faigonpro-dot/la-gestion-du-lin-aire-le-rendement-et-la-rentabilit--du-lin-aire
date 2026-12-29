export type ProductVisualKind =
  | 'lego-head'
  | 'lego-duplo'
  | 'haricots'
  | 'mais'
  | 'macedoine'
  | 'petits-pois'
  | 'carottes'
  | 'biscuits'
  | 'chocolat'
  | 'cereales'
  | 'confiture'
  | 'tshirt'
  | 'sweat'
  | 'casquette'
  | 'chaussure';

export interface ShelfProduct {
  id: string;
  name: string;
  shortName: string;
  ca: number;
  marge: number;
  lineaire: number; // en mld
  color: string;
  accentBg: string;
  textColor: string;
  visual: ProductVisualKind;
}

export interface StoreUnit {
  id: string;
  name: string;
  ca: number;
  marge: number;
  surface: number; // en m²
  color: string;
  roofColor: string;
}

export interface MerchActionOption {
  id: 'augmenter' | 'maintenir' | 'reduire';
  label: string;
}

export const MERCH_ACTIONS: MerchActionOption[] = [
  { id: 'augmenter', label: 'Augmenter le linéaire' },
  { id: 'maintenir', label: 'Maintenir / Dynamiser' },
  { id: 'reduire', label: 'Réduire le linéaire' },
];

/* ===== Données exactes du PDF (Page 36) ===== */
export const LEGO_PRODUCTS: ShelfProduct[] = [
  {
    id: 'tete-lego',
    name: 'Tête Lego (jaune)',
    shortName: 'Tête Lego',
    ca: 1830,
    marge: 350,
    lineaire: 1.5,
    color: '#FACC15',
    accentBg: 'bg-amber-50',
    textColor: 'text-amber-900',
    visual: 'lego-head',
  },
  {
    id: 'lego-duplo',
    name: 'Lego Duplo (vert)',
    shortName: 'Lego Duplo',
    ca: 1265,
    marge: 210,
    lineaire: 1.5,
    color: '#65A30D',
    accentBg: 'bg-lime-50',
    textColor: 'text-lime-900',
    visual: 'lego-duplo',
  },
];

/* ===== Données exactes du PDF (Page 37) ===== */
export const STORES_EXAMPLE: StoreUnit[] = [
  {
    id: 'mag-a',
    name: 'Magasin A',
    ca: 20450,
    marge: 16380,
    surface: 180,
    color: '#0284C7',
    roofColor: '#DC2626',
  },
  {
    id: 'mag-b',
    name: 'Magasin B',
    ca: 41300,
    marge: 11700,
    surface: 220,
    color: '#D97706',
    roofColor: '#B91C1C',
  },
];

/* ===== Données exactes du PDF (Page 38) : Rayon « Conserves » ===== */
export interface ConserveCaseItem extends ShelfProduct {
  recommendedAction: 'augmenter' | 'maintenir' | 'reduire';
  optimizedLineaire: number;
  explanation: string;
}

export const CONSERVES_PRODUCTS: ConserveCaseItem[] = [
  {
    id: 'haricots',
    name: 'Haricots verts',
    shortName: 'Haricots',
    ca: 2500,
    marge: 310,
    lineaire: 2,
    color: '#16A34A',
    accentBg: 'bg-green-50',
    textColor: 'text-green-900',
    visual: 'haricots',
    recommendedAction: 'reduire',
    optimizedLineaire: 1.0,
    explanation:
      'Il occupe 42 % du rayon (2 mld) et génère le plus gros CA brut (2 500 €), mais son rendement (1 250 €/mld) est sous la moyenne et sa rentabilité (155 €/mld) est la plus faible. Il faut réduire sa place pour mieux répartir le linéaire.',
  },
  {
    id: 'mais',
    name: 'Maïs',
    shortName: 'Maïs',
    ca: 1540,
    marge: 540,
    lineaire: 0.5,
    color: '#EAB308',
    accentBg: 'bg-yellow-50',
    textColor: 'text-yellow-900',
    visual: 'mais',
    recommendedAction: 'augmenter',
    optimizedLineaire: 1.25,
    explanation:
      'Meilleur rendement du rayon (3 080 €/mld) et 2e meilleure rentabilité (1 080 €/mld) sur seulement 0,5 mld. Il mérite davantage de facings et une augmentation des quantités commandées.',
  },
  {
    id: 'macedoine',
    name: 'Macédoine',
    shortName: 'Macédoine',
    ca: 950,
    marge: 620,
    lineaire: 1,
    color: '#EA580C',
    accentBg: 'bg-orange-50',
    textColor: 'text-orange-900',
    visual: 'macedoine',
    recommendedAction: 'maintenir',
    optimizedLineaire: 0.75,
    explanation:
      'Plus faible rendement (950 € / mld), mais une rentabilité nettement supérieure à celle des Haricots verts (155 € / mld) et des Petits Pois (320 € / mld), même si elle reste sous la moyenne simple du rayon (775 € / mld). On peut conserver ce produit tout en dynamisant ses ventes (emplacement à hauteur des yeux ou promotion).',
  },
  {
    id: 'petits-pois',
    name: 'Petits Pois',
    shortName: 'Petits pois',
    ca: 1280,
    marge: 240,
    lineaire: 0.75,
    color: '#65A30D',
    accentBg: 'bg-lime-50',
    textColor: 'text-lime-900',
    visual: 'petits-pois',
    recommendedAction: 'reduire',
    optimizedLineaire: 0.5,
    explanation:
      'Rendement correct (1 706,67 €/mld), mais faible rentabilité (320 €/mld) : ce produit génère du volume mais peu de marge. On peut réduire légèrement son linéaire ou renégocier le prix d’achat.',
  },
  {
    id: 'carottes',
    name: 'Carottes',
    shortName: 'Carottes',
    ca: 1360,
    marge: 850,
    lineaire: 0.5,
    color: '#F97316',
    accentBg: 'bg-orange-50',
    textColor: 'text-orange-900',
    visual: 'carottes',
    recommendedAction: 'augmenter',
    optimizedLineaire: 1.25,
    explanation:
      'Champion incontesté de la rentabilité (1 700 €/mld) et 2e meilleur rendement (2 720 €/mld) avec seulement 0,5 mld ! Il faut impérativement agrandir son linéaire et anticiper des commandes plus importantes.',
  },
];

/* ===== Scénario bonus pour le simulateur ===== */
export const EPICERIE_SUCREE_PRODUCTS: ShelfProduct[] = [
  {
    id: 'biscuits',
    name: 'Biscuits sablés',
    shortName: 'Biscuits',
    ca: 1800,
    marge: 540,
    lineaire: 1.5,
    color: '#D97706',
    accentBg: 'bg-amber-50',
    textColor: 'text-amber-900',
    visual: 'biscuits',
  },
  {
    id: 'chocolat',
    name: 'Tablettes chocolat',
    shortName: 'Chocolat',
    ca: 2100,
    marge: 900,
    lineaire: 0.75,
    color: '#78350F',
    accentBg: 'bg-stone-100',
    textColor: 'text-stone-900',
    visual: 'chocolat',
  },
  {
    id: 'cereales',
    name: 'Céréales matin',
    shortName: 'Céréales',
    ca: 1600,
    marge: 280,
    lineaire: 1.75,
    color: '#0284C7',
    accentBg: 'bg-sky-50',
    textColor: 'text-sky-900',
    visual: 'cereales',
  },
  {
    id: 'confiture',
    name: 'Confitures artisanales',
    shortName: 'Confiture',
    ca: 980,
    marge: 490,
    lineaire: 0.5,
    color: '#BE123C',
    accentBg: 'bg-rose-50',
    textColor: 'text-rose-900',
    visual: 'confiture',
  },
];

/* ===== Exercice supplémentaire : Rayon Sport ===== */
export const SPORT_PRODUCTS: ShelfProduct[] = [
  {
    id: 'tshirt',
    name: 'T-shirts running',
    shortName: 'T-shirts',
    ca: 3200,
    marge: 1120,
    lineaire: 2.0,
    color: '#0EA5E9',
    accentBg: 'bg-sky-50',
    textColor: 'text-sky-900',
    visual: 'tshirt',
  },
  {
    id: 'sweat',
    name: 'Sweats capuche',
    shortName: 'Sweats',
    ca: 2700,
    marge: 1215,
    lineaire: 1.5,
    color: '#4F46E5',
    accentBg: 'bg-indigo-50',
    textColor: 'text-indigo-900',
    visual: 'sweat',
  },
  {
    id: 'casquette',
    name: 'Casquettes',
    shortName: 'Casquettes',
    ca: 960,
    marge: 528,
    lineaire: 0.6,
    color: '#D97706',
    accentBg: 'bg-amber-50',
    textColor: 'text-amber-900',
    visual: 'casquette',
  },
  {
    id: 'chaussure',
    name: 'Baskets trail',
    shortName: 'Baskets',
    ca: 4800,
    marge: 1440,
    lineaire: 2.4,
    color: '#059669',
    accentBg: 'bg-emerald-50',
    textColor: 'text-emerald-900',
    visual: 'chaussure',
  },
];

/* ===== Questions d'évaluation sur /20 (10 questions x 2 pts) ===== */
export type CompetencyId = 'C1' | 'C2' | 'C3' | 'C4';

export interface CompetencyMeta {
  id: CompetencyId;
  shortLabel: string;
  label: string;
}

export const COMPETENCIES: Record<CompetencyId, CompetencyMeta> = {
  C1: { id: 'C1', shortLabel: 'C1 · Formules', label: 'Connaître les formules et unités' },
  C2: { id: 'C2', shortLabel: 'C2 · Calculs', label: 'Calculer rendement et rentabilité' },
  C3: { id: 'C3', shortLabel: 'C3 · Analyse', label: 'Interpréter et comparer les résultats' },
  C4: { id: 'C4', shortLabel: 'C4 · Décisions', label: 'Proposer des actions merchandising' },
};

export interface QuizQuestion {
  id: string;
  competency: CompetencyId;
  prompt: string;
  context?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    competency: 'C1',
    prompt: 'Quelle grandeur utilise-t-on au numérateur pour calculer le RENDEMENT d’un rayon ?',
    options: [
      'La marge totale du rayon',
      'Le chiffre d’affaires HT (CA HT) du rayon',
      'Le prix d’achat HT des marchandises',
      'Le nombre de clients entrés en magasin',
    ],
    correctIndex: 1,
    explanation: 'À retenir : RENDEMENT = Chiffre d’affaires (CA HT) / Linéaire développé. La marge sert à calculer la rentabilité.',
  },
  {
    id: 'q2',
    competency: 'C1',
    prompt: 'Quelle est l’unité correcte pour exprimer la RENTABILITÉ d’un rayon ?',
    options: [
      '€ / m²',
      'unités vendues / heure',
      '€ par mètre linéaire développé (€ / mld)',
      '% du budget publicitaire',
    ],
    correctIndex: 2,
    explanation: 'Pour un rayon, on divise par le linéaire développé en mètres : l’unité est donc €/mld (ou €/ML). L’unité €/m² est réservée au magasin entier.',
  },
  {
    id: 'q3',
    competency: 'C2',
    prompt: 'Calculez le rendement de ce rayon.',
    context: 'Rayon Boulangerie · CA HT = 3 600 € · Marge = 1 200 € · Linéaire développé = 2,4 mld',
    options: [
      '500 € / mld',
      '1 500 € / mld',
      '8 640 € / mld',
      '1 000 € / mld',
    ],
    correctIndex: 1,
    explanation: 'Rendement = CA HT / Linéaire développé = 3 600 / 2,4 = 1 500 € / mld.',
  },
  {
    id: 'q4',
    competency: 'C2',
    prompt: 'Calculez la rentabilité de ce même rayon.',
    context: 'Rayon Boulangerie · CA HT = 3 600 € · Marge = 1 200 € · Linéaire développé = 2,4 mld',
    options: [
      '500 € / mld',
      '1 500 € / mld',
      '2 880 € / mld',
      '300 € / mld',
    ],
    correctIndex: 0,
    explanation: 'Rentabilité = Marge totale / Linéaire développé = 1 200 / 2,4 = 500 € / mld.',
  },
  {
    id: 'q5',
    competency: 'C2',
    prompt: 'Quel est le rendement au m² du magasin A ?',
    context: 'Magasin A · CA HT = 20 450 € · Marge = 16 380 € · Surface de vente = 180 m²',
    options: [
      '91,00 € / m²',
      '113,61 € / m²',
      '187,73 € / m²',
      '204,50 € / m²',
    ],
    correctIndex: 1,
    explanation: 'Rendement du point de vente = CA HT / Surface = 20 450 / 180 ≈ 113,61 € / m² (91 €/m² correspond à sa rentabilité).',
  },
  {
    id: 'q6',
    competency: 'C3',
    prompt: 'Entre deux produits ayant exactement le même linéaire (1,5 mld), lequel faut-il privilégier ?',
    context: 'Produit A : 1 220 €/mld et 233,33 €/mld · Produit B : 843 €/mld et 140 €/mld',
    options: [
      'Le produit B car il vend moins',
      'Les deux de manière strictement égale',
      'Le produit A car son rendement et sa rentabilité sont supérieurs',
      'Aucun, il faut retirer les deux du rayon',
    ],
    correctIndex: 2,
    explanation: 'C’est le cas du cours (Tête Lego vs Lego Duplo) : à linéaire égal, le produit A rapporte plus de CA et plus de marge par mètre linéaire.',
  },
  {
    id: 'q7',
    competency: 'C3',
    prompt: 'Peut-on affirmer qu’un magasin qui réalise le plus fort CA HT est forcément le plus rentable au m² ?',
    context: 'Magasin A (180 m²) : 113,61 €/m² CA et 91 €/m² marge · Magasin B (220 m²) : 187,73 €/m² CA et 53,18 €/m² marge',
    options: [
      'Oui, un fort CA garantit toujours une forte marge',
      'Non : un magasin plus petit peut générer moins de CA mais davantage de marge par m²',
      'Oui, car la surface n’influence pas la rentabilité',
      'Non, car seule la surface compte dans le calcul',
    ],
    correctIndex: 1,
    explanation: 'Dans l’exemple du cours, le magasin B a un meilleur rendement (CA/m²), mais le magasin A est nettement plus rentable (91 €/m² contre 53,18 €/m²).',
  },
  {
    id: 'q8',
    competency: 'C4',
    prompt: 'Quelle décision prendre pour les Haricots verts dans le rayon Conserves ?',
    context: 'Haricots verts : 2 mld (42 % du rayon) · Rendement = 1 250 €/mld · Rentabilité = 155 €/mld (pire du rayon)',
    options: [
      'Doubler son linéaire pour atteindre 4 mld',
      'Supprimer tous les autres légumes',
      'Réduire son linéaire et réattribuer l’espace aux produits plus rentables',
      'Ne rien changer car il fait 2 500 € de CA brut',
    ],
    correctIndex: 2,
    explanation: 'Même si son CA brut paraît élevé, il consomme beaucoup trop de place par rapport à la marge rapportée (155 €/mld). Il faut réduire son linéaire.',
  },
  {
    id: 'q9',
    competency: 'C4',
    prompt: 'Un produit sur 0,5 mld atteint 1 700 €/mld de rentabilité (record du rayon). Que faites-vous côté commandes ?',
    options: [
      'Réduire les quantités à commander',
      'Augmenter son linéaire ET prévoir des quantités à commander plus importantes',
      'Arrêter les commandes pendant un mois',
      'Augmenter uniquement le prix d’affichage de 50 %',
    ],
    correctIndex: 1,
    explanation: 'Augmenter le linéaire sans augmenter les quantités commandées provoquerait des ruptures de stock. Les deux décisions vont ensemble.',
  },
  {
    id: 'q10',
    competency: 'C3',
    prompt: 'Si le linéaire développé d’un produit double (de 1 mld à 2 mld) à CA constant, que devient son rendement ?',
    options: [
      'Il double',
      'Il reste identique',
      'Il est divisé par 2',
      'Il augmente de 20 %',
    ],
    correctIndex: 2,
    explanation: 'Comme le linéaire est au dénominateur (CA / Linéaire), doubler la place sans augmenter les ventes divise mécaniquement le rendement par 2.',
  },
];
