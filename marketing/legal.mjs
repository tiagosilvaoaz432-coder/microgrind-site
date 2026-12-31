/**
 * Privacy policy pages, rendered with the same template as the other content pages.
 * Updated 6 Nov 2026: Google Analytics 4 runs only after cookie consent (lib/ga4.ts + banner in mg.js).
 * Updated 6 Nov 2026: the OpenAI ads pixel (lib/oaiq.ts) loads with the same consent.
 * Updated 21 Nov 2026: the tab keeps the visit's source in sessionStorage (mg-attr) and every page
 * counts one cookieless visit per day and source (mg-attr.js → public.record_web_hit), without consent.
 * Updated 14 Dec 2026 (auditoria da app LEG-03, decisão D36): two separate choices, «Estatística» (GA4,
 * and the visit's source kept in the tab) and «Publicidade» (the OpenAI ads pixel); changing a choice
 * deletes what the old one allowed and reloads the page. The cookieless counter stays without consent.
 * Updated 19 Dec 2026: the ads pixel runs on this site only, no longer in the web app (its «automatic advanced
 * matching» hashes the email typed in a form and cannot be turned off; this site asks for no personal data), and
 * refusing «Publicidade» deletes its cookies.
 * The same day it names the controller (auditoria da app LEG-02). The tax number and the address stay out of this public
 * repository: the app's Terms show them, and the page links there.
 * Updated 24 Dec 2026 (auditoria da app CON-205): it says that what the app keeps (the Agenda too) is in the app's own policy.
 * Keep this text in line with what the site actually does.
 */
const UPDATED = {
  pt: '<p class="updated">Atualizado a <time datetime="2026-12-31">31 de dezembro de 2026</time>.</p>',
  en: '<p class="updated">Last updated <time datetime="2026-12-31">31 December 2026</time>.</p>',
};

const mail = { href: 'mailto:ola@microgrind.app', text: 'ola@microgrind.app' };
const appTerms = {
  pt: { href: '/app/legal/terms', text: 'Termos da app' },
  en: { href: '/app/legal/terms', text: 'app’s Terms' },
};
const appPrivacy = {
  pt: { href: '/app/legal/privacy', text: 'Política de Privacidade da app' },
  en: { href: '/app/legal/privacy', text: 'app’s Privacy Policy' },
};
const cnpd = { href: 'https://www.cnpd.pt/', text: 'cnpd.pt' };
const openaiPrivacy = { href: 'https://openai.com/policies/privacy-policy/', text: 'openai.com/policies/privacy-policy' };
const googlePrivacy = { href: 'https://policies.google.com/privacy', text: 'policies.google.com/privacy' };

