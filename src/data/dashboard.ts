export interface SlideMeta {
  label: string;
  value: string;
}

export interface Slide {
  title: string;
  href: string;
  /** External legacy resource to keep alongside an internal reader link. */
  legacyHref?: string;
  description?: string;
  date?: string;
  tags?: string[];
  meta?: SlideMeta[];
  difficulty?: number;
  toc?: string[];
}

export interface SectionDef {
  slug: 'prime' | 'seconde' | 'olimpiadi';
  label: string;
  title: string;
  eyebrow: string;
  description: string;
  summary: string;
  hue: number;
  lessons: Slide[];
  extra: Slide[];
}

export const SITE_NAME = 'Marini didattica';

const now = new Date();
const year = now.getFullYear();
const startYear = now.getMonth() >= 7 ? year : year - 1;
export const A_S = `${startYear}/${startYear + 1}`;
export const SITE_DESCRIPTION = `Dispense e materiale per lezioni in classe e progetti relativi all'a.s. ${A_S}`;

/** Project site that hosts and browses all the material. */
export const MATERIAL_URL = 'https://materiale.didattica.mattia-marini.com/';

/** Python practice judge (separate Cloudflare Pages project). */
export const JUDGE_URL = 'https://judge.didattica.mattia-marini.com/';

/** Judge login page; signed-in students are redirected to the problems list. */
export const JUDGE_LOGIN_URL = `${JUDGE_URL}accedi/`;

/** Public contest landing page on the Judge site. */
export const JUDGE_CONTESTS_URL = `${JUDGE_URL}contests/`;

/** Public endpoint listing the next upcoming contest. */
export const JUDGE_CONTESTS_API = `${JUDGE_URL}api/contests/public`;

/** Public browser root. */
export const PUBLIC_BROWSER_URL = `${MATERIAL_URL}public/`;

/** Public raw files, compiled and served by the material site. */
export const PUBLIC_CONTENT_URL = `${MATERIAL_URL}raw/public/`;

/** Reserved browser base; student URLs use their readable owner slug. */
export const RESERVED_CONTENT_URL = `${MATERIAL_URL}private/`;

/** Student login endpoint on the material worker. The PIN is sent in a POST body. */
export const RESERVED_LOGIN_URL = `${MATERIAL_URL}__login`;

/** Student login page hosted on the material site. */
export const RESERVED_LOGIN_PAGE_URL = `${MATERIAL_URL}accedi/`;

export function publicMaterialUrl(path: string): string {
  return `${PUBLIC_CONTENT_URL}${path.replace(/^\/+/, '')}`;
}

export function publicBrowserUrl(path: string): string {
  return `${PUBLIC_BROWSER_URL}${path.replace(/^\/+/, '')}`;
}

const primeLessons: Slide[] = [
  {
    title: 'Il robot: come ragiona un pc?',
    description: 'Materiale extra per chi vuole andare oltre il programma.',
    href: publicMaterialUrl('prime/robot-intro.pdf'),
    date: 'Settembre 2026',
    difficulty: 1,
    tags: ['intro'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '1' },
    ],
    toc: [
      'Il robot e le sue istruzioni',
      'Algoritmi del robot (percorsi)',
      'Accenno a componenti del pc',
      'Come legge il codice il pc',
      'Accenno a python',
    ],
  },
  {
    title: 'Introduzione a python',
    description: 'Concetti fondamentali per iniziare a scrivere qualche semplice programmino',
    href: 'https://slides.didattica.mattia-marini.com/prime/1-introduzione-python/',
    date: 'Ottobre 2026',
    difficulty: 1,
    tags: ['intro', 'python'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '2' },
    ],
    toc: [
      'Come legge il codice il pc',
      "Le regole d'oro per programmare",
      'I blocchi di costruzione di un programma',
      'Variabili, liste, if/elif/else e cicli while',
    ],
  },
  {
    title: 'Esercizi introduttivi in python',
    description: 'Una collezione di esercizi introduttivi in python',
    href: 'https://slides.didattica.mattia-marini.com/prime/2-esercizi-python/',
    date: 'Ottobre 2026',
    difficulty: 2,
    tags: ['esercizi', 'python'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '2' },
    ],
    toc: [
      'Controlli con if/elif/else',
      'Ripetere operazioni con i cicli while',
      'Scorrere liste con cicli while',
    ],
  },
  {
    title: 'Python idiomatico',
    description:
      'Dal ciclo for alle soluzioni idiomatiche: for each, enumerate, sum, sorted, f-string e slicing.',
    href: 'https://slides.didattica.mattia-marini.com/prime/3-python-idiomatico/',
    date: 'Novembre 2026',
    difficulty: 3,
    tags: ['python', 'buone pratiche', 'liste', 'stringhe'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '3' },
    ],
    toc: [
      'Il ciclo for con range',
      'For each e operatore in',
      'enumerate',
      'sum, sorted, min e max',
      'f-string',
      'Slicing e indici negativi',
      'Riepilogo ed esercizi',
    ],
  },
  {
    title: 'Funzioni in Python',
    description:
      'Perché le funzioni sono utili, come definirle e chiamarle, parametri, valore di ritorno e annotazioni di tipo.',
    href: 'https://slides.didattica.mattia-marini.com/prime/4-funzioni-python/',
    date: 'Novembre 2026',
    difficulty: 3,
    tags: ['python', 'funzioni', 'buone pratiche'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '4' },
    ],
    toc: [
      'Perché usare le funzioni',
      'Il modello input → funzione → output',
      'Sintassi: def, corpo e chiamata',
      'Parametri, default e argomenti per nome',
      'Valore di ritorno e differenza con print',
      'Annotazioni di tipo',
    ],
  },
];

