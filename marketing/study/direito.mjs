/**
 * "Como estudar X" guides — Direito.
 * Schema in study/index.mjs.
 */

export const penal = {
  slug: 'direito-penal',
  subject: 'Direito Penal',
  level: 'Ensino superior',
  title: 'Como estudar Direito Penal: plano de 4 semanas | MicroGrind',
  description: 'Como estudar Direito Penal para o exame: matérias pela ordem certa, plano de 4 semanas, erros comuns e um mini-teste de teoria do crime.',
  h1: 'Como estudar Direito Penal',
  lede: 'Um guia prático para preparar o exame de Direito Penal: o que estudar primeiro, como treinar hipóteses práticas e um mini-teste para veres onde estás.',
  topics: [
    ['Princípios e lei penal', 'Legalidade, aplicação da lei no tempo e no espaço (arts. 1.º a 7.º do CP). É a base de tudo o resto.'],
    ['Estrutura do crime', 'Ação, tipicidade, ilicitude, culpa e punibilidade: a ordem pela qual resolves qualquer caso.'],
    ['Tipo objetivo e imputação', 'Resultado, nexo causal e imputação objetiva (art. 10.º), incluindo crimes por omissão.'],
    ['Dolo, negligência e erro', 'Formas de dolo (art. 14.º), negligência (art. 15.º) e erro sobre o tipo e sobre a ilicitude (arts. 16.º e 17.º).'],
    ['Causas de justificação', 'Legítima defesa, direito de necessidade, conflito de deveres e consentimento (arts. 31.º a 39.º).'],
    ['Culpa e desculpa', 'Imputabilidade (arts. 19.º e 20.º), estado de necessidade desculpante e excesso de legítima defesa.'],
    ['Tentativa e comparticipação', 'Atos preparatórios, tentativa e desistência (arts. 21.º a 25.º), autoria e cumplicidade (arts. 26.º e 27.º).'],
  ],
  plan: [
    ['Semana 1', 'Princípios, lei penal e estrutura do crime. Faz um esquema de uma página com os degraus da análise e os artigos de cada um.'],
    ['Semana 2', 'Tipo objetivo, imputação e dolo/negligência. Resolve 3 a 4 hipóteses curtas focadas só no tipo.'],
    ['Semana 3', 'Causas de justificação, culpa e erro. Treina as distinções que mais caem (ver erros comuns abaixo).'],
    ['Semana 4', 'Tentativa e comparticipação, e depois exames antigos completos com tempo contado. Revê só o que falhaste.'],
  ],
  method: [
    'Estuda sempre com o Código Penal aberto. Para cada figura, escreve os requisitos em lista e o artigo ao lado: nas hipóteses práticas, cada requisito é um parágrafo da resposta.',
    'Resolve hipóteses desde a primeira semana. Ler doutrina sem treinar a aplicação dá a sensação de que sabes a matéria, mas no exame o que conta é percorrer os degraus do crime por ordem e fundamentar cada passo.',
    'Faz perguntas a ti próprio em vez de reler: "Que diferença há entre dolo eventual e negligência consciente?" Se não consegues responder sem olhar, a matéria ainda não está consolidada.',
  ],
  mistakes: [
    'Saltar degraus: discutir a culpa antes de verificar se o facto é ilícito.',
    'Confundir dolo eventual com negligência consciente, ou direito de necessidade (art. 34.º) com estado de necessidade desculpante (art. 35.º).',
    'Citar artigos sem aplicar os requisitos aos factos concretos da hipótese.',
    'Esquecer a desistência na tentativa ou a posição de garante nos crimes por omissão.',
  ],
  quiz: {
    mode: 'quiz',
    seed: 'direito-penal-teoria-do-crime',
    items: [
      { q: 'Qual é a finalidade do princípio da legalidade criminal?', right: 'Garantir que só é punido o facto descrito e declarado passível de pena por lei anterior à sua prática', wrong: ['Permitir ao juiz punir, por analogia, condutas graves que a lei não prevê', 'Assegurar que se aplica sempre a pena máxima prevista para o crime', 'Dispensar a prova da culpa quando o facto é ilícito'], why: 'Art. 1.º do Código Penal e art. 29.º da Constituição: nullum crimen, nulla poena sine lege. A lei tem de ser prévia, escrita e certa, e é proibida a analogia para qualificar um facto como crime (art. 1.º, n.º 3).' },
      { q: 'Na construção dogmática dominante, o crime é um facto:', right: 'Típico, ilícito, culposo e punível', wrong: ['Imoral e praticado com intenção', 'Que causa um dano a outra pessoa, seja qual for a lei', 'Previsto em regulamento administrativo e punido com coima'], why: 'A análise faz-se por degraus: primeiro a tipicidade (o facto corresponde a um tipo legal), depois a ilicitude (não há causa de justificação), a culpa (o agente é censurável) e, por fim, a punibilidade.' },
      { q: 'Há dolo eventual quando o agente:', right: 'Representa a realização do facto como consequência possível da sua conduta e atua conformando-se com ela', wrong: ['Atua com a intenção direta de realizar o facto', 'Representa a realização do facto como consequência necessária da conduta', 'Nem sequer chega a representar a possibilidade de realizar o facto'], why: 'Art. 14.º, n.º 3, do CP. A intenção direta é dolo direto (n.º 1) e a consequência necessária é dolo necessário (n.º 2). Não representar a possibilidade é negligência inconsciente.' },
      { q: 'O que distingue a negligência consciente do dolo eventual?', right: 'Na negligência consciente o agente representa o facto como possível, mas atua sem se conformar com essa realização', wrong: ['Na negligência consciente o agente não representa o facto como possível', 'A negligência consciente exige intenção de causar o resultado', 'A lei não distingue as duas figuras'], why: 'Art. 15.º, alínea a), do CP. Em ambas há representação da possibilidade; a diferença está na conformação: quem se conforma age com dolo eventual, quem confia que o facto não se realiza age com negligência consciente.' },
      { q: 'A legítima defesa pressupõe uma agressão:', right: 'Atual e ilícita de interesses juridicamente protegidos do agente ou de terceiro', wrong: ['Futura, mas provável', 'Já consumada e terminada', 'Lícita, mas sentida como injusta'], why: 'Art. 32.º do CP: o facto praticado como meio necessário para repelir a agressão atual e ilícita é justificado. Uma agressão já terminada ou apenas futura não abre a legítima defesa.' },
    ],
  },
  related: ['direito-constitucional', 'direito-civil'],
  faqs: [
    { q: 'Quanto tempo preciso para estudar Direito Penal?', a: 'Para a parte geral, conta com cerca de 4 semanas de estudo regular, com hipóteses práticas desde o início. Se a cadeira incluir a parte especial (crimes em espécie), acrescenta 1 a 2 semanas.' },
    { q: 'Como resolver uma hipótese prática de Direito Penal?', a: 'Identifica cada agente e cada facto, e para cada um percorre os degraus por ordem: ação, tipicidade (objetiva e subjetiva), ilicitude, culpa e punibilidade. Em cada degrau, cita o artigo e aplica os requisitos aos factos.' },
    { q: 'A MicroGrind cria casos práticos de Direito Penal?', a: 'Sim, nas simulações de exame com IA dos planos pagos. Carregas a sebenta, pedes casos práticos e a app cria hipóteses com perguntas de desenvolvimento, a partir do teu material. A IA corrige o que escreves, com pontos por cada elemento e a explicação do que faltou. Se carregares um exame do professor, em PDF ou Word, a simulação segue os grupos e as cotações dele. Confirma sempre os artigos no Código.' },
    { q: 'Que livros devo usar?', a: 'Os manuais indicados pelo regente da tua cadeira. Usa-os em conjunto com o Código Penal anotado e com os exames dos anos anteriores da tua faculdade.' },
  ],
};

