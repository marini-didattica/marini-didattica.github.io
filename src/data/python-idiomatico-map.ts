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
export const PYTHON_IDIOMATICO_SECONDE_ID = 'seconde/3-python-idiomatico';

interface NodeSpec {
  label?: string;
  title: string;
  summary: string;
  points?: string[];
  codes?: MapCode[];
}

interface BranchSpec extends NodeSpec {
  children?: NodeSpec[];
}

function code(lang: string, ...lines: string[]): MapCode {
  return { lang, code: lines.join('\n') };
}

function py(...lines: string[]): MapCode {
  return code('python', ...lines);
}

function makeNode(kind: MapNodeKind, id: string, spec: NodeSpec): MapNode {
  return {
    id,
    label: spec.label ?? spec.title,
    title: spec.title,
    kind,
    summary: spec.summary,
    ...(spec.points && spec.points.length > 0 ? { points: spec.points } : {}),
    ...(spec.codes && spec.codes.length > 0 ? { codes: spec.codes } : {}),
  };
}

function sectionMap(
  id: string,
  title: string,
  root: NodeSpec,
  branches: BranchSpec[],
): SectionMap {
  const rootNode = makeNode('section', `${id}--root`, root);
  rootNode.children = branches.map((branch, branchIndex) => {
    const branchId = `${id}--b${branchIndex + 1}`;
    const branchNode = makeNode('topic', branchId, branch);
    const children = (branch.children ?? []).map((child, childIndex) =>
      makeNode('concept', `${branchId}-c${childIndex + 1}`, child),
    );
    if (children.length > 0) branchNode.children = children;
    return branchNode;
  });
  return { id, title, root: rootNode };
}

const FOR_SECTION_MAPS: SectionMap[] = [
  sectionMap(
    'idiomatico-s1',
    'Il ciclo for e il for each',
    {
      title: 'Il ciclo for e il for each',
      summary:
        'Python offre due modi principali per scorrere una sequenza: il `for` con `range()` per ripetere un numero noto di volte e il `for each` per leggere direttamente i valori.',
      points: [
        '`for i in range(n)` ripete un blocco un numero noto di volte; il limite finale è escluso.',
        "`for valore in lista` scorre direttamente gli elementi, quando l'indice non serve.",
        "L'indice resta necessario per modificare in place, confrontare elementi vicini o accedere a posizioni speculari.",
        "Idiomatico non significa sempre più corto: significa usare la sintassi che esprime meglio l'operazione.",
      ],
      codes: [
        py('for i in range(5):', '    print(i)  # 0 1 2 3 4'),
        py('lista = [10, 20, 30]', 'for valore in lista:', '    print(valore)'),
      ],
    },
    [
      {
        title: 'Il ciclo for',
        summary:
          "Il `for` si usa quando sai quante volte ripetere un blocco o quando ti serve l'indice. I valori che la variabile assume sono prodotti da `range()`.",
        points: [
          '`range(5)` parte da `0` e si ferma prima di `5`: il limite finale è escluso.',
          'Con il `for` inizializzazione, condizione e aggiornamento stanno in una sola riga.',
        ],
        codes: [py('for i in range(5):', '    print(i)  # 0 1 2 3 4')],
        children: [
          {
            title: 'Confronto tra while e for',
            summary:
              'Le due versioni stampano `0 1 2 3 4`. Il `for` racchiude inizializzazione, condizione e aggiornamento in una sola riga.',
            codes: [
              py(
                'i = 0',
                'while i < 5:',
                '    print(i)',
                '    i = i + 1',
                '',
                'for i in range(5):',
                '    print(i)',
              ),
            ],
          },
          {
            title: 'Varianti di range()',
            summary:
              "`range` può ricevere inizio, fine (esclusa) e passo: se il passo è negativo si conta all'indietro.",
            points: [
              '`range(5)` → `0 1 2 3 4`',
              '`range(2, 6)` → `2 3 4 5`',
              '`range(0, 10, 2)` → `0 2 4 6 8`',
              '`range(5, 0, -1)` → `5 4 3 2 1`',
            ],
            codes: [
              py(
                'range(fine)                 # 1 parametro: da 0 a fine esclusa',
                'range(inizio, fine)         # 2 parametri: da inizio a fine esclusa',
                'range(inizio, fine, passo)  # 3 parametri: avanza di passo',
              ),
              py(
                'for i in range(1, 4):',
                '    print("giro", i)  # giro 1, giro 2, giro 3',
              ),
            ],
          },
          {
            title: 'Esempio: scorrere al contrario',
            summary:
              "Passo `-1` e partenza dall'ultimo indice: il vettore viene letto dall'ultimo elemento al primo.",
            codes: [
              py(
                'v = [10, 20, 30, 40, 50]',
                '',
                'for i in range(len(v) - 1, -1, -1):',
                '    print(v[i])  # 50, poi 40, 30, 20, 10',
              ),
            ],
          },
          {
            title: 'Esempio: contare i numeri pari',
            summary:
              '`range(len(v))` scorre tutti gli indici; il test `v[i] % 2 == 0` controlla i valori pari.',
            codes: [
              py(
                'v = [4, 7, 2, 9, 10, 3]',
                '',
                'pari = 0',
                'for i in range(len(v)):',
                '    if v[i] % 2 == 0:',
                '        pari = pari + 1',
                '',
                'print(pari)  # 3',
              ),
            ],
          },
        ],
      },
      {
        title: 'Il for each',
        summary:
          'Python permette di scorrere direttamente gli elementi di una sequenza: `for valore in lista` si legge «per ogni valore in lista» e a ogni giro `valore` assume il contenuto di un elemento.',
        points: [
          'Non serve `range()`.',
          'Non serve `len()`.',
          'Non serve `lista[i]`.',
          'Il nome della variabile è libero: possiamo usare `x`, `voto`, `nome`.',
        ],
        codes: [py('lista = [10, 20, 30]', '', 'for valore in lista:', '    print(valore)')],
        children: [
          {
            title: 'Confronto diretto',
            summary:
              'Le due versioni stampano la stessa cosa. Il `for each` dice esattamente quello che vogliamo: per ogni valore della lista, stampalo.',
            codes: [
              py(
                "# Con l'indice",
                'for i in range(len(lista)):',
                '    print(lista[i])',
                '',
                '# Con il for each',
                'for valore in lista:',
                '    print(valore)',
              ),
            ],
          },
          {
            title: 'Esempio: vettore',
            summary:
              'Con il `for each` tutti gli elementi del vettore vengono stampati direttamente, senza indice.',
            codes: [
              py('v = [3, 7, 2, 9]', '', 'for valore in v:', '    print(valore)'),
            ],
          },
          {
            title: 'Esempio: stringa',
            summary:
              'Il `for each` funziona su qualsiasi sequenza: su una stringa legge un carattere alla volta.',
            codes: [
              py('parola = "ciao"', '', 'for carattere in parola:', '    print(carattere)'),
            ],
          },
        ],
      },
      {
        title: 'Quando il for each non basta',
        summary:
          'Il `for each` è comodo quando ci serve solo il valore di ogni elemento; in alcuni problemi l\'indice è parte della soluzione.',
        points: [
          'dobbiamo modificare la lista nella posizione corrente;',
          'dobbiamo confrontare elementi vicini;',
          'dobbiamo guardare l\'elemento speculare rispetto alla fine.',
        ],
        children: [
          {
            title: 'Controesempio: inversione in place',
            summary:
              "Per invertire la lista senza crearne una nuova serve scambiare `v[i]` con `v[j]`: `for valore in v` dà una copia, non la casella da modificare.",
            codes: [
              py(
                'v = [1, 2, 3, 4, 5]',
                '',
                'for i in range(len(v) // 2):',
                '    j = len(v) - 1 - i',
                '    temp = v[i]',
                '    v[i] = v[j]',
                '    v[j] = temp',
                '',
                'print(v)  # [5, 4, 3, 2, 1]',
              ),
            ],
          },
          {
            title: 'Controesempio: parola palindroma',
            summary:
              'Per confrontare il primo carattere con l\'ultimo e poi il secondo con il penultimo serve conoscere sia l\'indice sia il suo specchio.',
            codes: [
              py(
                's = "anna"',
                '',
                'palindroma = True',
                'for i in range(len(s) // 2):',
                '    if s[i] != s[len(s) - 1 - i]:',
                '        palindroma = False',
                '',
                'print(palindroma)  # True',
              ),
            ],
          },
          {
            title: 'Controesempio: lista crescente',
            summary:
              'Ogni elemento va confrontato con il precedente: il ciclo parte da `1`, così `lista[i - 1]` esiste sempre.',
            codes: [
              py(
                'lista = [1, 3, 5, 7]',
                '',
                'crescente = True',
                'for i in range(1, len(lista)):',
                '    if lista[i] < lista[i - 1]:',
                '        crescente = False',
                '',
                'print(crescente)  # True',
              ),
            ],
          },
        ],
      },
      {
        title: 'Riepilogo',
        summary:
          'Il `for each` scorre direttamente i valori quando l\'indice non serve; il `for i in range(...)` resta la scelta giusta per modificare in place, confrontare vicini e usare posizioni speculari.',
        points: [
          '`for valore in sequenza:` scorre direttamente i valori.',
          'È la scelta migliore quando l\'indice non serve.',
          'Evita `range(len(...))` e `lista[i]`, quindi riduce gli errori.',
          'Il `for i in range(...)` resta giusto per modificare, confrontare vicini e accedere a posizioni speculari.',
        ],
      },
    ],
  ),
];