const primeExtra: Slide[] = [
  {
    title: 'Simulazione prova 1',
    description: 'Simulazione di verifica su teoria, scrittura e lettura del codice Python',
    href: publicBrowserUrl('prime/esercitazione-1'),
    date: 'Ottobre 2026',
    tags: ['esercizi', 'verifica', 'python'],
    toc: ['Teoria', 'Scrittura del codice', 'Lettura del codice'],
  },
  {
    title: 'Cheatsheet Python 1',
    description: 'Variabili, liste, if/elif/else, ciclo while, esempi ed errori comuni in formato schematico.',
    href: '/prime/cheatsheet-1/',
    legacyHref: publicMaterialUrl('prime/cheatsheet-1.pdf'),
    date: 'Ottobre 2026',
    tags: ['cheatsheet', 'intro', 'python'],
    toc: ['Variabili e tipi', 'Condizioni if/elif/else', 'Ciclo while', 'Esempi ultra comuni', 'Errori ultra comuni'],
  },
  {
    title: 'Cheatsheet Python 2',
    description:
      'Ciclo for e range, for each, enumerate, funzioni utili, f-string, slicing e funzioni in formato schematico.',
    href: '/prime/cheatsheet-2/',
    legacyHref: publicMaterialUrl('prime/cheatsheet-2.pdf'),
    date: 'Dicembre 2026',
    tags: ['cheatsheet', 'python', 'funzioni'],
    toc: [
      'Ciclo for e range()',
      'for each e enumerate',
      'sum, sorted, min e max',
      'f-string',
      'Indici negativi e slicing',
      'Funzioni',
    ],
  },
  {
    title: 'Uso vscode.dev',
    description: "Tutorial per usare l'editor di codice vscode.dev direttamente dal browser",
    href: 'https://slides.didattica.mattia-marini.com/extra/vscode-web/',
    date: 'Settembre 2026',
    tags: ['guide', 'extra'],
    toc: ['Installazione estensioni', 'Sincronizzazione workspace', 'Primo programma'],
  },
];

