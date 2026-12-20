export type MapNodeKind = 'section' | 'topic' | 'concept';

export interface MapCode {
  lang?: string;
  code: string;
  caption?: string;
}

export interface MapNode {
  id: string;
  label: string;
  title: string;
  summary: string;
  points?: string[];
  code?: string;
  codes?: MapCode[];
  kind: MapNodeKind;
  children?: MapNode[];
}

export interface SectionMap {
  id: string;
  title: string;
  root: MapNode;
}

export const PYTHON_IDIOMATICO_ID = 'prime/3-python-idiomatico';

export const PYTHON_IDIOMATICO_MAPS: Record<string, SectionMap[]> = {
  'il-ciclo-for-e-il-for-each': [
    {
      id: 's1-for',
      title: 'Il ciclo for e range()',
      root: {
        id: 'il-ciclo-for-e-il-for-each--for-root',
        label: 'Ciclo for',
        title: 'Ciclo for',
        kind: 'section',
        summary:
          "Il ciclo `for` ripete un blocco un numero noto di volte; con `range()` si generano i valori della variabile e si può scorrere una lista tramite indice.",
        codes: [
          {
            lang: 'python',
            code: "l = [1, 2, 3, 4]\nfor i in range(len(l)):\n    print(l[i])\n# output: 1 2 3 4",
          },
        ],
        children: [
          {
            id: 'ripetere-un-numero-noto-di-volte-con-range',
            label: 'Sintassi e uso',
            title: 'Sintassi e uso del ciclo for',
            kind: 'topic',
            summary:
              "Il `for` si usa quando sai quante volte ripetere o quando serve l'indice; il `while` resta utile quando il numero di giri dipende dai dati.",
            children: [
              {
                id: 's1-for-sintassi',
                label: 'Sintassi',
                title: 'Sintassi del ciclo for',
                kind: 'concept',
                summary:
                  "`for i in range(len(l)):` scorre la lista tramite indice. Con il `for` inizializzazione, condizione e aggiornamento stanno in una sola riga.",
                codes: [
                  {
                    lang: 'python',
                    code: "for i in range(5):\n    print(i)  # 0 1 2 3 4",
                  },
                  {
                    lang: 'python',
                    code: "l = [10, 20, 30]\nfor i in range(len(l)):\n    print(l[i])  # 10 20 30",
                  },
                ],
              },
              {
                id: 's1-for-quando',
                label: 'Quando si usa',
                title: 'Quando si usa il ciclo for',
                kind: 'concept',
                summary:
                  "Si usa quando il numero di ripetizioni è noto o quando serve la posizione: modificare in place, confrontare elementi vicini o guardare posizioni speculari. Il `while` resta la scelta giusta quando la condizione non è un conteggio.",
              },
            ],
          },
          {
            id: 's1-range',
            label: '`range()`',
            title: 'La funzione range()',
            kind: 'topic',
            summary:
              "`range()` produce i valori da assegnare alla variabile del ciclo: l'inizio è incluso, la fine è esclusa, il passo è opzionale.",
            children: [
              {
                id: 's1-range-1',
                label: '1 parametro',
                title: '`range(fine)`',
                kind: 'concept',
                summary:
                  "`range(fine)` parte da `0` e si ferma prima di `fine`: il limite finale è escluso.",
                codes: [
                  {
                    lang: 'python',
                    code: "for i in range(5):\n    print(i)  # 0 1 2 3 4",
                  },
                ],
              },
              {
                id: 's1-range-2',
                label: '2 parametri',
                title: '`range(inizio, fine)`',
                kind: 'concept',
                summary:
                  "`range(inizio, fine)` parte da `inizio` (incluso) e si ferma prima di `fine` (esclusa).",
                codes: [
                  {
                    lang: 'python',
                    code: "list(range(2, 6))  # [2, 3, 4, 5]",
                  },
                ],
              },
              {
                id: 's1-range-3',
                label: '3 parametri',
                title: '`range(inizio, fine, passo)`',
                kind: 'concept',
                summary:
                  "Il terzo parametro è il passo: se è negativo si conta all'indietro.",
                codes: [
                  {
                    lang: 'python',
                    code: "list(range(0, 10, 2))  # [0, 2, 4, 6, 8]\nlist(range(5, 0, -1))  # [5, 4, 3, 2, 1]",
                  },
                ],
              },
            ],
          },
          {
            id: 's1-for-esempi',
            label: 'Esempi',
            title: 'Esempi con il ciclo for',
            kind: 'topic',
            summary:
              "Quattro modi tipici di usare `range()` per scorrere numeri e liste.",
            children: [
              {
                id: 's1-es-numeri',
                label: 'Numeri fino a n',
                title: 'Scorrere numeri fino a n',
                kind: 'concept',
                summary: "Stampa i numeri da `0` a `n - 1`.",
                codes: [
                  {
                    lang: 'python',
                    code: "n = 5\nfor i in range(n):\n    print(i)  # 0 1 2 3 4",
                  },
                ],
              },
              {
                id: 's1-es-lista',
                label: 'Scorrere lista',
                title: "Scorrere una lista con l'indice",
                kind: 'concept',
                summary:
                  "Scorre la lista tramite indice: qui l'indice serve perché si accede a `l[i]`.",
                codes: [
                  {
                    lang: 'python',
                    code: "l = [1, 2, 3, 4]\nfor i in range(len(l)):\n    print(l[i])",
                  },
                ],
              },
              {
                id: 's1-es-rovescio',
                label: 'Al contrario',
                title: 'Scorrere una lista al contrario',
                kind: 'concept',
                summary:
                  "Passo `-1` e partenza dall'ultimo indice per leggere la lista dall'ultimo elemento al primo.",
                codes: [
                  {
                    lang: 'python',
                    code: "l = [1, 2, 3, 4]\nfor i in range(len(l) - 1, -1, -1):\n    print(l[i])  # 4 3 2 1",
                  },
                ],
              },
              {
                id: 's1-es-meta',
                label: 'Fino a metà',
                title: 'Scorrere una lista fino a metà',
                kind: 'concept',
                summary:
                  "`len(l) // 2` si ferma a metà lista: con lunghezza dispari l'elemento centrale resta escluso.",
                codes: [
                  {
                    lang: 'python',
                    code: "l = [1, 2, 3, 4]\nfor i in range(len(l) // 2):\n    print(l[i])  # 1 2",
                  },
                ],
              },
            ],
          },
          {
            id: 's1-while-for',
            label: 'while vs for',
            title: 'Confronto tra while e for',
            kind: 'topic',
            summary:
              "Le due versioni stampano gli stessi valori. Il `for` è più diretto quando sai quante volte ripetere; il `while` quando la condizione dipende dai dati.",
            codes: [
              {
                lang: 'python',
                code: "i = 0\nwhile i < 5:\n    print(i)\n    i = i + 1\n\nfor i in range(5):\n    print(i)",
              },
            ],
          },
        ],
      },
    },
    {
      id: 's1-foreach',
      title: 'Il ciclo for each',
      root: {
        id: 'il-ciclo-for-e-il-for-each--foreach-root',
        label: 'Ciclo for each',
        title: 'Ciclo for each',
        kind: 'section',
        summary:
          "`for valore in lista:` scorre direttamente gli elementi quando l'indice non serve. È la scelta più chiara per leggere i valori di una sequenza.",
        codes: [
          {
            lang: 'python',
            code: "l = [1, 2, 3, 4]\nfor x in l:\n    print(x)\n# output: 1 2 3 4",
          },
        ],
        children: [
          {
            id: 'scorrere-direttamente-i-valori-con-il-for-each',
            label: 'Sintassi',
            title: 'Sintassi del for each',
            kind: 'topic',
            summary:
              "`for valore in lista:` scorre direttamente gli elementi; non servono `range()`, `len()` o `lista[i]` e il nome della variabile è libero.",
            codes: [
              {
                lang: 'python',
                code: "for x in l:\n    print(x)",
              },
            ],
          },
          {
            id: 's1-foreach-quando',
            label: 'Quando si usa',
            title: 'Quando si usa il for each',
            kind: 'topic',
            summary:
              "Quando dell'elemento serve solo il valore e non la posizione: è la scelta più chiara e riduce gli errori di indice.",
          },
          {
            id: 'quando-il-for-each-non-basta',
            label: 'Quando non basta',
            title: 'Quando il for each non è sufficiente',
            kind: 'topic',
            summary:
              "Serve l'indice quando devi modificare la lista in place, confrontare elementi vicini o guardare posizioni speculari: inversione, parola palindroma, lista crescente.",
          },
          {
            id: 's1-foreach-esempi',
            label: 'Esempi',
            title: 'Esempi con il for each',
            kind: 'topic',
            summary:
              "Lo stesso ciclo funziona su liste, stringhe e altre collezioni.",
            children: [
              {
                id: 's1-foreach-lista',
                label: 'Con lista',
                title: 'For each su una lista',
                kind: 'concept',
                summary: "Scorre direttamente i valori della lista.",
                codes: [
                  {
                    lang: 'python',
                    code: "l = [1, 2, 3, 4]\nfor x in l:\n    print(x)  # 1 2 3 4",
                  },
                ],
              },
              {
                id: 's1-foreach-stringa',
                label: 'Con stringa',
                title: 'For each su una stringa',
                kind: 'concept',
                summary:
                  "Anche una stringa è una sequenza: il ciclo legge un carattere alla volta.",
                codes: [
                  {
                    lang: 'python',
                    code: 'parola = "ciao"\nfor c in parola:\n    print(c)  # c i a o',
                  },
                ],
              },
            ],
          },
        ],
      },
    },
  ],

  'enumerate-indice-e-valore-insieme': [
    {
      id: 's2-map',
      title: 'enumerate: indice e valore',
      root: {
        id: 'enumerate-indice-e-valore-insieme--root',
        label: 'enumerate',
        title: 'enumerate',
        kind: 'section',
        summary:
          "`enumerate` restituisce a ogni giro una coppia indice-valore: è la scelta idiomatica quando servono sia la posizione sia il contenuto.",
        codes: [
          {
            lang: 'python',
            code: 'l = ["a", "b", "c"]\nfor i, v in enumerate(l):\n    print(i, v)\n# output: 0 a\n#         1 b\n#         2 c',
          },
        ],
        children: [
          {
            id: 'sintassi-di-enumerate',
            label: 'Sintassi',
            title: 'Sintassi di enumerate',
            kind: 'topic',
            summary:
              "`enumerate(sequenza)` produce una coppia `(indice, valore)` a ogni giro; `for i, v in enumerate(l):` spacchetta la coppia in due variabili.",
            codes: [
              {
                lang: 'python',
                code: "for i, v in enumerate(l):\n    print(i, v)",
              },
              {
                lang: 'python',
                code: "for posizione, nome in enumerate(nomi, start=1):\n    print(posizione, nome)",
              },
            ],
          },
          {
            id: 'quando-servono-indice-e-valore',
            label: 'Quando si usa',
            title: 'Quando si usa enumerate',
            kind: 'topic',
            summary:
              "Quando servono sia la posizione sia il valore: numerare gli elementi, trovare posizioni, modificare in place o fermarsi alla prima occorrenza. Il for each resta meglio quando l'indice non serve davvero.",
          },
          {
            id: 'esempi-e-riepilogo',
            label: 'Esempi',
            title: 'Esempi con enumerate',
            kind: 'topic',
            summary:
              "Due esempi pratici: numerare una lista di nomi e far partire il conteggio da `1` con `start`.",
            children: [
              {
                id: 's2-numerare-nomi',
                label: 'Enumerare i nomi',
                title: 'Enumerare una lista di nomi',
                kind: 'concept',
                summary:
                  "Con il solo `for nome in nomi` non sappiamo a che punto siamo; `enumerate` dà indice e valore insieme.",
                codes: [
                  {
                    lang: 'python',
                    code: 'nomi = ["Ada", "Luca", "Sara"]\nfor i, nome in enumerate(nomi):\n    print(i, nome)',
                  },
                ],
              },
              {
                id: 's2-start',
                label: 'Esempio con start',
                title: 'Stampa numerata con start=1',
                kind: 'concept',
                summary:
                  "`start` è un parametro opzionale: dice da quale numero far partire il conteggio (il valore predefinito è `0`).",
                codes: [
                  {
                    lang: 'python',
                    code: 'nomi = ["Ada", "Luca", "Sara"]\nfor posizione, nome in enumerate(nomi, start=1):\n    print(posizione, nome)',
                  },
                ],
              },
            ],
          },
        ],
      },
    },
  ],

  'funzioni-integrate-sum-sorted-min-max': [
    {
      id: 's3-map',
      title: 'Funzioni integrate: sum, sorted, min, max',
      root: {
        id: 'funzioni-integrate-sum-sorted-min-max--root',
        label: 'Funzioni integrate',
        title: 'Funzioni integrate',
        kind: 'section',
        summary:
          "`sum`, `min`, `max` e `sorted` sono funzioni pure: restituiscono un nuovo valore senza modificare la sequenza originale. `.sort()` invece modifica la lista sul posto e restituisce `None`.",
        codes: [
          {
            lang: 'python',
            code: "voti = [7, 4, 9, 6]\nprint(sum(voti))   # 26\nprint(max(voti))   # 9\nprint(min(voti))   # 4",
          },
        ],
        children: [
          {
            id: 'aggregare-una-sequenza',
            label: 'Aggregare',
            title: 'Aggregare una sequenza',
            kind: 'topic',
            summary:
              "Le funzioni che riducono una sequenza a un solo valore: somma, minimo e massimo.",
            children: [
              {
                id: 's3-sum',
                label: '`sum()`',
                title: '`sum()`',
                kind: 'concept',
                summary:
                  "`sum(sequenza)` restituisce la somma di tutti gli elementi; su una lista vuota restituisce `0` e accetta un valore iniziale opzionale.",
                codes: [
                  {
                    lang: 'python',
                    code: "voti = [7, 4, 9, 6]\nprint(sum(voti))        # 26\nprint(sum([1, 2, 3], 10))  # 16\nprint(sum(voti) / len(voti))  # 6.5",
                  },
                ],
              },
              {
                id: 's3-min',
                label: '`min()`',
                title: '`min()`',
                kind: 'concept',
                summary:
                  "`min(sequenza)` restituisce l'elemento più piccolo; su una lista vuota dà `ValueError`, quindi va controllata prima.",
                codes: [
                  {
                    lang: 'python',
                    code: "lista = [3, 7, 2, 9, 5]\nprint(min(lista))  # 2\nprint(min(3, 7, 2))  # 2",
                  },
                ],
              },
              {
                id: 's3-max',
                label: '`max()`',
                title: '`max()`',
                kind: 'concept',
                summary:
                  "`max(sequenza)` restituisce l'elemento più grande e accetta anche più argomenti separati; su una lista vuota dà errore.",
                codes: [
                  {
                    lang: 'python',
                    code: "lista = [3, 7, 2, 9, 5]\nprint(max(lista))  # 9\nprint(max(3, 7, 2))  # 7",
                  },
                ],
              },
            ],
          },
          {
            id: 'ordinare-e-selezionare',
            label: 'Ordinare',
            title: 'Ordinare e selezionare',
            kind: 'topic',
            summary:
              "Due modi per ordinare, ma non sono uguali: `sorted()` crea una nuova lista, `.sort()` modifica la lista sul posto.",
            children: [
              {
                id: 's3-sorted',
                label: '`sorted()`',
                title: '`sorted()`',
                kind: 'concept',
                summary:
                  "`sorted(lista)` restituisce una nuova lista ordinata e lascia l'originale com'è. Accetta `reverse=True` e `key=...`.",
                codes: [
                  {
                    lang: 'python',
                    code: "voti = [8, 6, 9, 7]\nordinati = sorted(voti)\nprint(ordinati)  # [6, 7, 8, 9]\nprint(voti)      # [8, 6, 9, 7]",
                  },
                ],
              },
              {
                id: 's3-sort',
                label: '`.sort()`',
                title: '`lista.sort()`',
                kind: 'concept',
                summary:
                  "`lista.sort()` modifica la lista sul posto e restituisce `None`; accetta `reverse=True` e `key=...`.",
                codes: [
                  {
                    lang: 'python',
                    code: "voti = [8, 6, 9, 7]\nvoti.sort()\nprint(voti)  # [6, 7, 8, 9]",
                  },
                ],
              },
              {
                id: 's3-differenza',
                label: 'sorted vs sort',
                title: 'Differenza fra sorted() e .sort()',
                kind: 'concept',
                summary:
                  "Se ti serve l'originale usa `sorted()`; se vuoi trasformare la lista usa `.sort()`. `reverse=True` ordina al contrario, non inverte l'ordine attuale.",
                codes: [
                  {
                    lang: 'python',
                    code: "a = [3, 1, 2]\nb = sorted(a)   # a resta [3, 1, 2]\na.sort()        # a diventa [1, 2, 3]\nprint(b, a)     # [1, 2, 3] [1, 2, 3]",
                  },
                  {
                    lang: 'python',
                    code: "voti = [8, 6, 9, 7]\nprint(sorted(voti, reverse=True))  # [9, 8, 7, 6]",
                  },
                ],
              },
            ],
          },
          {
            id: 'riepilogo-e-regole',
            label: 'key e regole',
            title: 'key, regole e liste vuote',
            kind: 'topic',
            summary:
              "`key=...` ordina o seleziona secondo un criterio; le liste vuote richiedono attenzione con `min`, `max` e media.",
            children: [
              {
                id: 's3-key',
                label: '`key=...`',
                title: 'Criteri personalizzati con key',
                kind: 'concept',
                summary:
                  "`key=len`, `key=abs` o una `lambda` cambiano il criterio di confronto per `sorted`, `min` e `max`.",
                codes: [
                  {
                    lang: 'python',
                    code: 'parole = ["programma", "re", "casa", "sole"]\nprint(sorted(parole, key=len))  # [re, casa, sole, programma]\nprint(max(parole, key=len))     # programma',
                  },
                ],
              },
              {
                id: 's3-liste-vuote',
                label: 'Liste vuote',
                title: 'Regole sulle liste vuote',
                kind: 'concept',
                summary:
                  "`sum([])` restituisce `0`; `max([])` e `min([])` danno `ValueError`; anche `sum(v) / len(v)` dà errore se la lista è vuota.",
              },
            ],
          },
        ],
      },
    },
  ],

  'f-string-costruire-testo-leggibile': [
    {
      id: 's4-map',
      title: 'f-string: testo leggibile',
      root: {
        id: 'f-string-costruire-testo-leggibile--root',
        label: 'f-string',
        title: 'f-string',
        kind: 'section',
        summary:
          "Una f-string è una stringa preceduta da `f` che incorpora variabili ed espressioni tra graffe: si legge come il testo finale e si modifica senza spezzare virgolette e concatenazioni.",
        codes: [
          {
            lang: 'python',
            code: 'nome = "Ada"\neta = 36\nprint(f"Ciao {nome}, hai {eta} anni.")\n# Ciao Ada, hai 36 anni.',
          },
        ],
        children: [
          {
            id: 'dalla-concatenazione-alla-f-string',
            label: 'Sintassi',
            title: 'Sintassi e problema risolto',
            kind: 'topic',
            summary:
              "La `f` davanti alle virgolette attiva le sostituzioni; dentro `{}` va un'espressione Python qualsiasi.",
            children: [
              {
                id: 's4-sintassi',
                label: 'Sintassi',
                title: 'Sintassi della f-string',
                kind: 'concept',
                summary:
                  "La `f` davanti alle virgolette attiva le sostituzioni, dentro `{}` va un'espressione Python qualsiasi, il resto è testo normale.",
                codes: [
                  {
                    lang: 'python',
                    code: 'nome = "Ada"\neta = 36\nprint(f"Ciao {nome}, hai {eta} anni.")',
                  },
                ],
              },
              {
                id: 's4-problema',
                label: 'Problema che risolvono',
                title: 'Il problema che risolvono le f-string',
                kind: 'concept',
                summary:
                  "Con `+` e `str()` bisogna convertire ogni valore, le virgolette spezzano la frase ed è facile dimenticare uno spazio. La f-string tiene testo e valori in un'unica stringa.",
                codes: [
                  {
                    lang: 'python',
                    code: 'nome = "Ada"\neta = 36\nprint("Ciao " + nome + ", hai " + str(eta) + " anni.")',
                  },
                ],
              },
              {
                id: 'valori-ed-espressioni',
                label: 'Valori ed espressioni',
                title: 'Valori ed espressioni nelle graffe',
                kind: 'concept',
                summary:
                  "Dentro `{}` vanno variabili, calcoli e chiamate a funzione; le graffe devono contenere un'espressione valida.",
                codes: [
                  {
                    lang: 'python',
                    code: 'a = 7\nb = 3\nprint(f"{a} + {b} = {a + b}")  # 7 + 3 = 10\nprint(f"Media: {sum([7, 4, 9, 6]) / 4}")',
                  },
                ],
              },
            ],
          },
          {
            id: 'formato-delloutput',
            label: "Casi d'uso",
            title: "Casi d'uso della formattazione",
            kind: 'topic',
            summary:
              "Dopo i due punti, dentro le graffe, si specifica come formattare il valore: decimali, percentuali e allineamenti.",
            children: [
              {
                id: 's4-decimali',
                label: 'Numeri con la virgola',
                title: 'Formattare numeri con la virgola',
                kind: 'concept',
                summary:
                  "`.2f`, `.1f` e `.0f` scelgono il numero di cifre decimali; `02d` riempie con zeri.",
                codes: [
                  {
                    lang: 'python',
                    code: 'media = 6.5\nprint(f"Media: {media:.2f}")  # 6.50\nprint(f"{7:02d}")            # 07',
                  },
                ],
              },
              {
                id: 's4-percentuali',
                label: 'Percentuali',
                title: 'Formattare percentuali',
                kind: 'concept',
                summary:
                  "`%` moltiplica per 100 e aggiunge il simbolo; `.1%` controlla le cifre decimali.",
                codes: [
                  {
                    lang: 'python',
                    code: 'print(f"{0.734:.1%}")  # 73.4%\nprint(f"{0.734:%}")    # 73.400000%',
                  },
                ],
              },
              {
                id: 's4-allineamenti',
                label: 'Allineamenti',
                title: 'Formattare allineamenti e larghezza',
                kind: 'concept',
                summary:
                  "`<` allinea a sinistra, `>` a destra, `^` al centro, con la larghezza minima indicata dal numero.",
                codes: [
                  {
                    lang: 'python',
                    code: "print(f\"{'Nome':<10}{'Voto':>5}\")\nprint(f\"{'Ada':<10}{8:>5}\")",
                  },
                ],
              },
            ],
          },
          {
            id: 'casi-particolari-e-sintesi',
            label: 'Caso particolare',
            title: 'Caso particolare: le graffe',
            kind: 'topic',
            summary:
              "Le graffe letterali si scrivono raddoppiandole; il riepilogo raccoglie tutte le forme principali.",
            children: [
              {
                id: 's4-doppie-graffe',
                label: 'Doppie graffe',
                title: 'Le graffe letterali',
                kind: 'concept',
                summary:
                  "Per scrivere una graffa vera nel testo si raddoppia: `{{` produce `{` e `}}` produce `}`. Una singola graffa apre sempre una sostituzione.",
                codes: [
                  {
                    lang: 'python',
                    code: 'print(f"Si usa {{valore}}")  # Si usa {valore}',
                  },
                ],
              },
              {
                id: 's4-riepilogo',
                label: 'Riepilogo',
                title: 'Riepilogo della f-string',
                kind: 'concept',
                summary:
                  "Le forme da ricordare: `f\"...\"`, `{espressione}`, `{valore:.2f}`, `{testo:<10}`, `{0.734:.1%}` e `{{ }}`.",
              },
            ],
          },
        ],
      },
    },
  ],

  'slicing-e-indici-negativi': [
    {
      id: 's5-negativi',
      title: 'Indici negativi',
      root: {
        id: 'slicing-e-indici-negativi--neg-root',
        label: 'Indici negativi',
        title: 'Indici negativi',
        kind: 'section',
        summary:
          "Gli indici negativi contano dalla fine della sequenza: `v[-1]` è l'ultimo elemento, `v[-2]` il penultimo.",
        codes: [
          {
            lang: 'python',
            code: "v = [10, 20, 30, 40, 50]\nprint(v[-1])  # 50\nprint(v[-2])  # 40",
          },
        ],
        children: [
          {
            id: 'indici-negativi',
            label: 'Uso pratico',
            title: 'Indici negativi: uso pratico',
            kind: 'topic',
            summary:
              "In una lista o stringa ogni elemento ha una posizione; gli indici negativi contano dalla fine e sostituiscono i calcoli con `len()`.",
            children: [
              {
                id: 's5-ultimo-penultimo',
                label: 'Ultimo e penultimo',
                title: 'Ultimo, penultimo e terzultimo elemento',
                kind: 'concept',
                summary:
                  "`v[-1]` è l'ultimo elemento, `v[-2]` il penultimo, `v[-3]` il terzultimo.",
                codes: [
                  {
                    lang: 'python',
                    code: "v = [10, 20, 30, 40, 50]\nprint(v[-1])  # 50\nprint(v[-2])  # 40\nprint(v[-3])  # 30",
                  },
                ],
              },
              {
                id: 's5-len-k',
                label: 'Confronto con len() - k',
                title: 'Confronto con len() - k',
                kind: 'concept',
                summary:
                  "`len(v) - 1` è la traduzione manuale di “ultimo elemento”; l'indice negativo dice la stessa cosa senza calcoli.",
                codes: [
                  {
                    lang: 'python',
                    code: "v = [10, 20, 30, 40, 50]\nprint(v[len(v) - 1])  # 50\nprint(v[-1])         # 50",
                  },
                ],
              },
            ],
          },
          {
            id: 's5-posizioni',
            label: 'Posizioni',
            title: 'Posizioni e indici nella sequenza',
            kind: 'topic',
            summary:
              "Gli indici positivi partono da `0`; quelli negativi partono da `-1` (ultimo elemento) fino a `-len(v)` (primo elemento).",
            children: [
              {
                id: 's5-indici-zero',
                label: 'Indici da 0',
                title: 'Indici positivi da 0',
                kind: 'concept',
                summary:
                  "In una lista gli elementi sono numerati da `0` in avanti.",
                codes: [
                  {
                    lang: 'python',
                    code: "v = [10, 20, 30, 40, 50]\nprint(v[0])  # 10\nprint(v[2])  # 30",
                  },
                ],
              },
              {
                id: 's5-contare-fine',
                label: 'Contare dalla fine',
                title: 'Contare dalla fine',
                kind: 'concept',
                summary:
                  "`-len(v)` è il primo elemento della sequenza; da lì si conta verso lo `0`.",
                codes: [
                  {
                    lang: 'python',
                    code: "v = [10, 20, 30, 40, 50]\nprint(v[-len(v)])  # 10",
                  },
                ],
              },
            ],
          },
        ],
      },
    },
    {
      id: 's5-slicing',
      title: 'Slicing',
      root: {
        id: 'slicing-e-indici-negativi--slice-root',
        label: 'Slicing',
        title: 'Slicing',
        kind: 'section',
        summary:
          "Lo slicing seleziona una sottosequenza con `sequenza[inizio:fine:passo]`, restituendo sempre una nuova sequenza. Inizio incluso, fine esclusa, passo predefinito `1`.",
        codes: [
          {
            lang: 'python',
            code: "v = [10, 20, 30, 40, 50]\nprint(v[1:3])   # [20, 30]\nprint(v[::-1])  # [50, 40, 30, 20, 10]",
          },
        ],
        children: [
          {
            id: 'selezionare-porzioni-di-sequenza',
            label: 'Sintassi',
            title: 'Selezionare porzioni di sequenza',
            kind: 'topic',
            summary:
              "Uno slice seleziona una sottosequenza: inizio incluso, fine esclusa, passo predefinito `1`. Restituisce sempre una nuova sequenza.",
            children: [
              {
                id: 's5-anatomia',
                label: 'Anatomia slice',
                title: 'Anatomia di uno slice',
                kind: 'concept',
                summary:
                  "`sequenza[inizio:fine:passo]`: inizio incluso, fine esclusa, passo indica di quanto avanzare.",
                codes: [
                  {
                    lang: 'python',
                    code: "sequenza[inizio:fine:passo]\nv[1:3]  # da 1 incluso a 3 escluso",
                  },
                ],
              },
              {
                id: 's5-forme',
                label: 'Forme abbreviate',
                title: 'Forme abbreviate dello slicing',
                kind: 'concept',
                summary:
                  "Tutti e tre i parametri sono opzionali: `v[:b]`, `v[a:]`, `v[:]`, `v[a:b:2]` e `v[::-1]` coprono i casi più comuni.",
                codes: [
                  {
                    lang: 'python',
                    code: "v = [10, 20, 30, 40, 50]\nv[1:3]   # [20, 30]\nv[:3]    # [10, 20, 30]\nv[-2:]   # [40, 50]\nv[::2]   # [10, 30, 50]\nv[::-1]  # [50, 40, 30, 20, 10]",
                  },
                ],
              },
            ],
          },
          {
            id: 'applicazioni-pratiche',
            label: 'Applicazioni',
            title: 'Applicazioni pratiche',
            kind: 'topic',
            summary:
              "Slicing e indici negativi risolvono in una riga primi/ultimi elementi, inversioni, palindromi e rotazioni.",
            children: [
              {
                id: 's5-primi-palindroma',
                label: 'Primi, ultimi, palindroma',
                title: 'Primi, ultimi, inversione e palindroma',
                kind: 'concept',
                summary:
                  "`v[:3]` prende i primi tre, `v[-3:]` gli ultimi tre. `v[::-1]` crea una copia invertita, `v.reverse()` modifica sul posto. Una parola è palindroma se `s == s[::-1]`.",
                codes: [
                  {
                    lang: 'python',
                    code: "v = [10, 20, 30, 40, 50, 60]\nprint(v[:3])   # [10, 20, 30]\nprint(v[-3:])  # [40, 50, 60]\n\ns = \"anna\"\nprint(s == s[::-1])  # True",
                  },
                ],
              },
              {
                id: 's5-rotazioni-fuori-range',
                label: 'Rotazioni e limiti',
                title: 'Rotazioni e indici fuori range',
                kind: 'concept',
                summary:
                  "Rotazione a sinistra: `v[1:] + v[:1]`; a destra: `v[-1:] + v[:-1]`. Un indice fuori range dà `IndexError`, mentre lo slice restituisce una sequenza vuota.",
                points: [
                  "`v[10]` → `IndexError`",
                  "`v[10:]` → `[]`",
                  "Lo slice funziona anche se la lista è più corta.",
                ],
                codes: [
                  {
                    lang: 'python',
                    code: "v = [1, 2, 3, 4, 5]\nprint(v[1:] + v[:1])   # [2, 3, 4, 5, 1]\nprint(v[-1:] + v[:-1]) # [5, 1, 2, 3, 4]",
                  },
                ],
              },
            ],
          },
        ],
      },
    },
  ],

  'riepilogo-dallo-stesso-problema-alla-soluzione-più-leggibile': [
    {
      id: 's6-map',
      title: 'Scegliere la soluzione più leggibile',
      root: {
        id: 'riepilogo-dallo-stesso-problema-alla-soluzione-più-leggibile--root',
        label: 'Riepilogo',
        title: 'Riepilogo: dallo stesso problema alla soluzione più leggibile',
        kind: 'section',
        summary:
          "Non esiste una sintassi migliore in assoluto: esiste la sintassi che descrive meglio quel problema. Le soluzioni idiomatiche non sono “trucchi” per evitare la fatica, ma il vocabolario di Python.",
        points: [
          "Scorrere i valori: `for x in lista`.",
          "Indice e valore: `enumerate`.",
          "Modificare, confrontare vicini o usare posizioni speculari: `for i in range(...)`.",
          "Somma, massimo, minimo, ordinamento: `sum`, `max`, `min`, `sorted`.",
          "Parti di sequenza: slicing. Frasi con valori: f-string.",
        ],
        children: [
          {
            id: 'tabella-delle-soluzioni',
            label: 'Tabella delle soluzioni',
            title: 'Tabella delle soluzioni',
            kind: 'topic',
            summary:
              "Confronto affiancato tra soluzione non idiomatica e soluzione idiomatica per i problemi ricorrenti.",
            children: [
              {
                id: 's6-prima-dopo',
                label: 'Prima e dopo',
                title: 'Prima e dopo: confronto affiancato',
                kind: 'concept',
                summary:
                  "Ogni problema ha una forma idiomatica: `x in lista`, `sum/len`, `max/min`, `for x in v`, `enumerate`, `sorted`, f-string, `v[-1]`, `v[::-1]`, `s == s[::-1]`.",
              },
            ],
          },
          {
            id: 'come-scegliere-nella-pratica',
            label: 'Come scegliere',
            title: 'Come scegliere nella pratica',
            kind: 'topic',
            summary:
              "Un albero decisionale aiuta a scegliere la sintassi giusta partendo da ciò che serve davvero.",
            children: [
              {
                id: 's6-albero',
                label: 'Albero decisionale',
                title: 'Albero decisionale',
                kind: 'concept',
                summary:
                  "Solo valore → `for x in lista`; indice e valore → `enumerate`; modifica/vicini/posizioni speculari → `range`; aggregazione → `sum`/`max`/`min`/`sorted`; parte di sequenza → slicing; frase con valori → f-string.",
              },
            ],
          },
          {
            id: 'il-valore-del-codice-idiomatico',
            label: 'Valore del codice',
            title: 'Il valore del codice idiomatico',
            kind: 'topic',
            summary:
              "Il codice idiomatico è il vocabolario di Python: più assomiglia all'enunciato, meno errori contiene e più facile è rileggerlo.",
            children: [
              {
                id: 's6-vocabolario',
                label: 'Il vocabolario',
                title: 'Il vocabolario di Python',
                kind: 'concept',
                summary:
                  "`for x in lista` significa “per ogni elemento”; `enumerate` “mi servono posizione e valore”; `sorted` “voglio una versione ordinata”; `f\"...\"` “questa è la frase finale”.",
              },
            ],
          },
        ],
      },
    },
  ],
};

export function countMapNodes(node: MapNode): number {
  return 1 + (node.children ?? []).reduce((total, child) => total + countMapNodes(child), 0);
}