const PRIME_MAPS: Record<string, SectionMap[]> = {
  'il-ciclo-for-e-il-for-each': FOR_SECTION_MAPS,

  'enumerate-indice-e-valore-insieme': [
    sectionMap(
      'prime-s2',
      'enumerate: indice e valore insieme',
      {
        title: 'enumerate: indice e valore insieme',
        summary:
          'A volte servono sia la posizione sia il contenuto: `enumerate` restituisce a ogni giro una coppia indice-valore, evitando sia `range(len(...))` sia l\'accesso tramite `lista[i]`.',
        points: [
          '`for i, valore in enumerate(sequenza):` spacchetta la coppia in indice e valore.',
          '`start=x` fa partire il conteggio da `x`, anziché da zero.',
          'Utile per numerare, trovare posizioni, modificare in place o fermarsi alla prima occorrenza.',
          'Il `for each` resta più adatto quando l\'indice non serve davvero.',
        ],
        codes: [
          py(
            'nomi = ["Ada", "Luca", "Sara"]',
            'for i, nome in enumerate(nomi):',
            '    print(i, nome)',
          ),
        ],
      },
      [
        {
          title: 'Quando servono indice e valore',
          summary:
            'A volte non basta il valore: ci serve anche dove si trova. Con il solo `for nome in nomi` non sappiamo a che punto siamo.',
          codes: [py('nomi = ["Ada", "Luca", "Sara"]')],
        },
        {
          title: 'Sintassi di enumerate',
          summary:
            '`enumerate(nomi)` produce a ogni giro una coppia `(indice, valore)`; `for i, nome in ...` spacchetta la coppia in due variabili.',
          points: [
            '`i` riceve l\'indice;',
            '`nome` riceve il valore: i nomi delle variabili sono liberi.',
          ],
          codes: [
            py(
              'nomi = ["Ada", "Luca", "Sara"]',
              '',
              'for i, nome in enumerate(nomi):',
              '    print(i, nome)',
            ),
          ],
          children: [
            {
              title: 'Confronto con le alternative',
              summary:
                '`enumerate` è la sintassi idiomatica quando il problema richiede sia la posizione sia il contenuto.',
              codes: [
                py(
                  'for i in range(len(nomi)):',
                  '    print(i, nomi[i])',
                  '',
                  'for nome in nomi:',
                  '    print(nome)',
                  '',
                  'for i, nome in enumerate(nomi):',
                  '    print(i, nome)',
                ),
              ],
            },
          ],
        },
        {
          title: 'Esempi',
          summary:
            'Due esempi pratici: una lista numerata con `start=1` e `enumerate` applicato a una stringa.',
          children: [
            {
              title: 'Lista numerata con start=1',
              summary:
                '`enumerate` accetta il parametro opzionale `start`: dice da quale numero far partire il conteggio. Il valore predefinito è `0`.',
              codes: [
                py(
                  'nomi = ["Ada", "Luca", "Sara"]',
                  'for posizione, nome in enumerate(nomi, start=1):',
                  '    print(posizione, nome)  # 1 Ada, 2 Luca, 3 Sara',
                ),
              ],
            },
            {
              title: 'Stringa',
              summary:
                'Anche una stringa è una sequenza: `enumerate` restituisce indice e carattere allo stesso modo.',
              codes: [
                py('for i, c in enumerate("ciao"):', '    print(i, c)'),
              ],
            },
          ],
        },
        {
          title: 'Riepilogo',
          summary:
            '`start=x` fa partire il conteggio da `x`, anziché da zero. `enumerate` è la scelta giusta quando servono indice e valore insieme.',
          points: [
            '`for i, valore in enumerate(sequenza):` dà indice e valore a ogni giro.',
            '`start=x` fa partire il conteggio da `x`, anziché da zero.',
            'Serve per numerare, trovare posizioni, modificare in place e fermarsi alla prima occorrenza.',
            'Il `for each` resta meglio quando l\'indice non serve davvero.',
          ],
        },
      ],
    ),
  ],

  'funzioni-integrate-sum-sorted-min-max': [
    sectionMap(
      'prime-s3',
      'Funzioni integrate: sum, sorted, min, max',
      {
        title: 'Funzioni integrate: sum, sorted, min, max',
        summary:
          'Python mette a disposizione funzioni già pronte per i problemi più comuni sulle sequenze; sono il modo normale di scrivere questi programmi, non scorciatoie da evitare.',
        points: [
          '`sum`, `min`, `max` e `sorted` restituiscono un valore o una nuova lista senza modificare l\'originale.',
          '`sorted()` restituisce una nuova lista; `lista.sort()` modifica la lista sul posto e restituisce `None`.',
          '`reverse=True` ordina al contrario; `key=...` ordina o seleziona secondo un criterio.',
          '`x in sequenza` e `x not in sequenza` verificano se un elemento è presente.',
          'Su una lista vuota `sum()` restituisce `0`, mentre `max()` e `min()` danno errore.',
        ],
        codes: [
          py(
            'voti = [7, 4, 9, 6]',
            'print(sum(voti))  # 26',
            'print(max(voti))  # 9',
            'print(min(voti))  # 4',
          ),
        ],
      },
      [
        {
          title: 'sum()',
          summary:
            '`sum(sequenza)` restituisce la somma di tutti gli elementi; la media è la somma divisa per il numero di elementi.',
          points: [
            '`sum(sequenza, start=0)` accetta un secondo argomento opzionale `start` (`int`, predefinito `0`).',
            'Su una lista vuota restituisce `0`.',
          ],
          codes: [
            py(
              'voti = [7, 4, 9, 6]',
              'print(sum(voti))              # 26',
              'print(sum(voti) / len(voti))  # 6.5',
            ),
            py('print(sum([1, 2, 3], 10))      # 16'),
          ],
        },
        {
          title: 'min() e max()',
          summary:
            '`min(sequenza)` restituisce l\'elemento più piccolo, `max(sequenza)` il più grande. Accettano anche più argomenti separati e il parametro opzionale `key`.',
          points: [
            '`max(3, 7, 2)` vale `7`.',
            '`key` è una funzione (`None` di default) che decide su cosa confrontare gli elementi.',
            'Su una lista vuota danno `ValueError`.',
          ],
          codes: [
            py(
              'lista = [3, 7, 2, 9, 5]',
              'print(min(lista))  # 2',
              'print(max(lista))  # 9',
            ),
            py(
              'parole = ["programma", "re", "casa", "sole"]',
              'print(min(parole, key=len))  # "re"',
              'print(max(parole, key=len))  # "programma"',
            ),
          ],
        },
        {
          title: 'l.reverse()',
          summary:
            '`lista.reverse()` inverte la lista sul posto e restituisce `None`: non crea una nuova lista, modifica quella originale.',
          codes: [
            py('v = [1, 2, 3, 4, 5]', 'v.reverse()', 'print(v)  # [5, 4, 3, 2, 1]'),
            py(
              'v = [1, 2, 3]',
              'print(v.reverse())  # None',
              'print(v)            # [3, 2, 1]',
            ),
          ],
        },
        {
          title: 'sort() e sorted()',
          summary:
            '`sorted(sequenza)` restituisce una nuova lista ordinata; `lista.sort()` modifica la lista sul posto e restituisce `None`.',
          points: [
            '`reverse` — parametro opzionale di tipo `bool`, predefinito `False`: se `True` ordina dal più grande al più piccolo.',
            '`key` — parametro opzionale di tipo funzione, predefinito `None`: valore usato per il confronto (es. `len`, `abs`).',
            '`reverse=True` non è la stessa cosa di `.reverse()`: `.reverse()` inverte l\'ordine attuale.',
          ],
          codes: [
            py(
              'voti = [8, 6, 9, 7]',
              'ordinati = sorted(voti)',
              'print(ordinati)  # [6, 7, 8, 9]',
              'voti.sort()',
              'print(voti)      # [6, 7, 8, 9]',
            ),
            py(
              'voti = [8, 6, 9, 7]',
              'print(sorted(voti, reverse=True))  # [9, 8, 7, 6]',
              'parole = ["programma", "re", "casa", "sole"]',
              'print(sorted(parole, key=len))     # ["re", "casa", "sole", "programma"]',
            ),
          ],
        },
        {
          title: 'Operatore in',
          summary:
            '`x in sequenza` restituisce `True` se `x` compare almeno una volta nella sequenza, `False` altrimenti. Funziona su liste, stringhe e altre collezioni; `not in` è la forma negata.',
          codes: [
            py(
              'lista = [4, 8, 15, 16, 23, 42]',
              'print(15 in lista)  # True',
              'print(7 in lista)   # False',
            ),
            py('print("a" in "casa")      # True', 'print("z" not in "casa")  # True'),
          ],
        },
      ],
    ),
  ],

  'f-string-costruire-testo-leggibile': [
    sectionMap(
      'prime-s4',
      'f-string: costruire testo leggibile',
      {
        title: 'f-string: costruire testo leggibile',
        summary:
          "Una **f-string** è una stringa preceduta da `f` che incorpora variabili ed espressioni tra graffe, tenendo la frase intera in un'unica stringa.",
        points: [
          "La `f` davanti alle virgolette attiva le sostituzioni; dentro `{}` va un'espressione Python qualsiasi.",
          'Dopo `:` si specifica la formattazione: decimali, larghezza, allineamento, percentuali.',
          '`{{` e `}}` producono graffe letterali.',
        ],
        codes: [
          py(
            'nome = "Ada"',
            'eta = 36',
            'print(f"Ciao {nome}, hai {eta} anni.")  # Ciao Ada, hai 36 anni.',
          ),
        ],
      },
      [
        {
          title: 'Dalla concatenazione alla f-string',
          summary:
            'La versione non idiomatica converte ogni valore con `str()` e concatena con `+`; la f-string tiene testo e valori in un\'unica stringa e si legge come il testo finale.',
          codes: [
            py(
              'nome = "Ada"',
              'eta = 36',
              'print("Ciao " + nome + ", hai " + str(eta) + " anni.")',
              'print(f"Ciao {nome}, hai {eta} anni.")',
            ),
          ],
          children: [
            {
              title: 'Il problema della concatenazione',
              summary:
                'La variabile `eta` è un numero, quindi non possiamo concatenarla direttamente a una stringa: serve `str()` e le virgolette spezzano la frase.',
              codes: [py('print("Ciao " + nome + ", hai " + eta + " anni.")')],
            },
            {
              title: 'Soluzione idiomatica: f-string',
              summary:
                'Con la `f` davanti alle virgolette dentro `{...}` vanno variabili ed espressioni; il resto della stringa è testo normale.',
              codes: [py('print(f"Ciao {nome}, hai {eta} anni.")')],
            },
          ],
        },
        {
          title: 'Valori ed espressioni',
          summary:
            'Dentro `{}` possiamo mettere una qualsiasi espressione, non solo una variabile: calcoli e chiamate a funzione funzionano allo stesso modo.',
          codes: [
            py(
              'a = 7',
              'b = 3',
              'print(f"{a} + {b} = {a + b}")  # 7 + 3 = 10',
            ),
          ],
          children: [
            {
              title: 'Espressioni e chiamate a funzione',
              summary:
                'Dentro le graffe vanno anche calcoli, prodotti e chiamate come `sum(voti) / len(voti)`; le graffe devono contenere un\'espressione valida.',
              codes: [
                py(
                  'a = 7',
                  'b = 3',
                  'print(f"Il doppio di {a} è {a * 2}")  # Il doppio di 7 è 14',
                ),
                py(
                  'voti = [7, 4, 9, 6]',
                  'print(f"Media: {sum(voti) / len(voti)}")',
                ),
              ],
            },
          ],
        },
        {
          title: "Formato dell'output",
          summary:
            'Dopo i due punti, dentro le graffe, si specifica come formattare il valore: decimali, percentuali, orari e allineamenti.',
          children: [
            {
              title: 'Decimali',
              summary:
                '`.2f` mostra 2 cifre decimali, `.1f` una cifra, `.0f` nessuna cifra decimale.',
              codes: [
                py(
                  'media = 6.5',
                  'print(f"Media: {media:.2f}")  # Media: 6.50',
                  'print(f"Media: {media:.1f}")  # Media: 6.5',
                  'print(f"Media: {media:.0f}")  # Media: 6',
                ),
              ],
            },
            {
              title: 'Percentuali',
              summary:
                '`%` moltiplica per 100 e aggiunge il simbolo; `.1%` controlla le cifre decimali della percentuale.',
              codes: [
                py(
                  'print(f"{0.734:.1%}")  # 73.4%',
                  'print(f"{0.734:%}")    # 73.400000%',
                ),
              ],
            },
            {
              title: 'Orari',
              summary:
                '`02d` stampa un intero con almeno 2 cifre, riempite con `0`: utile per ore e minuti.',
              codes: [
                py(
                  'ore = 9',
                  'minuti = 5',
                  'print(f"{ore:02d}:{minuti:02d}")  # 09:05',
                ),
              ],
            },
            {
              title: 'Allineamenti',
              summary:
                '`<` allinea a sinistra, `>` a destra, `^` al centro; il numero indica la larghezza minima.',
              codes: [
                py(
                  'nome = "Ada"',
                  'voto = 8',
                  'print(f"{nome:<10}{voto:>5}")',
                  'print(f"{\'Nome\':<10}{\'Voto\':>5}")',
                ),
              ],
            },
          ],
        },
        {
          title: 'Graffe letterali',
          summary:
            'Se nel testo servono davvero le graffe, si raddoppiano: `{{` produce `{` e `}}` produce `}`.',
          codes: [
            py(
              'print(f"Per fare una f-string si usa {{valore}}")',
              '# Per fare una f-string si usa {valore}',
              'print(f"{{}} contiene un\'espressione")',
              '# {} contiene un\'espressione',
            ),
          ],
        },
        {
          title: 'Riepilogo',
          summary:
            'Rispetto a `+` e `str()`, la f-string tiene la frase intera in una sola stringa: si legge come il testo finale e si modifica senza toccare la punteggiatura.',
          points: [
            '`f"..."` attiva le sostituzioni.',
            '`{espressione}` inserisce il valore dell\'espressione.',
            '`{valore:.2f}` formatta un numero con due decimali.',
            '`{testo:<10}` e `{numero:>5}` allineano su una larghezza fissa.',
            '`{{` e `}}` producono graffe letterali.',
          ],
        },
      ],
    ),
  ],

  'slicing-e-indici-negativi': [
    sectionMap(
      'prime-s5-core',
      'Slicing e indici negativi',
      {
        title: 'Slicing e indici negativi',
        summary:
          'Gli indici negativi contano dalla fine della sequenza e lo slicing seleziona una sottosequenza con `sequenza[inizio:fine:passo]`, restituendo sempre una nuova sequenza.',
        points: [
          '`v[-1]` è l\'ultimo elemento, `v[-2]` il penultimo.',
          'Nello slice `inizio` è incluso e `fine` è escluso; il passo predefinito è `1`.',
          '`v[:b]`, `v[a:]`, `v[:]`, `v[::2]` e `v[::-1]` sono le forme abbreviate principali.',
          '`v[::-1]` crea una copia invertita; `v.reverse()` modifica la lista sul posto.',
          'Un indice fuori range dà errore, mentre uno slice restituisce una sequenza vuota.',
        ],
        codes: [
          py(
            'v = [10, 20, 30, 40, 50]',
            'print(v[-1])   # 50',
            'print(v[1:3])  # [20, 30]',
            'print(v[::-1]) # [50, 40, 30, 20, 10]',
          ),
        ],
      },
      [
        {
          title: 'Indici negativi',
          summary:
            'In una lista o in una stringa ogni elemento ha una posizione, detta indice; gli indici negativi contano dalla fine della sequenza.',
          points: [
            '`v[-1]` è l\'ultimo elemento, `v[-2]` il penultimo.',
            '`-len(v)` è il primo elemento della sequenza.',
            '`len(v) - 1` è la traduzione manuale di ultimo elemento.',
          ],
          codes: [
            py(
              'v = [10, 20, 30, 40, 50]',
              'print(v[0])   # 10',
              'print(v[-1])  # 50',
              'print(v[-2])  # 40',
            ),
          ],
          children: [
            {
              title: 'Posizioni nella sequenza',
              summary:
                'Gli indici positivi partono da `0`; Python permette anche indici negativi che contano dalla fine.',
              codes: [
                py(
                  'v = [10, 20, 30, 40, 50]',
                  '# indice:  0   1   2   3   4',
                  'print(v[0])   # 10',
                  'print(v[2])   # 30',
                ),
              ],
            },
            {
              title: 'Confronto con len() - k',
              summary:
                'Invece di calcolare `v[len(v) - k]`, l\'indice negativo dice la stessa cosa senza calcoli.',
              codes: [
                py(
                  'v = [10, 20, 30, 40, 50]',
                  'print(v[len(v) - 1])  # 50',
                  'print(v[-1])          # 50',
                  'print(v[-2])          # 40',
                ),
              ],
            },
          ],
        },
        {
          title: 'Slicing',
          summary:
            'Lo slicing seleziona una sottosequenza di una lista o di una stringa: `inizio` è incluso, `fine` è escluso e `passo` indica di quanto avanzare (default `1`).',
          points: [
            '`v[a:b]` prende da `a` incluso a `b` escluso.',
            '`v[:b]`, `v[a:]`, `v[:]` sono le forme abbreviate.',
            '`v[a:b:2]` prende un elemento ogni due; `v[::-1]` inverte la sequenza.',
            'Lo slice restituisce sempre una nuova sequenza.',
          ],
          codes: [
            py(
              'sequenza[inizio:fine:passo]',
              'v = [10, 20, 30, 40, 50]',
              'print(v[1:3])  # [20, 30]',
              'print(v[:3])   # [10, 20, 30]',
            ),
          ],
          children: [
            {
              title: 'Esempi con indici e passi',
              summary:
                'Gli slice con indici negativi e passo permettono di prendere gli ultimi elementi, saltare di due in due o invertire la sequenza.',
              codes: [
                py(
                  'v = [10, 20, 30, 40, 50]',
                  'print(v[-2:])   # [40, 50]',
                  'print(v[:-2])   # [10, 20, 30]',
                  'print(v[::2])   # [10, 30, 50]',
                  'print(v[1::2])  # [20, 40]',
                  'print(v[::-1])  # [50, 40, 30, 20, 10]',
                ),
              ],
            },
          ],
        },
        {
          title: 'Riepilogo',
          summary:
            'Lo slicing è la sintassi idiomatica per prendere una parte di sequenza; se stai copiando elementi con un ciclo e un indice, chiediti se uno slice non faccia la stessa cosa in una riga.',
          points: [
            '`v[-1]` è l\'ultimo elemento, `v[-2]` il penultimo.',
            '`v[a:b]` prende da `a` incluso a `b` escluso.',
            '`v[:b]`, `v[a:]`, `v[:]` sono le forme abbreviate.',
            '`v[::2]` prende un elemento ogni due; `v[::-1]` inverte.',
            'Palindroma: `s == s[::-1]`; rotazione: `v[1:] + v[:1]` e `v[-1:] + v[:-1]`.',
          ],
        },
      ],
    ),
    sectionMap(
      'prime-s5-esempi-1',
      'Slicing e indici negativi · esempi (1/2)',
      {
        title: 'Slicing e indici negativi · esempi (1/2)',
        summary:
          'Applicazioni pratiche di slicing e indici negativi: primi e ultimi elementi, inversione e palindromi.',
        points: [
          '`v[:3]` prende i primi tre elementi; `v[-3:]` gli ultimi tre.',
          '`v[::-1]` crea una copia invertita; `v.reverse()` modifica sul posto.',
          'Una parola è palindroma se `s == s[::-1]`.',
        ],
      },
      [
        {
          title: 'Primi e ultimi',
          summary:
            'Lo slice descrive quale parte della lista vogliamo: `v[:3]` prende i primi tre, `v[-3:]` gli ultimi tre, senza cicli di copia.',
          codes: [
            py(
              'v = [10, 20, 30, 40, 50, 60]',
              'primi = v[:3]',
              'ultimi = v[-3:]',
              'print(primi)   # [10, 20, 30]',
              'print(ultimi)  # [40, 50, 60]',
            ),
          ],
        },
        {
          title: 'Invertire una lista',
          summary:
            '`v[::-1]` crea una copia invertita e lascia l\'originale intatto; `v.reverse()` modifica la lista originale e restituisce `None`.',
          codes: [
            py(
              'v = [1, 2, 3, 4, 5]',
              'invertita = v[::-1]',
              'print(invertita)  # [5, 4, 3, 2, 1]',
              'v.reverse()',
              'print(v)          # [5, 4, 3, 2, 1]',
            ),
          ],
        },
        {
          title: 'Palindroma manuale con indici negativi',
          summary:
            'Con gli indici negativi il confronto speculare si scrive direttamente: `s[i]` contro `s[-1 - i]`.',
          codes: [
            py(
              's = "anna"',
              'palindroma = True',
              'for i in range(len(s) // 2):',
              '    if s[i] != s[-1 - i]:',
              '        palindroma = False',
              'print(palindroma)  # True',
            ),
          ],
        },
        {
          title: 'Palindroma con slicing',
          summary:
            '`s[::-1]` è la parola al contrario: il confronto `s == s[::-1]` dice esattamente che la parola è uguale alla sua inversa.',
          codes: [py('s = "anna"', 'print(s == s[::-1])  # True')],
        },
      ],
    ),
    sectionMap(
      'prime-s5-esempi-2',
      'Slicing e indici negativi · esempi (2/2)',
      {
        title: 'Slicing e indici negativi · esempi (2/2)',
        summary:
          'Altri esempi pratici: palindromi che ignorano maiuscole e spazi, rotazioni e differenza tra indice fuori range e slice.',
        points: [
          '`frase.lower().replace(" ", "")` pulisce la frase prima del confronto.',
          'Rotazione a sinistra: `v[1:] + v[:1]`; a destra: `v[-1:] + v[:-1]`.',
          '`v[10]` dà `IndexError`, mentre `v[10:]` restituisce `[]`.',
        ],
      },
      [
        {
          title: 'Palindroma vera: ignorare maiuscole e spazi',
          summary:
            'Una frase come «I topi non avevano nipoti» è palindroma a meno di spazi e maiuscole: `.lower()` porta in minuscolo, `.replace(" ", "")` toglie gli spazi e `[::-1]` inverte.',
          codes: [
            py(
              'frase = "I topi non avevano nipoti"',
              'pulita = frase.lower().replace(" ", "")',
              'print(pulita == pulita[::-1])  # True',
            ),
          ],
        },
        {
          title: 'Rotazioni',
          summary:
            'Si taglia la lista in due pezzi con lo slicing e si ricompone con `+`: `v[1:] + v[:1]` ruota a sinistra, `v[-1:] + v[:-1]` ruota a destra.',
          codes: [
            py('v = [1, 2, 3, 4, 5]', 'print(v[1:] + v[:1])   # [2, 3, 4, 5, 1]'),
            py('v = [1, 2, 3, 4, 5]', 'print(v[-1:] + v[:-1]) # [5, 1, 2, 3, 4]'),
          ],
        },
        {
          title: 'Indice fuori range vs slice',
          summary:
            'L\'accesso con indice pretende che la posizione esista; lo slice accetta anche estremi oltre la lunghezza e restituisce una sequenza vuota.',
          codes: [
            py(
              'v = [10, 20, 30]',
              'print(v[10])   # IndexError: list index out of range',
              'print(v[10:])  # []  -> nessun errore',
            ),
          ],
        },
      ],
    ),
  ],

  'riepilogo-dallo-stesso-problema-alla-soluzione-più-leggibile': [
    sectionMap(
      'prime-s6',
      'Riepilogo: dallo stesso problema alla soluzione più leggibile',
      {
        title: 'Riepilogo: dallo stesso problema alla soluzione più leggibile',
        summary:
          'Non esiste una sintassi migliore in assoluto: esiste la sintassi che descrive meglio quel problema. Le soluzioni idiomatiche non sono trucchi per evitare la fatica, ma il vocabolario di Python.',
        points: [
          'Scorrere i valori: `for x in lista`.',
          'Indice e valore: `enumerate`.',
          'Modificare, confrontare vicini o usare posizioni speculari: `for i in range(...)`.',
          'Somma, massimo, minimo, ordinamento: `sum`, `max`, `min`, `sorted`.',
          'Parti di sequenza: slicing. Frasi con valori: f-string.',
        ],
      },
      [
        {
          title: 'Tabella delle soluzioni',
          summary:
            'Confronto affiancato tra soluzione non idiomatica e soluzione idiomatica: `x in lista`, `sum/len`, `max/min`, `for x in v`, `enumerate`, `sorted`, f-string, `v[-1]`, `v[::-1]` e `s == s[::-1]`.',
          points: [
            'Un elemento è presente? `x in lista`.',
            'Somma / media: `sum(lista)` / `len(lista)`.',
            'Ordinare: `sorted(v)` invece del selection sort.',
            'Palindroma: `s == s[::-1]` invece di due indici.',
          ],
        },
        {
          title: 'Come scegliere nella pratica',
          summary:
            'Un albero decisionale aiuta a scegliere la sintassi giusta partendo da ciò che serve davvero.',
          codes: [
            code(
              'text',
              'Mi serve solo il valore di ogni elemento?',
              '    -> for x in lista',
              'Mi servono indice e valore?',
              '    -> for i, x in enumerate(lista)',
              'Devo modificare la lista, confrontare vicini o usare posizioni speculari?',
              '    -> for i in range(...)',
              'Il problema è somma, massimo, minimo, ordina?',
              '    -> sum / max / min / sorted',
              'Devo prendere una parte della sequenza?',
              '    -> slicing',
              'Devo costruire una frase con dei valori?',
              '    -> f-string',
            ),
          ],
        },
        {
          title: 'Il valore del codice idiomatico',
          summary:
            'Le soluzioni idiomatiche sono il vocabolario di Python: più il codice assomiglia all\'enunciato, meno errori contiene e più facile è rileggerlo.',
          points: [
            '`for x in lista` significa «per ogni elemento».',
            '`enumerate` significa «mi servono posizione e valore».',
            '`sorted` significa «voglio una versione ordinata».',
            '`f"..."` significa «questa è la frase finale».',
          ],
          children: [
            {
              title: 'Il vocabolario di Python',
              summary:
                'Scrivere una soluzione idiomatica significa usare la sintassi che descrive meglio l\'operazione, non nascondere la logica.',
            },
          ],
        },
        {
          title: 'Esercizi proposti',
          summary:
            'Otto esercizi di riepilogo per confrontare la versione con gli strumenti di base e quella idiomatica.',
          points: [
            'Stampa solo i numeri pari usando il `for each`.',
            'Stampa nomi numerati da `1` con `enumerate`.',
            'Trova la posizione del voto minimo con `enumerate`.',
            'Ordina una lista in ordine decrescente con `sorted`.',
            'Controlla se una stringa è palindroma usando `[::-1]`.',
          ],
        },
      ],
    ),
  ],
};