export const constitucional = {
  slug: 'direito-constitucional',
  subject: 'Direito Constitucional',
  level: 'Ensino superior',
  title: 'Como estudar Direito Constitucional | MicroGrind',
  description: 'Como estudar Direito Constitucional: matérias pela ordem certa, plano de 4 semanas, erros comuns no exame e mini-teste de direitos fundamentais.',
  h1: 'Como estudar Direito Constitucional',
  lede: 'O que estudar, por que ordem e como treinar para o exame de Direito Constitucional, com um mini-teste sobre direitos fundamentais.',
  topics: [
    ['Constituição e poder constituinte', 'Conceito de Constituição, poder constituinte e revisão constitucional (arts. 284.º a 289.º da CRP).'],
    ['Princípios fundamentais', 'Estado de direito democrático, separação de poderes, soberania popular e unidade do Estado.'],
    ['Direitos fundamentais', 'Regime geral e regime dos direitos, liberdades e garantias (arts. 12.º a 23.º), com destaque para os arts. 18.º e 19.º.'],
    ['Organização do poder político', 'Presidente da República, Assembleia da República, Governo e tribunais: composição, competências e relações entre órgãos.'],
    ['Atos normativos', 'Leis, decretos-leis e decretos legislativos regionais; reserva absoluta e relativa da AR (arts. 164.º e 165.º).'],
    ['Fiscalização da constitucionalidade', 'Preventiva, sucessiva abstrata, concreta e por omissão: legitimidade, prazos e efeitos (arts. 277.º a 283.º).'],
  ],
  plan: [
    ['Semana 1', 'Constituição, princípios fundamentais e leitura atenta dos arts. 1.º a 23.º da CRP.'],
    ['Semana 2', 'Direitos fundamentais: regime, restrições e suspensão. Treina o teste de proporcionalidade em casos curtos.'],
    ['Semana 3', 'Órgãos de soberania e atos normativos. Faz uma tabela de competências e de reservas da Assembleia.'],
    ['Semana 4', 'Fiscalização da constitucionalidade e exames antigos com tempo contado.'],
  ],
  method: [
    'Lê a Constituição, não só os resumos. Muitas perguntas de escolha múltipla dependem de uma palavra do artigo ("em caso algum", "só nos casos expressamente previstos").',
    'Organiza as competências em tabelas comparativas: quem pode fazer o quê, com que maioria, com que prazo. São matérias de memória que ficam muito mais fáceis lado a lado.',
    'Nos casos práticos sobre restrições de direitos, segue sempre o mesmo guião: autorização constitucional, lei geral e abstrata, não retroatividade, proporcionalidade e conteúdo essencial.',
  ],
  mistakes: [
    'Confundir restrição (art. 18.º) com suspensão (art. 19.º) de direitos.',
    'Trocar a legitimidade na fiscalização preventiva e na sucessiva abstrata.',
    'Esquecer que a reserva relativa da Assembleia admite autorização legislativa ao Governo e a absoluta não.',
    'Responder com doutrina geral sem citar o artigo da CRP aplicável.',
  ],
  quiz: {
    mode: 'quiz',
    seed: 'direito-constitucional-direitos-fundamentais',
    items: [
      { q: 'Segundo o art. 18.º, n.º 1, da CRP, os preceitos sobre direitos, liberdades e garantias:', right: 'São diretamente aplicáveis e vinculam as entidades públicas e privadas', wrong: ['Só se aplicam depois de regulamentados por lei', 'Vinculam apenas o Estado', 'São normas programáticas sem eficácia imediata'], why: 'A aplicabilidade direta e a vinculação de entidades públicas e privadas são as duas marcas do regime específico dos DLG.' },
      { q: 'Que princípio exige que a restrição de um direito fundamental seja adequada, necessária e proporcional em sentido estrito?', right: 'Princípio da proporcionalidade (proibição do excesso)', wrong: ['Princípio da universalidade', 'Princípio da separação de poderes', 'Princípio da tipicidade'], why: 'Decorre do art. 18.º, n.º 2, da CRP: as restrições limitam-se ao necessário para salvaguardar outros direitos ou interesses constitucionalmente protegidos.' },
      { q: 'As leis restritivas de direitos, liberdades e garantias não podem:', right: 'Ter efeito retroativo', wrong: ['Ter carácter geral', 'Ser aprovadas pela Assembleia da República', 'Ter carácter abstrato'], why: 'Art. 18.º, n.º 3, da CRP: as leis restritivas têm de revestir carácter geral e abstrato, não podem ter efeito retroativo nem diminuir o conteúdo essencial dos preceitos constitucionais.' },
      { q: 'O exercício dos direitos, liberdades e garantias só pode ser suspenso:', right: 'Em estado de sítio ou de estado de emergência, declarados nos termos da Constituição', wrong: ['Por decisão do Governo em caso de crise económica', 'Por lei ordinária aprovada por maioria simples', 'Por decisão de qualquer tribunal'], why: 'Art. 19.º, n.º 1, da CRP. A declaração cabe ao Presidente da República, ouvido o Governo e com autorização da Assembleia da República (art. 138.º).' },
      { q: 'Qual destes direitos não pode, em caso algum, ser afetado pela declaração do estado de sítio?', right: 'O direito à vida', wrong: ['A liberdade de deslocação', 'O direito de reunião', 'A inviolabilidade do domicílio'], why: 'Art. 19.º, n.º 6, da CRP: a declaração nunca pode afetar, entre outros, os direitos à vida, à integridade pessoal, à identidade pessoal, a não retroatividade da lei criminal, o direito de defesa dos arguidos e a liberdade de consciência e de religião.' },
    ],
  },
  related: ['direito-penal', 'direito-civil'],
  faqs: [
    { q: 'Por onde começo a estudar Direito Constitucional?', a: 'Pelos princípios fundamentais e pelos direitos fundamentais (arts. 1.º a 23.º da CRP). Dão o vocabulário e a lógica que depois usas na organização do poder político e na fiscalização.' },
    { q: 'É preciso decorar a Constituição?', a: 'Não toda. Mas deves saber localizar rapidamente os artigos centrais (18.º, 19.º, 164.º, 165.º, 277.º a 283.º) e conhecer as palavras exatas das normas que mais caem.' },
    { q: 'A MicroGrind cria casos práticos de Direito Constitucional?', a: 'Sim, nas simulações de exame com IA dos planos pagos. Carregas a sebenta, pedes casos práticos e a app cria hipóteses com perguntas de desenvolvimento, a partir do teu material. A IA corrige o que escreves, com pontos por cada elemento e a explicação do que faltou. Se carregares um exame do professor, em PDF ou Word, a simulação segue os grupos e as cotações dele. Confirma sempre os artigos na Constituição.' },
    { q: 'Como estudar a fiscalização da constitucionalidade?', a: 'Com uma tabela por tipo de fiscalização: quem pede, sobre que atos, em que prazo, quem decide e com que efeitos. Depois treina com casos práticos.' },
  ],
};