const secondeLessons: Slide[] = [
  {
    title: 'Ripasso Python',
    description: 'Ripasso dei concetti fondamentali di Python',
    href: 'https://slides.didattica.mattia-marini.com/seconde/1-introduzione-python/',
    date: 'Settembre 2026',
    difficulty: 2,
    tags: ['ripasso', 'python'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '1' },
    ],
    toc: [
      'Variabili e tipi',
      'Operatori aritmetici, di confronto e logici',
      'Condizioni if / elif / else',
      'Cicli for e while',
      'Stringhe',
      'Liste',
      'Esercizi',
    ],
  },
  {
    title: 'Esercizi Python',
    description: 'Raccolta di esercizi con liste e stringhe in Python.',
    href: 'https://slides.didattica.mattia-marini.com/seconde/2-esercizi-python/',
    date: 'Ottobre 2026',
    difficulty: 3,
    tags: ['esercizi', 'python', 'liste', 'stringhe'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '2' },
    ],
    toc: ['Raggruppamento anagrammi', 'Battaglia navale', 'ASCII art'],
  },
  {
    title: 'Python idiomatico',
    description:
      'Dalla sintassi essenziale alle soluzioni idiomatiche: for each, enumerate, sorted, f-string e slicing.',
    href: 'https://slides.didattica.mattia-marini.com/seconde/3-python-idiomatico/',
    date: 'Novembre 2026',
    difficulty: 3,
    tags: ['python', 'buone pratiche', 'liste', 'stringhe'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '3' },
    ],
    toc: [
      'For each e operatore in',
      'enumerate',
      'sorted, min e max',
      'f-string',
      'Slicing e indici negativi',
      'Riepilogo ed esercizi',
    ],
  },
  {
    title: 'Funzioni in Python',
    description:
      'Definire e usare funzioni: parametri, argomenti, return, scope e annotazioni di tipo.',
    href: 'https://slides.didattica.mattia-marini.com/seconde/4-funzioni-python/',
    date: 'Novembre 2026',
    difficulty: 3,
    tags: ['python', 'funzioni', 'buone pratiche'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '4' },
    ],
    toc: [
      'Input → funzione → output',
      'Definire e chiamare una funzione',
      'Parametri, argomenti e default',
      'return, None e scope',
      'Annotazioni di tipo',
      'Riepilogo ed esercizi',
    ],
  },
  {
    title: 'Esercizi avanzati',
    description:
      'Un programma completo: simulazione di una battaglia Pokémon con generazione casuale, turni e barre della vita in ASCII.',
    href: 'https://slides.didattica.mattia-marini.com/seconde/5-esercizi-avanzati/',
    date: 'Novembre 2026',
    difficulty: 4,
    tags: ['python', 'esercizi', 'liste', 'funzioni', 'random'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '5' },
    ],
    toc: [
      'Pokémon battle',
      'Dati senza classi',
      'Generazione casuale',
      'Formule di danno',
      'Barre HP in ASCII',
      'Codice completo',
    ],
  },
];

const secondeExtra: Slide[] = [
  {
    title: 'Simulazione prova 1',
    description: 'Simulazione di verifica su produzione e lettura di codice con liste in Python',
    href: publicBrowserUrl('seconde/esercitazione-1'),
    date: 'Ottobre 2026',
    tags: ['esercizi', 'verifica', 'python'],
    toc: ['Produzione del codice', 'Lettura del codice'],
  },
  {
    title: 'Cheatsheet Python 1',
    description:
      'Variabili, liste, condizioni, cicli while e for, range ed errori comuni in formato schematico.',
    href: '/seconde/cheatsheet-1/',
    legacyHref: publicMaterialUrl('seconde/cheatsheet.pdf'),
    date: 'Ottobre 2026',
    tags: ['cheatsheet', 'python', 'liste'],
    toc: ['Variabili e tipi', 'Liste', 'if/elif/else', 'Ciclo while', 'Ciclo for e range()', 'Errori comuni'],
  },
  {
    title: 'Cheatsheet Python 2',
    description:
      'for each, enumerate, operatore in, funzioni utili, f-string, slicing e funzioni in formato schematico.',
    href: '/seconde/cheatsheet-2/',
    legacyHref: publicMaterialUrl('seconde/cheatsheet.pdf'),
    date: 'Dicembre 2026',
    tags: ['cheatsheet', 'python', 'funzioni'],
    toc: ['for each e enumerate', 'Funzioni utili', 'f-string', 'Indici negativi e slicing', 'Funzioni'],
  },
  {
    title: 'Uso vscode.dev',
    description: "Tutorial per usare l'editor di codice vscode.dev direttamente dal browser",
    href: 'https://slides.didattica.mattia-marini.com/extra/vscode-web/',
    date: 'Settembre 2026',
    tags: ['guide', 'extra'],
    toc: ['Installazione estensioni', 'Sincronizzazione workspace', 'Primo programma'],
  },
];

const olimpiadiLessons: Slide[] = [
  {
    title: 'Programmazione dinamica',
    description: 'Introduzione alla programmazione dinamica per le gare olimpiche.',
    href: 'https://slides.didattica.mattia-marini.com/olimpiadi/1-programmazione-dinamica/',
    date: 'Ottobre 2026',
    difficulty: 2,
    tags: ['intro', 'olimpiadi'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '1' },
    ],
  },
  {
    title: 'Soluzioni problemi OII',
    description:
      'Raccolta di problemi dai siti di allenamento delle OII, tutti risolti con la programmazione dinamica.',
    href: 'https://slides.didattica.mattia-marini.com/olimpiadi/2-soluzioni-problemi-oii/',
    date: 'Ottobre 2026',
    difficulty: 3,
    tags: ['esercizi', 'olimpiadi', 'programmazione dinamica'],
    meta: [
      { label: 'Autore', value: 'Mattia Marini' },
      { label: 'Unità', value: '2' },
    ],
    toc: [
      'Numeri di Figonacci',
      'Discesa massima',
      'Police 3',
      'Piano degli studi',
      'Police 4',
      'Spiedini di frutta',
      'K-step ancestor',
      'Ma chi è quel mona',
    ],
  },
];