export const legalPages = [
  {
    kind: 'legal',
    id: 'privacidade',
    locale: 'pt',
    path: '/privacidade/',
    ptPath: '/privacidade/',
    enPath: '/en/privacy/',
    title: 'MicroGrind — Política de privacidade e cookies',
    description: 'Como o site da MicroGrind trata os teus dados: Google Analytics só com consentimento, cookies e os teus direitos.',
    kicker: 'Privacidade',
    h1: 'Política de privacidade e cookies',
    lede: 'Esta política aplica-se ao site microgrind.app e à app web em microgrind.app/app.',
    updatedHtml: UPDATED.pt,
    blocks: [
      { type: 'h2', text: 'Quem é responsável' },
      { type: 'p', text: 'O responsável pelo tratamento dos dados deste site é Tiago Berthault Silva, que presta o serviço MicroGrind.' },
      { type: 'p', parts: [{ text: 'O NIF e a morada estão nos ' }, appTerms.pt, { text: '.' }] },
      { type: 'p', parts: [{ text: 'Contacto: ' }, mail] },
      { type: 'h2', text: 'O que recolhemos' },
      { type: 'p', text: 'O site não pede o teu email nem cria conta. Para usar a app, abres a app web ou instalas a app no telemóvel.' },
      { type: 'p', parts: [{ text: 'O que a app guarda depois de criares conta (conta, materiais, Agenda, tutor, pagamentos e o resto) está na ' }, appPrivacy.pt, { text: '.' }] },
      {
        type: 'p',
        text: 'O aviso de cookies tem «Aceitar» e «Recusar». «Aceitar» ativa as duas escolhas, «Estatística» e «Publicidade»; «Recusar» não ativa nenhuma. Também podes permitir só uma delas, em «Cookies», no rodapé do site.',
      },
      {
        type: 'p',
        text: 'Se escolheres «Estatística», usamos o Google Analytics 4 para medir como o site e a app web são usados: páginas vistas, origem da visita, tipo de dispositivo e browser, e país ou região aproximados. Os dados são agregados e não os usamos para te identificar.',
      },
      {
        type: 'p',
        text: 'Se escolheres «Publicidade», carregamos o pixel de medição de anúncios da OpenAI (ChatGPT Ads). Serve para saber se os nossos anúncios no ChatGPT funcionam: regista quando abres a app web a partir do site. Envia à OpenAI esse evento, um identificador aleatório do evento e dados técnicos da visita (página, browser, endereço IP). Funciona só neste site. A app web, onde crias a conta e entras nela, não o carrega, por isso ele não recebe o teu email, o teu nome nem o identificador da tua conta.',
      },
      { type: 'p', text: 'Não vendemos dados e não os passamos a outras empresas para marketing.' },
      { type: 'h2', text: 'Cookies' },
      {
        type: 'list',
        ordered: false,
        items: [
          [
            { strong: true, text: 'Necessários.' },
            { text: ' Guardamos no teu browser as tuas escolhas sobre cookies (mg-consent e mg-consent-ads) e se fechaste o aviso para instalar a app. Contamos visitas por dia e por origem (por exemplo chatgpt), sem cookies, sem identificadores e sem o endereço IP; para não contar a mesma página duas vezes, o separador guarda a hora a que ela abriu. Nada disto te identifica e não precisa de consentimento.' },
          ],
          [
            { strong: true, text: 'Estatística (Google Analytics).' },
            { text: ' Os cookies _ga e _ga_* só são criados depois de escolheres «Estatística». Duram até 2 anos. Antes disso, o site não carrega nenhum script da Google. Com a mesma escolha, guardamos no separador a origem da visita (por exemplo chatgpt), só o domínio de onde vieste e a página de entrada, até fechares o separador, para saber de onde veio um registo.' },
          ],
          [
            { strong: true, text: 'Publicidade (pixel da OpenAI).' },
            { text: ' O pixel dos anúncios no ChatGPT só é carregado depois de escolheres «Publicidade». Antes disso, o site não carrega nenhum script da OpenAI. Cria dois cookies: __oppref, com a referência do anúncio em que clicaste (30 dias), e __obref, com uma referência aleatória do teu browser (365 dias).' },
          ],
        ],
      },
      { type: 'p', text: 'Podes mudar as tuas escolhas a qualquer momento em «Cookies», no rodapé do site, ou em Definições → Preferências de cookies, na app web. Se retirares «Estatística», apagamos os cookies de análise que existam e a origem da visita guardada no separador. Se retirares «Publicidade», apagamos os cookies do pixel. Se retirares uma escolha cujo script já estava a funcionar, a página volta a carregar para o parar.' },
      { type: 'h2', text: 'Base legal, Google e OpenAI' },
      { type: 'p', text: 'Usamos o Google Analytics e o pixel de anúncios com base no teu consentimento (artigo 6.º, n.º 1, alínea a) do RGPD), que podes dar só para um deles. Podes retirá-lo quando quiseres, sem afetar o que foi feito antes.' },
      {
        type: 'p',
        parts: [
          { text: 'O Google Analytics é fornecido pela Google Ireland Limited. A Google pode tratar dados fora da União Europeia, ao abrigo do EU-U.S. Data Privacy Framework e de cláusulas contratuais-tipo. Mais informação em ' },
          googlePrivacy,
          { text: '.' },
        ],
      },
      {
        type: 'p',
        parts: [
          { text: 'O pixel de anúncios é fornecido pela OpenAI Ireland Limited, que trata estes dados como responsável independente e pode transferi-los para fora da União Europeia com um mecanismo de transferência válido. Mais informação em ' },
          openaiPrivacy,
          { text: '.' },
        ],
      },
      { type: 'h2', text: 'Os teus direitos' },
      {
        type: 'p',
        parts: [
          { text: 'Podes pedir acesso, retificação ou apagamento dos teus dados, opor-te ao tratamento e retirar o consentimento. Também podes apresentar queixa à CNPD, a Comissão Nacional de Proteção de Dados, em ' },
          cnpd,
          { text: '.' },
        ],
      },
      { type: 'p', parts: [{ text: 'Para exercer estes direitos, escreve para ' }, mail, { text: '.' }] },
    ],
  },
  {
    kind: 'legal',
    id: 'privacy',
    locale: 'en',
    path: '/en/privacy/',
    ptPath: '/privacidade/',
    enPath: '/en/privacy/',
    title: 'MicroGrind — Privacy and cookie policy',
    description: 'How the MicroGrind website handles your data: Google Analytics only with consent, cookies and your rights.',
    kicker: 'Privacy',
    h1: 'Privacy and cookie policy',
    lede: 'This policy covers the microgrind.app website and the web app at microgrind.app/app.',
    updatedHtml: UPDATED.en,
    blocks: [
      { type: 'h2', text: 'Who is responsible' },
      { type: 'p', text: 'The controller for the data processed on this website is Tiago Berthault Silva, who provides the MicroGrind service.' },
      { type: 'p', parts: [{ text: 'The tax number and the address are in the ' }, appTerms.en, { text: '.' }] },
      { type: 'p', parts: [{ text: 'Contact: ' }, mail] },
      { type: 'h2', text: 'What we collect' },
      { type: 'p', text: 'The website does not ask for your email or create an account. To use the app, open the web app or install the app on your phone.' },
      { type: 'p', parts: [{ text: 'What the app keeps once you create an account (account, materials, Agenda, tutor, payments and the rest) is in the ' }, appPrivacy.en, { text: '.' }] },
      {
        type: 'p',
        text: 'The cookie notice has “Accept” and “Decline”. “Accept” turns on both choices, “Statistics” and “Advertising”; “Decline” turns on neither. You can also allow only one of them, under “Cookies” in the site footer.',
      },
      {
        type: 'p',
        text: 'If you choose “Statistics”, we use Google Analytics 4 to measure how the website and web app are used: pages viewed, where the visit came from, device and browser type, and approximate country or region. The data is aggregated and we do not use it to identify you.',
      },
      {
        type: 'p',
        text: 'If you choose “Advertising”, we load OpenAI’s ad measurement pixel (ChatGPT Ads). It tells us whether our ads in ChatGPT work: it records when you open the web app from the site. It sends OpenAI that event, a random event identifier and technical visit data (page, browser, IP address). It runs only on this site. The web app, where you create your account and sign in, does not load it, so it does not receive your email, your name or your account identifier.',
      },
      { type: 'p', text: 'We do not sell data and we do not pass it to other companies for marketing.' },
      { type: 'h2', text: 'Cookies' },
      {
        type: 'list',
        ordered: false,
        items: [
          [
            { strong: true, text: 'Necessary.' },
            { text: ' We store your cookie choices (mg-consent and mg-consent-ads) and whether you closed the install prompt in your browser. We count visits per day and per source (for example chatgpt), with no cookies, no identifiers and no IP address; so the same page is not counted twice, the tab keeps the time it opened. None of this identifies you and it needs no consent.' },
          ],
          [
            { strong: true, text: 'Statistics (Google Analytics).' },
            { text: ' The _ga and _ga_* cookies are only set after you choose “Statistics”. They last up to 2 years. Until then, the site loads no Google script. With the same choice, the tab keeps where the visit came from (for example chatgpt), the referring domain only, and the landing page, until you close the tab, so a signup can be attributed.' },
          ],
          [
            { strong: true, text: 'Advertising (OpenAI pixel).' },
            { text: ' The ChatGPT ads pixel is only loaded after you choose “Advertising”. Until then, the site loads no OpenAI script. It sets two cookies: __oppref, with the reference of the ad you clicked (30 days), and __obref, with a random reference for your browser (365 days).' },
          ],
        ],
      },
      { type: 'p', text: 'You can change your choices at any time under “Cookies” in the site footer, or in Settings → Cookie preferences in the web app. If you withdraw “Statistics”, we delete any analytics cookies already set and the visit source kept in the tab. If you withdraw “Advertising”, we delete the pixel’s cookies. If you withdraw a choice whose script was already running, the page reloads to stop it.' },
      { type: 'h2', text: 'Legal basis, Google and OpenAI' },
      { type: 'p', text: 'We use Google Analytics and the ad pixel based on your consent (Article 6(1)(a) GDPR), which you can give for only one of them. You can withdraw it whenever you like, without affecting what happened before.' },
      {
        type: 'p',
        parts: [
          { text: 'Google Analytics is provided by Google Ireland Limited. Google may process data outside the European Union under the EU-U.S. Data Privacy Framework and standard contractual clauses. More at ' },
          googlePrivacy,
          { text: '.' },
        ],
      },
      {
        type: 'p',
        parts: [
          { text: 'The ad pixel is provided by OpenAI Ireland Limited, which processes this data as an independent controller and may transfer it outside the European Union under a valid transfer mechanism. More at ' },
          openaiPrivacy,
          { text: '.' },
        ],
      },
      { type: 'h2', text: 'Your rights' },
      {
        type: 'p',
        parts: [
          { text: 'You can ask for access, rectification or erasure of your data, object to processing and withdraw consent. You can also complain to the CNPD, the Portuguese data protection authority, at ' },
          cnpd,
          { text: '.' },
        ],
      },
      { type: 'p', parts: [{ text: 'To use these rights, email ' }, mail, { text: '.' }] },
    ],
  },
  // Google Play asks for a public page that says how to delete the account without the app installed. What stays is
  // what the app's policy says (locales/<pt-PT|en>/legal.json, «retention»).
  {
    kind: 'legal',
    id: 'eliminar-conta',
    locale: 'pt',
    path: '/eliminar-conta/',
    ptPath: '/eliminar-conta/',
    enPath: '/en/delete-account/',
    title: 'MicroGrind — Eliminar a conta',
    description: 'Como eliminar a tua conta MicroGrind e os teus dados, na app ou por email, e o que fica guardado por obrigação legal.',
    kicker: 'Eliminar conta',
    h1: 'Eliminar a conta MicroGrind',
    lede: 'Podes eliminar a conta e os dados quando quiseres, no telemóvel ou no computador. Não precisas de ter a app instalada.',
    updatedHtml: '<p class="updated">Atualizado a <time datetime="2026-12-29">29 de dezembro de 2026</time>.</p>',
    blocks: [
      { type: 'h2', text: 'Na app ou no computador' },
      {
        type: 'list',
        ordered: true,
        items: [
          [{ text: 'Entra na tua conta, na app ou em ' }, { href: '/app/settings', text: 'microgrind.app/app/settings' }, { text: '.' }],
          [{ text: 'Abre Definições e toca em «Eliminar conta».' }],
          [{ text: 'Confirma com a tua palavra-passe.' }],
        ],
      },
      { type: 'h2', text: 'Por email' },
      { type: 'p', parts: [{ text: 'Se não consegues entrar, escreve para ' }, mail, { text: ' a partir do email da conta e pede para a eliminar. Respondemos no prazo de um mês.' }] },
      { type: 'h2', text: 'O que é apagado' },
      { type: 'p', text: 'A conta, os ficheiros que carregaste, as notas, os mapas, as lições, os cartões, as conversas com o tutor, a Agenda, o progresso e as amizades. Começa logo a seguir ao pedido e não dá para voltar atrás.' },
      { type: 'p', text: 'Se tens uma subscrição, ela é cancelada e não há mais cobranças. Os créditos que ainda não usaste perdem-se.' },
      { type: 'h2', text: 'O que fica guardado, e até quando' },
      {
        type: 'list',
        ordered: false,
        items: [
          [{ strong: true, text: 'Faturas e recibos:' }, { text: ' o prazo que a lei fiscal exige.' }],
          [{ strong: true, text: 'Cópias de segurança e registos de entrada:' }, { text: ' até 7 dias.' }],
          [{ strong: true, text: 'Pedidos à inteligência artificial:' }, { text: ' o fornecedor apaga-os no prazo de 30 dias, salvo exceções que a lei ou a segurança exijam.' }],
          [{ strong: true, text: 'Denúncias e decisões de moderação:' }, { text: ' até 3 anos.' }],
          [{ strong: true, text: 'Ficheiros que partilhaste:' }, { text: ' as cópias que os colegas já tinham guardado ficam com eles.' }],
        ],
      },
      { type: 'p', parts: [{ text: 'A lista completa está na ' }, appPrivacy.pt, { text: '.' }] },
    ],
  },
  {
    kind: 'legal',
    id: 'delete-account',
    locale: 'en',
    path: '/en/delete-account/',
    ptPath: '/eliminar-conta/',
    enPath: '/en/delete-account/',
    title: 'MicroGrind — Delete your account',
    description: 'How to delete your MicroGrind account and your data, in the app or by email, and what is kept because the law requires it.',
    kicker: 'Delete account',
    h1: 'Delete your MicroGrind account',
    lede: 'You can delete your account and your data whenever you want, on your phone or your computer. You do not need the app installed.',
    updatedHtml: '<p class="updated">Last updated <time datetime="2026-12-29">29 December 2026</time>.</p>',
    blocks: [
      { type: 'h2', text: 'In the app or on your computer' },
      {
        type: 'list',
        ordered: true,
        items: [
          [{ text: 'Sign in to your account, in the app or at ' }, { href: '/app/settings', text: 'microgrind.app/app/settings' }, { text: '.' }],
          [{ text: 'Open Settings and tap “Delete account”.' }],
          [{ text: 'Confirm with your password.' }],
        ],
      },
      { type: 'h2', text: 'By email' },
      { type: 'p', parts: [{ text: 'If you cannot sign in, write to ' }, mail, { text: ' from the account’s email and ask us to delete it. We answer within one month.' }] },
      { type: 'h2', text: 'What is deleted' },
      { type: 'p', text: 'The account, the files you uploaded, notes, maps, lessons, flashcards, tutor chats, the Agenda, your progress and your friendships. It starts right after you ask and cannot be undone.' },
      { type: 'p', text: 'If you have a subscription, it is cancelled and there are no further charges. Credits you have not used are lost.' },
      { type: 'h2', text: 'What is kept, and for how long' },
      {
        type: 'list',
        ordered: false,
        items: [
          [{ strong: true, text: 'Invoices and receipts:' }, { text: ' for as long as tax law requires.' }],
          [{ strong: true, text: 'Backups and sign-in records:' }, { text: ' up to 7 days.' }],
          [{ strong: true, text: 'Requests to the artificial intelligence:' }, { text: ' the provider deletes them within 30 days, except where the law or safety requires longer.' }],
          [{ strong: true, text: 'Reports and moderation decisions:' }, { text: ' up to 3 years.' }],
          [{ strong: true, text: 'Files you shared:' }, { text: ' copies classmates had already saved stay with them.' }],
        ],
      },
      { type: 'p', parts: [{ text: 'The full list is in the ' }, appPrivacy.en, { text: '.' }] },
    ],
  },
];
