/**
 * Dispense modules mirrored from the `dispense` repository content build.
 * The cards on the main site point to the full module page and to the
 * conceptual-map (reduced) view for every module.
 */

export const DISPENSE_URL = 'https://dispense.didattica.mattia-marini.com/';

export interface DispenseModule {
  id: string;
  title: string;
  summary: string;
  track: string;
  order: number;
  hasSections: boolean;
  hasMap: boolean;
  stats: {
    sections: number;
    details: number;
    readTime: number;
  };
}

export const DISPENSE_MODULES: DispenseModule[] = [
  {
    "id": "prime/1-introduzione-python",
    "title": "Introduzione a Python",
    "summary": "Le regole d'oro, i mattoni del linguaggio e la nomenclatura per scrivere i primi programmi in Python.",
    "track": "prime",
    "order": 1,
    "hasSections": true,
    "hasMap": false,
    "stats": {
      "sections": 5,
      "details": 21,
      "readTime": 12
    }
  },
  {
    "id": "prime/2-esercizi-python",
    "title": "Esercizi Python",
    "summary": "Una raccolta di esercizi introduttivi su condizioni, cicli, liste e ricerca, con testo e soluzione.",
    "track": "prime",
    "order": 2,
    "hasSections": true,
    "hasMap": false,
    "stats": {
      "sections": 3,
      "details": 11,
      "readTime": 5
    }
  },
  {
    "id": "prime/3-python-idiomatico",
    "title": "Python idiomatico",
    "summary": "Il ciclo for, enumerate, sorted/min/max, f-string e slicing per scrivere codice Python più chiaro.",
    "track": "prime",
    "order": 3,
    "hasSections": true,
    "hasMap": true,
    "stats": {
      "sections": 6,
      "details": 28,
      "readTime": 19
    }
  },
  {
    "id": "prime/4-funzioni-python",
    "title": "Funzioni in Python",
    "summary": "Definire, chiamare e documentare funzioni, con parametri, valori di ritorno e annotazioni di tipo.",
    "track": "prime",
    "order": 4,
    "hasSections": true,
    "hasMap": false,
    "stats": {
      "sections": 6,
      "details": 32,
      "readTime": 13
    }
  },
  {
    "id": "seconde/1-introduzione-python",
    "title": "Ripasso Python",
    "summary": "Variabili, operatori, if/else, cicli, stringhe e liste: il ripasso dei fondamenti di Python.",
    "track": "seconde",
    "order": 1,
    "hasSections": true,
    "hasMap": false,
    "stats": {
      "sections": 7,
      "details": 42,
      "readTime": 20
    }
  },
  {
    "id": "seconde/2-esercizi-python",
    "title": "Esercizi Python",
    "summary": "Esercizi introduttivi e completi su liste e stringhe: scansione, ricerca e costruzione, con testo e soluzione.",
    "track": "seconde",
    "order": 2,
    "hasSections": true,
    "hasMap": false,
    "stats": {
      "sections": 4,
      "details": 21,
      "readTime": 11
    }
  },
  {
    "id": "seconde/3-python-idiomatico",
    "title": "Python idiomatico",
    "summary": "Il ciclo for, enumerate, sorted/min/max, f-string e slicing per scrivere codice Python più chiaro.",
    "track": "seconde",
    "order": 3,
    "hasSections": true,
    "hasMap": false,
    "stats": {
      "sections": 6,
      "details": 28,
      "readTime": 17
    }
  },
  {
    "id": "seconde/4-funzioni-python",
    "title": "Funzioni in Python",
    "summary": "Definire, chiamare e documentare funzioni, con parametri, valori di ritorno e annotazioni di tipo.",
    "track": "seconde",
    "order": 4,
    "hasSections": true,
    "hasMap": false,
    "stats": {
      "sections": 6,
      "details": 32,
      "readTime": 13
    }
  },
  {
    "id": "seconde/5-esercizi-avanzati",
    "title": "Esercizi avanzati",
    "summary": "Un programma completo: simula una battaglia Pokémon con generazione casuale, turni, danni e barre della vita in ASCII.",
    "track": "seconde",
    "order": 5,
    "hasSections": true,
    "hasMap": false,
    "stats": {
      "sections": 6,
      "details": 17,
      "readTime": 6
    }
  },
  {
    "id": "olimpiadi/1-programmazione-dinamica",
    "title": "Programmazione dinamica",
    "summary": "Scomporre i problemi, riusare i sottoproblemi e scambiare memoria per tempo.",
    "track": "olimpiadi",
    "order": 1,
    "hasSections": true,
    "hasMap": false,
    "stats": {
      "sections": 4,
      "details": 12,
      "readTime": 5
    }
  },
  {
    "id": "olimpiadi/2-soluzioni-problemi-oii",
    "title": "Soluzioni problemi sito OII",
    "summary": "Analisi e soluzioni commentate di alcuni problemi del sito delle Olimpiadi Italiane di Informatica.",
    "track": "olimpiadi",
    "order": 2,
    "hasSections": true,
    "hasMap": false,
    "stats": {
      "sections": 5,
      "details": 17,
      "readTime": 13
    }
  },
  {
    "id": "extra/vscode-web",
    "title": "Uso di vscode.dev",
    "summary": "Installare e configurare vscode.dev per eseguire Python direttamente nel browser.",
    "track": "extra",
    "order": 1,
    "hasSections": true,
    "hasMap": false,
    "stats": {
      "sections": 4,
      "details": 11,
      "readTime": 4
    }
  }
];

const MODULES_BY_ID = new Map(DISPENSE_MODULES.map((module) => [module.id, module]));

const SLIDES_HOST = 'slides.didattica.mattia-marini.com';

// Bump when Cloudflare still has an old HTML response cached for module paths.
// The query string is ignored by the SPA router and bypasses the stale edge cache.
const DISPENSE_LINK_VERSION = '2';

export function dispenseModuleUrl(id: string): string {
  return `${DISPENSE_URL}${id}/?v=${DISPENSE_LINK_VERSION}`;
}

export function dispenseMapUrl(id: string): string {
  return `${DISPENSE_URL}${id}/mappa/?v=${DISPENSE_LINK_VERSION}`;
}

export function findDispenseModule(id: string): DispenseModule | undefined {
  return MODULES_BY_ID.get(id);
}

/** Match a legacy slide deck URL to its dispense module id. */
export function dispenseModuleForHref(href: string): DispenseModule | undefined {
  try {
    const url = new URL(href);
    if (url.hostname !== SLIDES_HOST) return undefined;
    const id = url.pathname.replace(/^\/+|\/+$/g, '');
    return id ? findDispenseModule(id) : undefined;
  } catch {
    return undefined;
  }
}
