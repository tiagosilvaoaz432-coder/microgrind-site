/**
 * General guides under /estudar/ (Portuguese only): the questions students ask before they pick a subject, such as
 * "como estudar para os exames da faculdade". Each page opens with the short answer, which is also what search
 * engines and AI assistants quote.
 *
 * Schema: slug, subject (breadcrumb), level, title, description, h1, lede,
 *   answer: { h2, text }, the short answer,
 *   sections: [{ id, h2, blocks }], where a block is one of
 *     { p }, { list: [text] }, { steps: [[name, text]] }, { plan: [[when, text]] },
 *     { table: { caption, headers, rows: [[text]] } }
 *   related: [/estudar/ slugs, general or by subject], faqs: [{ q, a }] (plain text), note.
 * Block text takes links as [label](/path/) or [label](https://…).
 *
 * MicroGrind's numbers come from plans.mjs. What the page says about other apps was read on their official pages on
 * 29 Dec 2026; keep it to what each one is for, without prices (those are in /comparar/, with their date).
 */
import { PLAN_FACTS, creditsPerMapPage, freeIndexPages, indexCreditsPerMapPage, planMapPagesText } from '../plans.mjs';

const RESEARCH = 'https://www.aft.org/ae/fall2013/dunlosky';

const credits = (value) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
/** Credits for the map of a 200-page document: without the lessons, and with all of them, to the nearest hundred. */
const INDEX_200 = credits(Math.round(200 * indexCreditsPerMapPage()));
const MAP_200 = credits(Math.round((200 * creditsPerMapPage()) / 100) * 100);