const SECONDE_MAPS: Record<string, SectionMap[]> = {
  'il-ciclo-for-e-il-for-each': FOR_SECTION_MAPS,

  'enumerare-indice-e-valore-con-enumerate': [
    sectionMap(
      'seconde-s2',
      'Enumerare indice e valore con enumerate',
      {
        title: 'Enumerare indice e valore con enumerate',
        summary:
          'Quando servono insieme posizione e valore, `enumerate` restituisce a ogni giro una coppia `(indice, valore)` che si può spacchettare in due variabili.',
        points: [
          '`for i, valore in enumerate(sequenza)` dà indice e valore in un colpo solo.',
          '`start=x` fa partire il conteggio da `x`, anziché da zero.',
          'Serve per numerare, trovare posizioni, modificare in place e fermarsi alla prima occorrenza.',
          'Se l\'indice non serve davvero, il `for each` resta più semplice.',
        ],
        codes: [
          py(
            'nomi = ["Ada", "Luca", "Sara"]',
            'for i, nome in enumerate(nomi):',
            '    print(i, nome)',
          ),
        ],
      },
      [
        {
          title: 'Quando servono indice e valore',
          summary:
            'A volte non basta il valore: ci serve anche dove si trova. Con il solo `for nome in nomi` non sappiamo a che punto siamo; `enumerate` risolve il problema.',
          codes: [py('nomi = ["Ada", "Luca", "Sara"]')],
        },
        {
          title: 'Sintassi di enumerate',
          summary:
            '`enumerate(nomi)` produce a ogni giro una coppia `(indice, valore)`; `for i, nome in ...` spacchetta la coppia in due variabili.',
          points: [
            '`i` riceve l\'indice;',
            '`nome` riceve il valore: i nomi delle variabili sono liberi.',
          ],
          codes: [
            py(
              'nomi = ["Ada", "Luca", "Sara"]',
              '',
              'for i, nome in enumerate(nomi):',
              '    print(i, nome)',
            ),
          ],
          children: [
            {
              title: 'Confronto diretto',
              summary:
                '`enumerate` è la sintassi idiomatica quando il problema richiede sia la posizione sia il contenuto.',
              codes: [
                py(
                  'for i in range(len(nomi)):',
                  '    print(i, nomi[i])',
                  '',
                  'for i, nome in enumerate(nomi):',
                  '    print(i, nome)',
                ),
              ],
            },
            {
              title: 'Il parametro start',
              summary:
                '`enumerate` accetta il parametro opzionale `start`: dice da quale numero far partire il conteggio. Il valore predefinito è `0`.',
              codes: [
                py(
                  'for posizione, nome in enumerate(nomi, start=1):',
                  '    print(posizione, nome)',
                ),
              ],
            },
          ],
        },
        {
          title: 'Esempi',
          summary:
            'Due esempi base: una lista numerata con `start=1` e `enumerate` applicato a una stringa.',
          children: [
            {
              title: 'Lista numerata con start=1',
              summary:
                'Con `enumerate(nomi, start=1)` il conteggio parte da `1` e stampa posizione e nome in modo diretto.',
              codes: [
                py(
                  'nomi = ["Ada", "Luca", "Sara"]',
                  'for posizione, nome in enumerate(nomi, start=1):',
                  '    print(posizione, nome)',
                ),
              ],
            },
            {
              title: 'Stringa',
              summary:
                'Anche una stringa è una sequenza: `enumerate` restituisce indice e carattere allo stesso modo.',
              codes: [py('for i, c in enumerate("ciao"):', '    print(i, c)')],
            },
          ],
        },
        {
          title: 'Riepilogo',
          summary:
            '`start=x` fa partire il conteggio da `x`, anziché da zero. `enumerate` è la scelta giusta quando servono indice e valore insieme.',
          points: [
            '`for i, valore in enumerate(sequenza):` dà indice e valore a ogni giro.',
            '`start=x` fa partire il conteggio da `x`, anziché da zero.',
            'Serve per numerare, trovare posizioni, modificare in place e fermarsi alla prima occorrenza.',
            'Il `for each` resta meglio quando l\'indice non serve davvero.',
          ],
        },
      ],
    ),
    sectionMap(
      'seconde-s2-casi',
      'Enumerate: altri casi d\'uso',
      {
        title: "Enumerate: altri casi d'uso",
        summary:
          'Oltre agli esempi base, `enumerate` è utile per trovare la posizione del massimo, raccogliere tutte le posizioni, modificare la lista in place e fermarsi alla prima occorrenza.',
      },
      [
        {
          title: 'Posizione del massimo',
          summary:
            'Con `enumerate` la condizione usa direttamente `voto`, mentre l\'aggiornamento usa `i`: non dobbiamo scrivere `voti[i]` per leggere il valore. Con più massimi uguali restituisce la prima posizione.',
          codes: [
            py(
              'voti = [6, 9, 7, 8]',
              'massimo = voti[0]',
              'indice_massimo = 0',
              'for i, voto in enumerate(voti):',
              '    if voto > massimo:',
              '        massimo = voto',
              '        indice_massimo = i',
              'print(indice_massimo)  # 1',
            ),
          ],
        },
        {
          title: 'Tutte le posizioni',
          summary:
            'Il codice si legge quasi come l\'enunciato: per ogni posizione e valore, se il valore è quello cercato, salva la posizione.',
          codes: [
            py(
              'lista = [5, 10, 15, 10, 20, 10]',
              'cercato = 10',
              'posizioni = []',
              'for i, valore in enumerate(lista):',
              '    if valore == cercato:',
              '        posizioni.append(i)',
              'print(posizioni)  # [1, 3, 5]',
            ),
          ],
        },
        {
          title: 'Modificare la lista in place',
          summary:
            '`enumerate` dà sia `valore` per decidere se cambiare l\'elemento sia `i` per scrivere nella posizione giusta: unisce il meglio del for each e del for con indice.',
          codes: [
            py(
              'lista = [5, -2, 8, -1, 3]',
              'for i, valore in enumerate(lista):',
              '    if valore < 0:',
              '        lista[i] = 0',
              'print(lista)  # [5, 0, 8, 0, 3]',
            ),
          ],
        },
        {
          title: "Fermarsi alla prima occorrenza",
          summary:
            '`break` interrompe il ciclo appena troviamo il valore; `enumerate` fornisce l\'indice e `trovato` distingue trovato da finito il ciclo senza trovarlo.',
          codes: [
            py(
              'lista = [4, 8, 15, 16, 23]',
              'cercato = 15',
              'trovato = False',
              'for i, valore in enumerate(lista):',
              '    if valore == cercato:',
              '        print("Trovato in", i)',
              '        trovato = True',
              '        break',
              'if not trovato:',
              '    print("Non trovato")',
            ),
          ],
        },
      ],
    ),
  ],

  'funzioni-integrate-sorted-min-max-e-key': [
    sectionMap(
      'seconde-s3',
      'Funzioni integrate: sorted, min, max e key',
      {
        title: 'Funzioni integrate: sorted, min, max e key',
        summary:
          'Python offre funzioni già pronte per minimo, massimo, somma e ordinamento: non sono scorciatoie da evitare, ma il modo normale di scrivere questi programmi in Python.',
        points: [
          '`min`, `max`, `sum` e `sorted` sono funzioni pure: non modificano l\'originale.',
          '`sorted(v)` crea una nuova lista ordinata; `v.sort()` modifica la lista sul posto e restituisce `None`.',
          '`reverse=True` ordina dal più grande al più piccolo; `key=...` ordina o seleziona secondo un criterio.',
          '`x in sequenza` e `x not in sequenza` verificano se un elemento è presente.',
          '`max()` e `min()` su una lista vuota danno errore.',
        ],
        codes: [
          py(
            'voti = [7, 4, 9, 6]',
            'print(sum(voti))  # 26',
            'print(max(voti))  # 9',
            'print(min(voti))  # 4',
          ),
        ],
      },
      [
        {
          title: 'sum()',
          summary:
            '`sum(sequenza)` restituisce la somma di tutti gli elementi; la media è la somma divisa per il numero di elementi. Su una lista vuota restituisce `0`.',
          points: [
            '`sum(sequenza, start=0)` accetta `start` (`int`, predefinito `0`): la somma parte da quel numero invece che da `0`.',
            'La media si calcola con `sum(voti) / len(voti)`.',
          ],
          codes: [
            py(
              'voti = [7, 4, 9, 6]',
              'print(sum(voti))              # 26',
              'print(sum(voti) / len(voti))  # 6.5',
            ),
            py('print(sum([1, 2, 3], 10))      # 16'),
          ],
        },
        {
          title: 'min() e max()',
          summary:
            '`min(sequenza)` restituisce l\'elemento più piccolo, `max(sequenza)` il più grande. Accettano anche più argomenti separati e il parametro opzionale `key`.',
          points: [
            '`max(3, 7, 2)` vale `7`.',
            '`key` è una funzione (`None` di default) che decide su cosa confrontare gli elementi.',
            'Su una lista vuota danno `ValueError`.',
          ],
          codes: [
            py(
              'lista = [3, 7, 2, 9, 5]',
              'print(min(lista))  # 2',
              'print(max(lista))  # 9',
            ),
            py(
              'parole = ["programma", "re", "casa", "sole"]',
              'print(min(parole, key=len))  # "re"',
              'print(max(parole, key=len))  # "programma"',
            ),
          ],
        },
        {
          title: 'l.reverse()',
          summary:
            '`lista.reverse()` inverte la lista sul posto e restituisce `None`: non crea una nuova lista, modifica quella originale.',
          codes: [
            py('v = [1, 2, 3, 4, 5]', 'v.reverse()', 'print(v)  # [5, 4, 3, 2, 1]'),
            py(
              'v = [1, 2, 3]',
              'print(v.reverse())  # None',
              'print(v)            # [3, 2, 1]',
            ),
          ],
        },
        {
          title: 'sort() e sorted()',
          summary:
            '`sorted(sequenza)` restituisce una nuova lista ordinata; `lista.sort()` modifica la lista sul posto e restituisce `None`.',
          points: [
            '`reverse` — parametro opzionale di tipo `bool`, predefinito `False`: se `True` ordina dal più grande al più piccolo.',
            '`key` — parametro opzionale di tipo funzione, predefinito `None`: funzione applicata a ogni elemento per ottenere il valore da confrontare (es. `len`, `abs`).',
            '`reverse=True` non è la stessa cosa di `.reverse()`; `sorted()` funziona anche sulle stringhe.',
          ],
          codes: [
            py(
              'voti = [8, 6, 9, 7]',
              'ordinati = sorted(voti)',
              'print(ordinati)  # [6, 7, 8, 9]',
              'voti.sort()',
              'print(voti)      # [6, 7, 8, 9]',
            ),
            py(
              'voti = [8, 6, 9, 7]',
              'print(sorted(voti, reverse=True))  # [9, 8, 7, 6]',
              'parole = ["programma", "re", "casa", "sole"]',
              'print(sorted(parole, key=len))     # ["re", "casa", "sole", "programma"]',
            ),
          ],
        },
        {
          title: 'Operatore in',
          summary:
            '`x in sequenza` restituisce `True` se `x` compare almeno una volta nella sequenza, `False` altrimenti. Funziona su liste, stringhe e altre collezioni; `not in` è la forma negata.',
          codes: [
            py(
              'lista = [4, 8, 15, 16, 23, 42]',
              'print(15 in lista)  # True',
              'print(7 in lista)   # False',
            ),
            py('print("a" in "casa")      # True', 'print("z" not in "casa")  # True'),
          ],
        },
      ],
    ),
  ],

  'f-string-costruire-testo-leggibile': [
    sectionMap(
      'seconde-s4',
      'f-string: costruire testo leggibile',
      {
        title: 'f-string: costruire testo leggibile',
        summary:
          'Una **f-string** è una stringa preceduta da `f` in cui le espressioni tra graffe vengono sostituite con il loro valore, senza concatenazioni né `str()`.',
        points: [
          '`f"..."` attiva le sostituzioni; `{espressione}` inserisce il valore dell\'espressione.',
          '`{valore:.2f}` formatta i numeri con due decimali; `.1%` formatta le percentuali.',
          '`<10`, `>5`, `^10` gestiscono larghezza e allineamento.',
          '`{{` e `}}` producono graffe letterali.',
          'Rispetto a `+` e `str()`, tiene la frase intera in una sola stringa e si legge come il testo finale.',
        ],
        codes: [
          py(
            'nome = "Ada"',
            'eta = 36',
            'print(f"Ciao {nome}, hai {eta} anni.")  # Ciao Ada, hai 36 anni.',
          ),
        ],
      },
      [
        {
          title: 'Costruire frasi con i valori',
          summary:
            'Dal concatenamento con `+` e `str()` alla soluzione idiomatica con f-string, che tiene la frase intera in una sola stringa.',
          codes: [
            py(
              'nome = "Ada"',
              'eta = 36',
              'print("Ciao " + nome + ", hai " + str(eta) + " anni.")',
              'print(f"Ciao {nome}, hai {eta} anni.")',
            ),
          ],
          children: [
            {
              title: 'Il problema della concatenazione',
              summary:
                'La variabile `eta` è un numero, quindi non possiamo concatenarla direttamente a una stringa: serve `str()` e le virgolette spezzano la frase.',
              codes: [py('print("Ciao " + nome + ", hai " + eta + " anni.")')],
            },
            {
              title: 'Soluzione non idiomatica',
              summary:
                'Con `+` e `str()` bisogna ricordarsi ogni conversione, le virgolette spezzano la frase ed è facile dimenticare uno spazio.',
              codes: [
                py(
                  'nome = "Ada"',
                  'eta = 36',
                  'print("Ciao " + nome + ", hai " + str(eta) + " anni.")',
                ),
              ],
            },
            {
              title: 'Soluzione idiomatica: f-string',
              summary:
                'La `f` davanti alle virgolette attiva le sostituzioni: dentro `{}` va un\'espressione Python qualsiasi e il resto è testo normale.',
              codes: [py('print(f"Ciao {nome}, hai {eta} anni.")')],
            },
          ],
        },
        {
          title: 'Espressioni dentro le graffe',
          summary:
            'Dentro `{}` possiamo mettere una qualsiasi espressione, non solo una variabile: calcoli e chiamate a funzione funzionano allo stesso modo.',
          codes: [
            py(
              'a = 7',
              'b = 3',
              'print(f"{a} + {b} = {a + b}")  # 7 + 3 = 10',
            ),
          ],
          children: [
            {
              title: 'Calcoli dentro le graffe',
              summary:
                'Dentro le graffe vanno anche calcoli e prodotti come `a * 2` o `a + b`; le graffe devono contenere un\'espressione valida.',
              codes: [
                py(
                  'a = 7',
                  'b = 3',
                  'print(f"Il doppio di {a} è {a * 2}")  # Il doppio di 7 è 14',
                ),
              ],
            },
            {
              title: 'Chiamate a funzioni',
              summary:
                'Possiamo chiamare funzioni direttamente dentro le graffe, per esempio per calcolare la media.',
              codes: [
                py(
                  'voti = [7, 4, 9, 6]',
                  'print(f"Media: {sum(voti) / len(voti)}")',
                ),
              ],
            },
          ],
        },
        {
          title: 'Formattazione e allineamento',
          summary:
            'Dopo i due punti, dentro le graffe, si specifica come formattare il valore: decimali, percentuali, orari e allineamenti.',
          children: [
            {
              title: 'Decimali',
              summary:
                '`.2f` mostra 2 cifre decimali, `.1f` una cifra, `.0f` nessuna cifra decimale; la f-string chiama `str()` per noi su ogni valore.',
              codes: [
                py(
                  'media = 6.5',
                  'print(f"Media: {media:.2f}")  # Media: 6.50',
                  'print(f"Media: {media:.1f}")  # Media: 6.5',
                  'print(f"Media: {media:.0f}")  # Media: 6',
                ),
              ],
            },
            {
              title: 'Percentuali',
              summary:
                '`%` moltiplica per 100 e aggiunge il simbolo; `.1%` controlla le cifre decimali della percentuale.',
              codes: [
                py(
                  'print(f"{0.734:.1%}")  # 73.4%',
                  'print(f"{0.734:%}")    # 73.400000%',
                ),
              ],
            },
            {
              title: 'Orari',
              summary:
                '`02d` stampa un intero con almeno 2 cifre, riempite con `0`: utile per ore e minuti.',
              codes: [
                py(
                  'ore = 9',
                  'minuti = 5',
                  'print(f"{ore:02d}:{minuti:02d}")  # 09:05',
                ),
              ],
            },
            {
              title: 'Allineamenti',
              summary:
                '`<` allinea a sinistra, `>` a destra, `^` al centro; il numero indica la larghezza minima.',
              codes: [
                py(
                  'nome = "Ada"',
                  'voto = 8',
                  'print(f"{nome:<10}{voto:>5}")',
                  'print(f"{\'Nome\':<10}{\'Voto\':>5}")',
                ),
              ],
            },
          ],
        },
        {
          title: 'Graffe letterali',
          summary:
            'Se nel testo servono davvero le graffe, si raddoppiano: `{{` produce `{` e `}}` produce `}`.',
          codes: [
            py(
              'print(f"Per fare una f-string si usa {{valore}}")',
              '# Per fare una f-string si usa {valore}',
              'print(f"{{}} contiene un\'espressione")',
              '# {} contiene un\'espressione',
            ),
          ],
        },
        {
          title: 'Riepilogo',
          summary:
            'Rispetto a `+` e `str()`, la f-string tiene la frase intera in una sola stringa: si legge come il testo finale e si modifica senza toccare la punteggiatura.',
          points: [
            '`f"..."` attiva le sostituzioni.',
            '`{espressione}` inserisce il valore dell\'espressione.',
            '`{valore:.2f}` formatta un numero con due decimali.',
            '`{testo:<10}` e `{numero:>5}` allineano su una larghezza fissa.',
            '`{{` e `}}` producono graffe letterali.',
          ],
        },
      ],
    ),
  ],

  'slicing-e-indici-negativi': [
    sectionMap(
      'seconde-s5-core',
      'Slicing e indici negativi',
      {
        title: 'Slicing e indici negativi',
        summary:
          'Gli indici negativi contano dalla fine della sequenza; lo slicing estrae una sottosequenza con la sintassi `sequenza[inizio:fine:passo]`, dove `inizio` è incluso e `fine` è escluso.',
        points: [
          '`v[-1]` è l\'ultimo elemento; `v[-2]` il penultimo.',
          '`v[a:b]` prende da `a` incluso a `b` escluso; `v[:b]`, `v[a:]`, `v[:]` sono le forme abbreviate.',
          '`v[::2]` prende un elemento ogni due; `v[::-1]` inverte la sequenza.',
          'Lo slice restituisce sempre una nuova sequenza: modificare la copia non modifica l\'originale.',
          '`v[::-1]` crea una copia invertita; `v.reverse()` modifica la lista sul posto.',
        ],
        codes: [
          py(
            'v = [10, 20, 30, 40, 50]',
            'print(v[-1])   # 50',
            'print(v[1:3])  # [20, 30]',
            'print(v[::-1]) # [50, 40, 30, 20, 10]',
          ),
        ],
      },
      [
        {
          title: 'Indici negativi',
          summary:
            'In una lista o in una stringa ogni elemento ha una posizione, detta indice; gli indici negativi contano dalla fine e sostituiscono i calcoli con `len()`.',
          points: [
            '`v[-1]` è l\'ultimo elemento, `v[-2]` il penultimo.',
            '`-len(v)` è il primo elemento della sequenza.',
            '`len(v) - 1` è la traduzione manuale di ultimo elemento.',
          ],
          codes: [
            py(
              'v = [10, 20, 30, 40, 50]',
              'print(v[0])   # 10',
              'print(v[-1])  # 50',
              'print(v[-2])  # 40',
            ),
          ],
          children: [
            {
              title: 'Indici dalla fine',
              summary:
                'Gli indici positivi partono da `0`; Python permette anche indici negativi che contano dalla fine.',
              codes: [
                py(
                  'v = [10, 20, 30, 40, 50]',
                  '# indice:  0   1   2   3   4',
                  'print(v[0])   # 10',
                  'print(v[2])   # 30',
                ),
              ],
            },
            {
              title: 'Da len(v) - k agli indici negativi',
              summary:
                'Invece di calcolare `v[len(v) - k]`, l\'indice negativo dice la stessa cosa senza calcoli.',
              codes: [
                py(
                  'v = [10, 20, 30, 40, 50]',
                  'print(v[len(v) - 1])  # 50',
                  'print(v[-1])          # 50',
                  'print(v[-2])          # 40',
                ),
              ],
            },
          ],
        },
        {
          title: 'Slicing',
          summary:
            'Lo slicing seleziona una sottosequenza di una lista o di una stringa: `inizio` è incluso, `fine` è escluso e `passo` indica di quanto avanzare (default `1`).',
          points: [
            '`v[a:b]` prende da `a` incluso a `b` escluso.',
            '`v[:b]`, `v[a:]`, `v[:]` sono le forme abbreviate.',
            '`v[a:b:2]` prende un elemento ogni due; `v[::-1]` inverte la sequenza.',
            'Lo slice restituisce sempre una nuova sequenza.',
          ],
          codes: [
            py(
              'sequenza[inizio:fine:passo]',
              'v = [10, 20, 30, 40, 50]',
              'print(v[1:3])  # [20, 30]',
              'print(v[:3])   # [10, 20, 30]',
            ),
          ],
          children: [
            {
              title: 'Esempi con indici e passi',
              summary:
                'Gli slice con indici negativi e passo permettono di prendere gli ultimi elementi, saltare di due in due o invertire la sequenza.',
              codes: [
                py(
                  'v = [10, 20, 30, 40, 50]',
                  'print(v[-2:])   # [40, 50]',
                  'print(v[:-2])   # [10, 20, 30]',
                  'print(v[::2])   # [10, 30, 50]',
                  'print(v[1::2])  # [20, 40]',
                  'print(v[::-1])  # [50, 40, 30, 20, 10]',
                ),
              ],
            },
          ],
        },
        {
          title: 'Riepilogo',
          summary:
            'Lo slicing è la sintassi idiomatica per prendere una parte di sequenza; se stai copiando elementi con un ciclo e un indice, chiediti se uno slice non faccia la stessa cosa in una riga.',
          points: [
            '`v[-1]` è l\'ultimo elemento, `v[-2]` il penultimo.',
            '`v[a:b]` prende da `a` incluso a `b` escluso.',
            '`v[:b]`, `v[a:]`, `v[:]` sono le forme abbreviate.',
            '`v[::2]` prende un elemento ogni due; `v[::-1]` inverte.',
            'Palindroma: `s == s[::-1]`; rotazione: `v[1:] + v[:1]` e `v[-1:] + v[:-1]`.',
          ],
        },
      ],
    ),
    sectionMap(
      'seconde-s5-esempi-1',
      'Slicing e indici negativi · esempi (1/2)',
      {
        title: 'Slicing e indici negativi · esempi (1/2)',
        summary:
          'Applicazioni pratiche di slicing e indici negativi: primi e ultimi, inversione, copia e palindromi.',
        points: [
          '`v[:3]` prende i primi tre elementi; `v[-3:]` gli ultimi tre.',
          '`v[::-1]` crea una copia invertita; `v.reverse()` modifica sul posto.',
          '`v[:]` crea una copia vera della lista; `copia = v` punta alla stessa lista.',
        ],
      },
      [
        {
          title: 'Primi e ultimi',
          summary:
            'Lo slice descrive quale parte della lista vogliamo: `v[:3]` prende i primi tre, `v[-3:]` gli ultimi tre, senza cicli di copia.',
          codes: [
            py(
              'v = [10, 20, 30, 40, 50, 60]',
              'primi = v[:3]',
              'ultimi = v[-3:]',
              'print(primi)   # [10, 20, 30]',
              'print(ultimi)  # [40, 50, 60]',
            ),
          ],
        },
        {
          title: 'Invertire una lista',
          summary:
            '`v[::-1]` crea una copia invertita e lascia l\'originale intatto; `v.reverse()` modifica la lista originale e restituisce `None`.',
          codes: [
            py(
              'v = [1, 2, 3, 4, 5]',
              'invertita = v[::-1]',
              'print(invertita)  # [5, 4, 3, 2, 1]',
              'v.reverse()',
              'print(v)          # [5, 4, 3, 2, 1]',
            ),
          ],
        },
        {
          title: 'Copiare una lista',
          summary:
            '`copia = v[:]` crea una copia vera: modificare la copia non cambia la lista originale. `copia = v` invece fa puntare due nomi alla stessa lista.',
          codes: [
            py(
              'v = [1, 2, 3]',
              'copia = v[:]',
              'copia[0] = 99',
              'print(v)      # [1, 2, 3]',
              'print(copia)  # [99, 2, 3]',
            ),
          ],
        },
        {
          title: 'Palindroma manuale con indici negativi',
          summary:
            'Con gli indici negativi il confronto speculare si scrive direttamente: `s[i]` contro `s[-1 - i]`.',
          codes: [
            py(
              's = "anna"',
              'palindroma = True',
              'for i in range(len(s) // 2):',
              '    if s[i] != s[-1 - i]:',
              '        palindroma = False',
              'print(palindroma)  # True',
            ),
          ],
        },
      ],
    ),
    sectionMap(
      'seconde-s5-esempi-2',
      'Slicing e indici negativi · esempi (2/2)',
      {
        title: 'Slicing e indici negativi · esempi (2/2)',
        summary:
          'Altri esempi pratici: palindromi, rotazioni, classifica con slicing e differenza tra indice fuori range e slice.',
        points: [
          '`s == s[::-1]` controlla una parola palindroma.',
          'Rotazione a sinistra: `v[1:] + v[:1]`; a destra: `v[-1:] + v[:-1]`.',
          '`sorted(voti, reverse=True)[:3]` prende i primi tre voti più alti.',
          '`v[10]` dà `IndexError`, mentre `v[10:]` restituisce `[]`.',
        ],
      },
      [
        {
          title: 'Palindroma con slicing',
          summary:
            '`s[::-1]` è la parola al contrario: il confronto `s == s[::-1]` dice esattamente che la parola è uguale alla sua inversa.',
          codes: [py('s = "anna"', 'print(s == s[::-1])  # True')],
        },
        {
          title: 'Palindroma vera: ignorare maiuscole e spazi',
          summary:
            'Una frase come «I topi non avevano nipoti» è palindroma a meno di spazi e maiuscole: `.lower()` porta in minuscolo, `.replace(" ", "")` toglie gli spazi e `[::-1]` inverte.',
          codes: [
            py(
              'frase = "I topi non avevano nipoti"',
              'pulita = frase.lower().replace(" ", "")',
              'print(pulita == pulita[::-1])  # True',
            ),
          ],
        },
        {
          title: 'Rotazioni',
          summary:
            'Si taglia la lista in due pezzi con lo slicing e si ricompone con `+`: `v[1:] + v[:1]` ruota a sinistra, `v[-1:] + v[:-1]` ruota a destra.',
          codes: [
            py('v = [1, 2, 3, 4, 5]', 'print(v[1:] + v[:1])   # [2, 3, 4, 5, 1]'),
            py('v = [1, 2, 3, 4, 5]', 'print(v[-1:] + v[:-1]) # [5, 1, 2, 3, 4]'),
          ],
        },
        {
          title: 'Classifica: i primi tre voti',
          summary:
            '`sorted(...)` produce una lista ordinata; `[:3]` ne prende i primi tre elementi. Due strumenti diversi che si compongono bene.',
          codes: [
            py(
              'voti = [8, 6, 9, 7, 10]',
              'primi_tre = sorted(voti, reverse=True)[:3]',
              'print(primi_tre)  # [10, 9, 8]',
            ),
          ],
        },
        {
          title: 'Indice fuori range vs slice',
          summary:
            'L\'accesso con indice pretende che la posizione esista; lo slice accetta anche estremi oltre la lunghezza e restituisce una sequenza vuota.',
          codes: [
            py(
              'v = [10, 20, 30]',
              'print(v[10])   # IndexError: list index out of range',
              'print(v[10:])  # []  -> nessun errore',
            ),
          ],
        },
      ],
    ),
  ],

  'riepilogo-e-come-scegliere': [
    sectionMap(
      'seconde-s6',
      'Riepilogo e come scegliere',
      {
        title: 'Riepilogo e come scegliere',
        summary:
          'Non esiste una sintassi migliore in assoluto: esiste la sintassi che descrive meglio quel problema. Più il codice assomiglia all\'enunciato, meno errori contiene e più facile è rileggerlo.',
        points: [
          'Solo il valore di ogni elemento → `for x in lista`.',
          'Indice e valore → `enumerate`.',
          'Modifiche in place, confronti tra vicini, posizioni speculari → `for i in range(...)`.',
          'Somma, massimo, minimo, ordina → `sum`, `max`, `min`, `sorted`.',
          'Parte di una sequenza → slicing; frase con valori → f-string.',
        ],
      },
      [
        {
          title: 'Riferimento rapido',
          summary:
            'Tabella delle soluzioni e guida rapida alla scelta per confrontare la versione non idiomatica con quella idiomatica.',
          children: [
            {
              title: 'Prima e dopo: tabella delle soluzioni',
              summary:
                'Per ogni problema ricorrente: `x in lista`, `sum/len`, `max/min`, `for x in v`, `enumerate`, `sorted`, f-string, `v[-1]`, `v[::-1]` e `s == s[::-1]`.',
              points: [
                'Un elemento è presente? `x in lista`.',
                'Ordinare: `sorted(v)` invece del selection sort.',
                'Palindroma: `s == s[::-1]` invece di due indici.',
              ],
            },
            {
              title: 'Guida rapida alla scelta',
              summary:
                'Un albero decisionale aiuta a scegliere la sintassi giusta partendo da ciò che serve davvero.',
              codes: [
                code(
                  'text',
                  'Mi serve solo il valore di ogni elemento?',
                  '    -> for x in lista',
                  'Mi servono indice e valore?',
                  '    -> for i, x in enumerate(lista)',
                  'Devo modificare la lista, confrontare vicini o usare posizioni speculari?',
                  '    -> for i in range(...)',
                  'Il problema è somma, massimo, minimo, ordina?',
                  '    -> sum / max / min / sorted',
                  'Devo prendere una parte della sequenza?',
                  '    -> slicing',
                  'Devo costruire una frase con dei valori?',
                  '    -> f-string',
                ),
              ],
            },
          ],
        },
        {
          title: 'Lo spirito delle soluzioni idiomatiche',
          summary:
            'Le soluzioni idiomatiche non sono trucchi per evitare la fatica: sono il vocabolario di Python.',
          points: [
            '`for x in lista` significa «per ogni elemento».',
            '`enumerate` significa «mi servono posizione e valore».',
            '`sorted` significa «voglio una versione ordinata».',
            '`f"..."` significa «questa è la frase finale».',
          ],
          children: [
            {
              title: 'Il codice resta vostro',
              summary:
                'Più il codice assomiglia all\'enunciato, meno errori contiene e più facile è rileggerlo.',
            },
          ],
        },
        {
          title: 'Esercizi proposti',
          summary:
            'Otto esercizi di riepilogo per confrontare la versione con gli strumenti di base e quella idiomatica.',
          points: [
            'Stampa solo i numeri pari usando il `for each`.',
            'Stampa nomi numerati da `1` con `enumerate`.',
            'Trova la posizione del voto minimo con `enumerate`.',
            'Ordina una lista in ordine decrescente con `sorted`.',
            'Controlla se una stringa è palindroma usando `[::-1]`.',
          ],
        },
      ],
    ),
  ],
};

export const PYTHON_IDIOMATICO_MAPS: Record<string, SectionMap[]> = PRIME_MAPS;
export const PYTHON_IDIOMATICO_SECONDE_MAPS: Record<string, SectionMap[]> = SECONDE_MAPS;

export function countMapNodes(node: MapNode): number {
  return 1 + (node.children ?? []).reduce((total, child) => total + countMapNodes(child), 0);
}