export const civil = {
  slug: 'direito-civil',
  subject: 'Teoria Geral do Direito Civil',
  level: 'Ensino superior',
  title: 'Como estudar Direito Civil (Teoria Geral) | MicroGrind',
  description: 'Como estudar Teoria Geral do Direito Civil: matérias pela ordem certa, plano de 4 semanas, erros comuns e mini-teste sobre invalidades e vícios.',
  h1: 'Como estudar Direito Civil',
  lede: 'Um guia para a Teoria Geral do Direito Civil, a cadeira que dá a base a todo o Direito Privado, com um plano de estudo e um mini-teste.',
  topics: [
    ['Relação jurídica', 'Sujeitos, objeto, facto jurídico e garantia: a estrutura que organiza toda a cadeira.'],
    ['Pessoas singulares', 'Personalidade jurídica (art. 66.º CC), capacidade de gozo e de exercício, menoridade e maior acompanhado.'],
    ['Pessoas coletivas', 'Associações, fundações e sociedades: personalidade, capacidade e órgãos.'],
    ['Negócio jurídico', 'Declaração negocial, interpretação (arts. 236.º a 238.º), forma (arts. 219.º e 220.º) e conteúdo.'],
    ['Vícios da vontade e divergências', 'Simulação, reserva mental, erro, dolo e coação (arts. 240.º a 257.º).'],
    ['Invalidades', 'Nulidade e anulabilidade, confirmação, redução e conversão (arts. 285.º a 294.º).'],
    ['Tempo e relações jurídicas', 'Prescrição e caducidade (arts. 296.º a 333.º).'],
  ],
  plan: [
    ['Semana 1', 'Relação jurídica, personalidade e capacidade. Resume os regimes da menoridade e do maior acompanhado.'],
    ['Semana 2', 'Negócio jurídico: declaração, interpretação, forma e conteúdo. Treina interpretação com casos curtos.'],
    ['Semana 3', 'Vícios da vontade e invalidades. Faz a tabela nulidade vs anulabilidade e liga cada vício ao seu regime.'],
    ['Semana 4', 'Prescrição e caducidade, pessoas coletivas e exames antigos completos.'],
  ],
  method: [
    'Constrói um mapa da cadeira a partir da relação jurídica: cada capítulo responde a uma das suas peças. Isto ajuda a perceber onde encaixa cada artigo.',
    'Faz tabelas comparativas para as figuras parecidas: simulação vs reserva mental, erro vs dolo, nulidade vs anulabilidade, prescrição vs caducidade.',
    'Nas hipóteses, identifica primeiro o problema (há divergência entre vontade e declaração? há um vício?) e só depois procura o artigo. É assim que se chega à consequência jurídica certa.',
  ],
  mistakes: [
    'Dizer que um negócio é "inválido" sem precisar se é nulo ou anulável.',
    'Confundir simulação (acordo para enganar terceiros) com reserva mental (sem acordo).',
    'Esquecer prazos e legitimidade quando se fala de anulabilidade.',
    'Confundir capacidade de gozo com capacidade de exercício.',
  ],
  quiz: {
    mode: 'quiz',
    seed: 'direito-civil-teoria-geral',
    items: [
      { q: 'Em que momento se adquire a personalidade jurídica?', right: 'No momento do nascimento completo e com vida', wrong: ['No momento da conceção', 'Com o registo do nascimento', 'Aos 18 anos'], why: 'Art. 66.º, n.º 1, do Código Civil. Os direitos que a lei reconhece aos nascituros dependem do seu nascimento (n.º 2).' },
      { q: 'Em que idade se atinge a maioridade?', right: '18 anos', wrong: ['16 anos', '21 anos', '14 anos'], why: 'Art. 130.º do CC: aos 18 anos a pessoa fica habilitada a reger a sua pessoa e a dispor dos seus bens.' },
      { q: 'Em regra, os negócios jurídicos celebrados por menores são:', right: 'Anuláveis', wrong: ['Nulos', 'Inexistentes', 'Plenamente válidos'], why: 'Art. 125.º do CC. A anulabilidade pode ser arguida, por exemplo, pelo progenitor ou pelo próprio menor dentro dos prazos legais. Há exceções no art. 127.º (atos da vida corrente, por exemplo).' },
      { q: 'A nulidade:', right: 'É invocável a todo o tempo por qualquer interessado e pode ser declarada oficiosamente pelo tribunal', wrong: ['Só pode ser invocada pela pessoa protegida, no prazo de um ano', 'Sana-se automaticamente ao fim de cinco anos', 'Só pode ser declarada a pedido do Ministério Público'], why: 'Art. 286.º do CC. É o regime oposto ao da anulabilidade (art. 287.º).' },
      { q: 'A anulabilidade, em regra, deve ser arguida:', right: 'Dentro do ano subsequente à cessação do vício que lhe serve de fundamento', wrong: ['A todo o tempo', 'No prazo de 20 anos', 'Nos 30 dias seguintes à celebração do negócio'], why: 'Art. 287.º, n.º 1, do CC. Só têm legitimidade as pessoas em cujo interesse a lei estabelece a anulabilidade.' },
    ],
  },
  related: ['direito-penal', 'direito-constitucional'],
  faqs: [
    { q: 'Teoria Geral do Direito Civil é difícil?', a: 'É uma cadeira extensa e muito conceptual, mas lógica. Com tabelas comparativas e treino de hipóteses desde cedo, torna-se muito mais previsível.' },
    { q: 'Que artigos do Código Civil devo dominar?', a: 'Os da personalidade e capacidade (66.º e seguintes, 122.º e seguintes), do negócio jurídico (217.º a 294.º) e da prescrição e caducidade (296.º a 333.º).' },
    { q: 'A MicroGrind cria casos práticos de Direito Civil?', a: 'Sim, nas simulações de exame com IA dos planos pagos. Carregas a sebenta, pedes casos práticos e a app cria hipóteses com perguntas de desenvolvimento, a partir do teu material. A IA corrige o que escreves, com pontos por cada elemento e a explicação do que faltou. Se carregares um exame do professor, em PDF ou Word, a simulação segue os grupos e as cotações dele. Confirma sempre os artigos no Código.' },
    { q: 'Como estudar os vícios da vontade?', a: 'Para cada vício, fixa a definição, os requisitos e a consequência. Depois resolve casos em que tens de escolher entre vícios parecidos.' },
  ],
};