const exames = {
  slug: 'exames-da-faculdade',
  subject: 'Exames da faculdade',
  level: 'Qualquer cadeira',
  title: 'Como estudar para os exames da faculdade | MicroGrind',
  description: 'Como estudar para os exames da faculdade: plano de 4 semanas, plano de 7 dias, o que fazer em cada capítulo e os erros que mais custam na nota.',
  h1: 'Como estudar para os exames da faculdade',
  lede: 'Um método que serve para qualquer cadeira: o que saber antes de começar, um plano de 4 semanas, outro para quando só tens 7 dias e o que fazer em cada capítulo.',
  answer: {
    h2: 'A resposta curta',
    text: 'Começa três a quatro semanas antes. Divide a matéria em capítulos e, em cada um, lê uma vez para perceber e passa logo a responder a perguntas sem olhar para os apontamentos. Volta a cada capítulo em dias diferentes. Guarda a última semana para exames antigos, com o tempo contado.',
  },
  sections: [
    {
      id: 'antes',
      h2: 'Antes de começares: o que tens de saber',
      blocks: [
        { p: 'Meia hora a responder a estas perguntas poupa dias de estudo na direção errada. As respostas estão na ficha da cadeira, no Moodle ou com quem já a fez.' },
        {
          list: [
            'O que sai: a lista de capítulos e o que o professor disse que não sai.',
            'Como é a prova: escolha múltipla, desenvolvimento, casos práticos ou exercícios.',
            'Quanto vale cada parte e se há nota mínima.',
            'O que podes levar: formulário, código, calculadora ou nada.',
            'Se há exames de anos anteriores. São a melhor pista do que o professor valoriza.',
          ],
        },
      ],
    },
    {
      id: 'plano-4-semanas',
      h2: 'Plano de 4 semanas',
      blocks: [
        {
          plan: [
            ['Semana 1', 'Faz a lista dos capítulos e estuda o primeiro terço. No fim de cada um, responde a perguntas sem apontamentos.'],
            ['Semana 2', 'Segundo terço da matéria. Começa cada dia com 15 minutos de perguntas da semana 1.'],
            ['Semana 3', 'Último terço. Continua a rever os capítulos anteriores e aponta os temas em que falhas mais.'],
            ['Semana 4', 'Exames antigos com o tempo contado. Corrige-os e volta só aos temas em que perdeste pontos.'],
          ],
        },
      ],
    },
    {
      id: 'plano-7-dias',
      h2: 'Só tens uma semana? Plano de 7 dias',
      blocks: [
        { p: 'Numa semana não dá para aprofundar tudo. O objetivo passa a ser garantir o que vale mais pontos.' },
        {
          plan: [
            ['Dia 1', 'Vê dois exames antigos e escolhe os capítulos que mais saem. É por esses que começas.'],
            ['Dias 2 a 4', 'Dois ou três capítulos por dia: uma leitura, perguntas sem apontamentos e correção.'],
            ['Dia 5', 'Um exame antigo completo, com o tempo contado.'],
            ['Dia 6', 'Só os temas em que falhaste no exame de ontem.'],
            ['Dia 7', 'Revisão leve das definições e das fórmulas. Deita-te a horas.'],
          ],
        },
      ],
    },
    {
      id: 'cada-capitulo',
      h2: 'O que fazer em cada capítulo',
      blocks: [
        {
          steps: [
            ['Lê para perceber', 'Uma leitura, sem sublinhar tudo. No fim, diz numa frase para que serve o capítulo.'],
            ['Fecha e escreve', 'Sem olhar, escreve o que te lembras: conceitos, definições e como se ligam.'],
            ['Responde a perguntas', 'Perguntas do professor, de exames antigos, flashcards ou quizzes. Do tipo que sai na tua prova.'],
            ['Corrige e aponta', 'Regista cada erro e porque aconteceu. Essa lista é o teu guia de revisão.'],
            ['Volta noutro dia', 'Repete as perguntas passados um ou dois dias, e outra vez na semana seguinte.'],
          ],
        },
      ],
    },
    {
      id: 'investigacao',
      h2: 'Porque é que responder a perguntas funciona melhor do que reler',
      blocks: [
        { p: `Uma equipa de psicólogos liderada por John Dunlosky comparou dez técnicas de estudo. As duas mais eficazes foram testares-te e espaçares o estudo por vários dias. Reler e sublinhar, as mais usadas, ficaram entre as menos úteis. Podes ler [o resumo do próprio autor](${RESEARCH}), em inglês.` },
        { p: 'Reler dá a sensação de que sabes, porque o texto te parece familiar. No exame, o texto não está lá.' },
      ],
    },
    {
      id: 'varias-cadeiras',
      h2: 'Vários exames na mesma época',
      blocks: [
        {
          list: [
            'Põe todas as datas no mesmo calendário e conta os dias de estudo que sobram para cada exame.',
            'Dá mais dias à cadeira com mais matéria ou em que estás pior, e não à de que gostas mais.',
            'Estuda duas cadeiras por dia, em blocos separados, em vez de uma semana inteira só com uma.',
            'Deixa um dia livre por semana para os atrasos. Vão acontecer.',
          ],
        },
      ],
    },
    {
      id: 'erros',
      h2: 'Erros que custam mais pontos',
      blocks: [
        {
          list: [
            'Passar os primeiros dias a fazer resumos bonitos e chegar ao fim sem ter respondido a uma pergunta.',
            'Deixar os exames antigos para a véspera, quando já não há tempo para corrigir o que falta.',
            'Estudar sempre pela mesma ordem: o primeiro capítulo fica ótimo e o último nunca é revisto.',
            'Trocar o sono por mais horas de estudo na noite anterior.',
          ],
        },
      ],
    },
    {
      id: 'microgrind',
      h2: 'Como a MicroGrind ajuda',
      blocks: [
        { p: 'A MicroGrind é a app de estudo que faz este site. Carregas a tua sebenta, os slides ou os apontamentos e ela monta o [mapa da matéria](/mapa-da-materia/), com capítulos e lições, e prepara perguntas e flashcards a partir desse material. O [tutor IA](/tutor-ia/) explica-te o que não percebeste e a Agenda encaixa o estudo no teu horário, à volta das aulas e dos testes. As simulações de exame com IA fazem parte dos [planos pagos](/planos/).' },
      ],
    },
  ],
  related: ['sebenta-de-200-paginas', 'apps-para-estudar', 'estatistica', 'direito-penal'],
  faqs: [
    { q: 'Com quanto tempo de antecedência devo começar a estudar para um exame?', a: 'Três a quatro semanas chegam para a maioria das cadeiras, se estudares um pouco quase todos os dias. Com muita matéria ou matéria em atraso, começa mais cedo.' },
    { q: 'Quantas horas por dia devo estudar para os exames?', a: 'Não há um número certo. Conta os capítulos que faltam e os dias que tens, e divide. Estudar todos os dias, com perguntas e pausas, rende mais do que passar uma tarde inteira a reler.' },
    { q: 'É possível estudar para um exame numa semana?', a: 'Dá para preparar o essencial, se escolheres os capítulos que mais saem e fizeres pelo menos um exame antigo com o tempo contado. Não dá para aprofundar tudo.' },
    { q: 'Devo fazer resumos?', a: 'Um resumo ajuda se o escreveres de memória e depois o corrigires. Copiar frases do manual ocupa muito tempo e ensina pouco.' },
  ],
  note: 'Guia geral de estudo. Confirma sempre o programa, as datas e as regras de avaliação da tua cadeira.',
};