export const SECTION_DEFS: SectionDef[] = [
  {
    slug: 'prime',
    label: 'Prime',
    title: 'Classi prime',
    eyebrow: 'Materiale didattico',
    description:
      'Slide, dispense, mappe e materiali per le classi prime. Clicca una scheda per aprire dispensa, mappa o slide.',
    summary: 'Slide e materiali per le classi prime.',
    hue: 200,
    lessons: primeLessons,
    extra: primeExtra,
  },
  {
    slug: 'seconde',
    label: 'Seconde',
    title: 'Classi seconde',
    eyebrow: 'Materiale didattico',
    description:
      'Slide, dispense, mappe e materiali per le classi seconde. Clicca una scheda per aprire dispensa, mappa o slide.',
    summary: 'Slide e materiali per le classi seconde.',
    hue: 150,
    lessons: secondeLessons,
    extra: secondeExtra,
  },
  {
    slug: 'olimpiadi',
    label: 'Olimpiadi',
    title: 'Olimpiadi',
    eyebrow: 'Materiale didattico',
    description:
      "Slide, dispense, mappe e materiali per l'allenamento alle Olimpiadi Italiane di Informatica. Clicca una scheda per aprire dispensa, mappa o slide.",
    summary: "Slide e materiali per l'allenamento olimpico.",
    hue: 45,
    lessons: olimpiadiLessons,
    extra: [],
  },
];

export const NAV_LINKS = [
  ...SECTION_DEFS.map((section) => ({
    href: `/${section.slug}`,
    label: section.label,
    external: false,
  })),
  { href: MATERIAL_URL, label: 'Materiale', external: true },
  { href: JUDGE_LOGIN_URL, label: 'Judge', external: true },
];

export interface DashboardCard {
  slug?: string;
  code: string;
  label: string;
  title: string;
  summary: string;
  href: string;
  external: boolean;
  hue: number;
  meta: string[];
  cta: string;
}

export const DASHBOARD_CARDS: DashboardCard[] = [
  {
    slug: 'prime',
    code: '01',
    label: 'Prime',
    title: 'Classi prime',
    summary: 'Slide e materiali per le classi prime.',
    href: '/prime',
    external: false,
    hue: 200,
    meta: [`${primeLessons.length} lezioni`, `${primeExtra.length} extra`],
    cta: 'Apri le prime',
  },
  {
    slug: 'seconde',
    code: '02',
    label: 'Seconde',
    title: 'Classi seconde',
    summary: 'Slide e materiali per le classi seconde.',
    href: '/seconde',
    external: false,
    hue: 150,
    meta: [`${secondeLessons.length} lezioni`, `${secondeExtra.length} extra`],
    cta: 'Apri le seconde',
  },
  {
    slug: 'olimpiadi',
    code: '03',
    label: 'Olimpiadi',
    title: 'Olimpiadi',
    summary: "Slide e materiali per l'allenamento olimpico.",
    href: '/olimpiadi',
    external: false,
    hue: 45,
    meta: [`${olimpiadiLessons.length} lezioni`],
    cta: 'Apri le olimpiadi',
  },
  {
    code: '04',
    label: 'Materiale',
    title: 'Materiale',
    summary:
      'Tutti i file pubblici: dispense, esercizi, cheatsheet e simulazioni.',
    href: PUBLIC_BROWSER_URL,
    external: true,
    hue: 305,
    meta: ['archivio pubblico', 'file e PDF'],
    cta: 'Sfoglia il materiale',
  },
  {
    code: '05',
    label: 'Area riservata',
    title: 'Area riservata',
    summary: 'Materiali personali in sola lettura, accessibili con un codice.',
    href: '/area-riservata',
    external: false,
    hue: 20,
    meta: ['accesso con codice', 'sola lettura'],
    cta: 'Inserisci il codice',
  },
];

export const TOTAL_MATERIALS =
  primeLessons.length +
  primeExtra.length +
  secondeLessons.length +
  secondeExtra.length +
  olimpiadiLessons.length;