const sebenta = {
  slug: 'sebenta-de-200-paginas',
  subject: 'Sebenta de 200 páginas',
  level: 'Qualquer cadeira',
  title: 'Como estudar uma sebenta de 200 páginas | MicroGrind',
  description: 'Como estudar uma sebenta de 200 páginas: quantas páginas por dia, por onde começar, o que fazer em cada bloco e um plano de 3 semanas.',
  h1: 'Como estudar uma sebenta de 200 páginas',
  lede: 'Uma sebenta grande assusta porque parece um bloco só. Este guia mostra como a partir em pedaços, quantas páginas fazer por dia e como não esquecer o início quando chegas ao fim.',
  answer: {
    h2: 'A resposta curta',
    text: 'Não a leias de seguida do princípio ao fim. Começa pelo índice, divide-a em blocos de 10 a 15 páginas e faz um ou dois por dia. Em cada bloco, lê uma vez, fecha a sebenta e responde a perguntas. A 15 páginas por dia, 200 páginas levam 14 dias. Junta uma semana para rever e fazer exames antigos.',
  },
  sections: [
    {
      id: 'paginas-por-dia',
      h2: 'Quantas páginas por dia?',
      blocks: [
        { p: 'Escolhe o ritmo pelo tempo que tens até ao exame e deixa sempre alguns dias no fim para rever.' },
        {
          table: {
            caption: 'Dias necessários para estudar 200 páginas, conforme as páginas por dia',
            headers: ['Páginas por dia', 'Dias para 200 páginas', 'Com mais 7 dias de revisão'],
            rows: [
              ['10', '20 dias', '27 dias'],
              ['15', '14 dias', '21 dias'],
              ['20', '10 dias', '17 dias'],
              ['30', '7 dias', '14 dias'],
            ],
          },
        },
        { p: 'Dez páginas de Direito ou de Anatomia não são iguais a dez páginas com gráficos e exemplos. Cronometra o primeiro bloco e acerta o ritmo a partir daí.' },
      ],
    },
    {
      id: 'primeira-hora',
      h2: 'A primeira hora: não leias, organiza',
      blocks: [
        {
          steps: [
            ['Lê o índice', 'Vê quantos capítulos há e como se seguem. Se não houver índice, faz um com os títulos.'],
            ['Cruza com o programa', 'Marca o que sai no exame e risca o que não sai. É raro saírem as 200 páginas.'],
            ['Vê um exame antigo', 'Assinala os capítulos de onde vêm mais perguntas. São os primeiros a estudar.'],
            ['Divide em blocos', 'Blocos de 10 a 15 páginas que acabem no fim de um tema, e não a meio.'],
            ['Põe datas', 'Um bloco, um dia. Deixa um dia livre por semana para atrasos.'],
          ],
        },
      ],
    },
    {
      id: 'cada-bloco',
      h2: 'O que fazer em cada bloco',
      blocks: [
        {
          list: [
            'Lê uma vez, com atenção, e escreve à margem a pergunta a que cada parte responde.',
            'Fecha a sebenta e responde às tuas perguntas, em voz alta ou por escrito.',
            'Abre, corrige e marca só o que falhaste. É isso que vais rever.',
            'No dia seguinte, antes do bloco novo, responde outra vez às perguntas do anterior.',
          ],
        },
        { p: `Este método parece mais lento do que ler e sublinhar, mas testares-te e espaçares o estudo foram as técnicas mais eficazes [na comparação de John Dunlosky e colegas](${RESEARCH}), em inglês.` },
      ],
    },
    {
      id: 'plano-3-semanas',
      h2: 'Plano de 3 semanas para 200 páginas',
      blocks: [
        {
          plan: [
            ['Dia 1', 'A primeira hora de organização e o primeiro bloco, com o tempo cronometrado.'],
            ['Dias 2 a 7', 'Um bloco de 15 páginas por dia. Começa cada dia com as perguntas do dia anterior.'],
            ['Dias 8 a 14', 'O resto dos blocos. A meio da semana, revê as perguntas falhadas da primeira.'],
            ['Dias 15 a 18', 'Só perguntas: um quarto da sebenta por dia, sem reler o que já sabes.'],
            ['Dias 19 a 21', 'Exames antigos com o tempo contado e revisão dos temas em que perdeste pontos.'],
          ],
        },
      ],
    },
    {
      id: 'microgrind',
      h2: 'Fazer isto com a MicroGrind',
      blocks: [
        { p: 'A MicroGrind é a app de estudo que faz este site, e parte deste trabalho é o que ela faz por ti. Carregas a sebenta em PDF ou Word e ela monta o [mapa da matéria](/mapa-da-materia/): a sebenta inteira em capítulos e lições. Depois estudas lição a lição, com perguntas e flashcards tirados do teu documento, e tiras dúvidas com o [tutor IA](/tutor-ia/). [Vê como funciona com a sebenta](/estudar-sebenta/).' },
        { p: `Quanto gasta: sem as lições (só os capítulos e a lista das lições), o mapa de 200 páginas usa cerca de ${INDEX_200} créditos de IA. Com todas as lições feitas, usa cerca de ${MAP_200}, mais do que os ${credits(PLAN_FACTS.ultra.credits)} de um mês do Ultra, o maior plano. Por isso não geras tudo no início: escolhes as lições dos temas que mais saem ou que não percebeste, uma a uma ou um capítulo inteiro.` },
        { p: `O mês grátis (registas um cartão) tem ${credits(PLAN_FACTS.free.credits)} créditos, que dão para ${planMapPagesText('free', 'pt')}: no primeiro documento, os capítulos e a lista das lições não gastam créditos, até cerca de ${freeIndexPages()} páginas. O Plus tem ${credits(PLAN_FACTS.plus.credits)} por mês, que dão para ${planMapPagesText('plus', 'pt')}. [Ver os planos](/planos/).` },
      ],
    },
  ],
  related: ['exames-da-faculdade', 'apps-para-estudar', 'direito-constitucional', 'anatomia'],
  faqs: [
    { q: 'Quanto tempo demora a estudar 200 páginas?', a: 'A 15 páginas por dia, 14 dias, mais cerca de uma semana para rever. A 20 páginas por dia, 10 dias. Depende da densidade da matéria, por isso cronometra o primeiro bloco.' },
    { q: 'Consigo estudar 200 páginas numa semana?', a: 'São cerca de 30 páginas por dia, sem tempo para rever. Nesse caso, usa os exames antigos para escolher os capítulos que mais saem e estuda bem esses, em vez de leres tudo a correr.' },
    { q: 'Devo resumir a sebenta toda?', a: 'Não. Resumir 200 páginas ocupa os dias de que precisas para treinar. Escreve perguntas em vez de resumos e aponta só o que falhaste.' },
    { q: 'É melhor estudar pela sebenta ou pelo manual?', a: 'A sebenta serve para o essencial e para a ordem das aulas. Usa o manual quando um tema não ficou claro ou quando o professor o indica como leitura obrigatória.' },
  ],
  note: 'Guia geral de estudo. Confirma sempre o programa, a bibliografia e as regras de avaliação da tua cadeira.',
};

const apps = {
  slug: 'apps-para-estudar',
  subject: 'Apps para estudar',
  level: 'Qualquer cadeira',
  title: 'Apps para estudar na faculdade: qual usar | MicroGrind',
  description: 'Apps para estudar na faculdade, por tarefa: estudar pela sebenta, decorar com flashcards, tirar dúvidas, ganhar foco e organizar o horário.',
  h1: 'Apps para estudar na faculdade',
  lede: 'Não há uma app melhor para tudo. Há apps boas para tarefas diferentes. Este guia ajuda-te a escolher pela tarefa e diz também o que cada uma não faz por ti.',
  answer: {
    h2: 'A resposta curta',
    text: 'Para estudar a partir da tua sebenta ou dos slides, com a matéria dividida em capítulos: MicroGrind. Para decorar com flashcards: Anki ou Quizlet. Para fazer perguntas sobre os teus documentos: Gemini Notebook, o antigo NotebookLM. Para te explicarem um tema passo a passo: o modo de estudo do ChatGPT. Para não pegares no telemóvel: Forest. Uma ou duas chegam.',
  },
  sections: [
    {
      id: 'transparencia',
      h2: 'Quem escreve isto',
      blocks: [
        { p: 'Este guia é da MicroGrind, uma das apps da lista. Por isso dizemos para que serve cada uma, incluindo quando outra app é melhor escolha do que a nossa. O que dizemos das outras vem das páginas oficiais delas, vistas a 29 de dezembro de 2026.' },
      ],
    },
    {
      id: 'por-tarefa',
      h2: 'Que app usar para cada tarefa',
      blocks: [
        {
          table: {
            caption: 'Apps para estudar na faculdade, por tarefa',
            headers: ['O que precisas de fazer', 'App', 'Tem em conta'],
            rows: [
              ['Estudar uma cadeira inteira a partir da sebenta ou dos slides', 'MicroGrind', 'Precisas de ter o material da cadeira para carregar'],
              ['Decorar muitos termos durante meses', 'Anki', 'Crias os cartões ou descarregas os de outras pessoas'],
              ['Treinar com flashcards rapidamente', 'Quizlet', 'Confirma os cartões feitos por outros antes de os decorares'],
              ['Fazer perguntas sobre vários documentos', 'Gemini Notebook', 'Responde com base no que carregas: se faltar matéria, falta na resposta'],
              ['Perceber um tema passo a passo', 'ChatGPT, no modo de estudo', 'Pode errar: confirma na bibliografia da cadeira'],
              ['Estudar sem pegar no telemóvel', 'Forest', 'Ajuda no foco, não na matéria'],
            ],
          },
        },
      ],
    },
    {
      id: 'uma-a-uma',
      h2: 'Uma a uma',
      blocks: [
        {
          steps: [
            ['MicroGrind', 'Carregas a sebenta, o manual ou os slides e a app monta o mapa da matéria: capítulos, lições, conceitos e como se ligam. Depois estudas a cadeira inteira com lições, um [tutor IA](/tutor-ia/) que responde a partir do teu material, flashcards com revisão espaçada e [simulações de exame](/simulacao-de-exame/). Está em português de Portugal e tem um mês grátis, com um cartão registado. Não é a escolha certa se só queres fazer cartões à mão.'],
            ['Anki', 'Flashcards com revisão espaçada: dizes se te lembraste e a app marca a próxima revisão. É grátis no computador e no Android. Muito forte para vocabulário e anatomia. Dá trabalho a preparar.'],
            ['Quizlet', 'Flashcards fáceis de criar e muitos conjuntos já feitos por outras pessoas. Bom para começar depressa. No site, também tem revisão espaçada. Algumas funções são pagas.'],
            ['Gemini Notebook', 'O antigo NotebookLM, da Google. Carregas documentos e fazes perguntas sobre eles, e também cria flashcards e quizzes. Bom para trabalhos com muitas fontes.'],
            ['ChatGPT, no modo de estudo', 'Em vez de dar logo a resposta, faz-te perguntas e explica por passos. Bom para desbloquear uma dúvida. Quem organiza a matéria da cadeira continuas a ser tu.'],
            ['Forest', 'Plantas uma árvore virtual que cresce enquanto não mexes no telemóvel. Simples e útil para quem se distrai.'],
          ],
        },
        { p: 'Queres ver funcionalidades e preços lado a lado? Está na [página de comparação](/comparar/).' },
      ],
    },
    {
      id: 'como-escolher',
      h2: 'Como escolher em 5 minutos',
      blocks: [
        {
          steps: [
            ['Começa pelo problema', 'Falta-te perceber, decorar, organizar ou começar? Escolhe a app para esse problema, e só esse.'],
            ['Experimenta com matéria a sério', 'Usa um capítulo que tens mesmo de estudar esta semana, e não o exemplo da app.'],
            ['Vê se te faz responder', 'Uma app que só resume deixa-te a reler. Procura uma que te faça perguntas.'],
            ['Decide ao fim de uma semana', 'Se não a abriste três vezes, não é para ti. Mudar de app a meio dos exames sai caro.'],
          ],
        },
      ],
    },
    {
      id: 'ia-com-cabeca',
      h2: 'Usar IA para estudar sem te enganares',
      blocks: [
        {
          list: [
            'A IA pode errar com confiança. Confirma definições, artigos de lei e fórmulas no material da cadeira.',
            'Pede perguntas em vez de respostas: aprendes mais a tentar do que a ler.',
            'Em trabalhos que contam para nota, segue as regras da tua faculdade sobre IA.',
            'Não carregues dados pessoais de outras pessoas nem material que não possas partilhar.',
          ],
        },
      ],
    },
    {
      id: 'fontes',
      h2: 'Páginas oficiais',
      blocks: [
        { p: '[Anki](https://apps.ankiweb.net/), [Quizlet](https://quizlet.com/), [Gemini Notebook](https://edu.google.com/ai-notebooklm/), [modo de estudo do ChatGPT](https://help.openai.com/en/articles/11780217) e [Forest](https://www.forestapp.cc/). Estas apps mudam depressa: confirma lá as funções e os preços.' },
      ],
    },
  ],
  related: ['exames-da-faculdade', 'sebenta-de-200-paginas', 'anatomia', 'economia'],
  faqs: [
    { q: 'Qual é a melhor app para estudar na faculdade?', a: 'Depende da tarefa. Para estudar uma cadeira a partir da tua sebenta ou slides, a MicroGrind. Para decorar com flashcards durante meses, o Anki. Para fazer perguntas sobre documentos, o Gemini Notebook. Para foco, o Forest.' },
    { q: 'Há apps para estudar grátis?', a: 'Sim. O Anki é grátis no computador e no Android, o Gemini Notebook e o ChatGPT têm versões grátis e a MicroGrind tem um mês grátis, com um cartão registado. As versões grátis costumam ter limites de utilização.' },
    { q: 'Que app faz perguntas a partir dos meus apontamentos?', a: 'A MicroGrind cria perguntas, flashcards e lições a partir da sebenta, dos slides ou dos apontamentos que carregas. O Gemini Notebook e o modo de estudo do ChatGPT também fazem perguntas sobre ficheiros carregados.' },
    { q: 'Posso usar mais do que uma app?', a: 'Sim, desde que cada uma tenha a sua função. Uma app para a matéria e outra para o foco costuma chegar. Com mais do que isso, passas mais tempo a gerir apps do que a estudar.' },
  ],
  note: 'As marcas referidas pertencem aos respetivos donos e não têm ligação à MicroGrind.',
};

export const generalGuides = [exames, sebenta, apps];

export const GENERAL_GROUP = { id: 'geral', label: 'Para qualquer cadeira' };
