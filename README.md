# Site de marketing MicroGrind

Fontes das páginas públicas de https://microgrind.app (PT-PT e inglês). Não inclui a app, o Supabase, nem ficheiros `.env` — esses ficam no repositório `MicroGrind`.

## Estrutura

- `marketing/` — gerador do site (Node.js, sem dependências): conteúdo, render, CSS/JS e o teste.
  - `marketing/study/` — guias gratuitos **Como estudar X** (`/estudar/…`), cada um com o seu mini-teste (`quiz`: perguntas ou flashcards; `marketing/quiz.mjs` coloca a resposta certa).
  - `marketing/feature-pages.mjs` — uma página por ferramenta que os alunos procuram: `/tutor-ia/`, `/simulacao-de-exame/` e `/flashcards/` (e `/en/ai-tutor/`, `/en/mock-exams/`, `/en/flashcards/`). O cabeçalho do ficheiro diz o que a app faz hoje e o que não se pode prometer.
  - `marketing/study/general.mjs` — guias gerais em português (`/estudar/exames-da-faculdade/`, `/estudar/sebenta-de-200-paginas/`, `/estudar/apps-para-estudar/`), para as perguntas que os alunos fazem ao Google e aos assistentes de IA. Abrem com a resposta curta e não têm mini-teste; `marketing/general-page.mjs` desenha-os. Os números da app vêm de `plans.mjs`; o que dizem das outras apps foi lido nas páginas oficiais a 29/12/2026.
  - `marketing/study-en/` — versões em inglês (`/en/study/…`) dos guias que não são específicos de Portugal. Cada uma tem `ptSlug`, que a liga ao guia português (hreflang e botão de língua).
  - As páginas **Praticar** (`/praticar/…`, `/en/practice/…`) foram retiradas a 12/12/2026: os mini-testes passaram para os guias e os endereços antigos redirecionam (301) para o guia da mesma disciplina ou para `/estudar/` (`RETIRED_PRACTICE` em `marketing/render.mjs`).
  - `deploy/site-root/og/` — imagem de partilha (og:image) de cada página, 1200×630. Depois de criar uma página ou mudar um título, corre `npm run og` (precisa do Playwright) e `npm run build`; o teste falha se a imagem estiver desatualizada. O mesmo comando desenha o `og.png`, a imagem geral, com o slogan.
  - `marketing/whole-subject.mjs` — a pergunta «Dá para estudar uma cadeira inteira com a MicroGrind?», que abre as perguntas da página inicial e de `/comparar/`.
  - `marketing/practice-page.mjs`, `practice.js`, `practice.css` — cabeçalho, rodapé e mini-teste interativo dos guias.
- `site-static/` — output gerado (HTML, CSS minificado, `sitemap.xml`, `robots.txt`, `_redirects`, `_headers`, `404.html`). Está no git; o teste falha se estiver desatualizado.
  - `marketing/assets.mjs` — cada CSS/JS/fonte é publicado com `?v=<hash do conteúdo>`; o `_headers` guarda-os em cache durante um ano. Não há versões para mudar à mão.
  - `marketing/lastmod.json` — data da última alteração do conteúdo (`<main>`) de cada página, usada no `sitemap.xml`. O `npm run build` atualiza-o sozinho; faz commit dele com o resto.
  - `_headers` — `noindex` na web app (`/app/*`) e nas cópias em `*.pages.dev`; o `assemble-pages-site.mjs` junta-o ao `_headers` da app.
  - `404.html` — o Cloudflare Pages devolve-o com código 404 para endereços que não existem (sem ele, mostrava a página inicial com 200).
- `deploy/site-root/` — ficheiros que só existem no site publicado (favicons, `og.png`, `logo-mark.png`).
- `lib/ga4.mjs` — Google Analytics/pixel (só depois do consentimento). Cópia do `lib/ga4.ts` da app.
- `lib/app-limits.mjs` — números copiados da app: créditos de IA, simulações de exame, os minutos de estudo para um dia contar na sequência (`private.study_rules()`), as durações do podcast do capítulo (`PODCAST_LENGTHS`), o mês grátis do código da associação de estudantes (2 500 créditos de IA durante 30 dias, `lib/partners/partner-code.ts`) e a tabela de preços de 2027 (`public.plan_prices`, catálogo `2027`: Plus, Pro e Ultra em mensal, semestral e anual; à venda com o interruptor `pricing_2027` da app, desde 17/12/2026). `RANKINGS_ON` segue o interruptor `rankings` da app: com ele desligado, nenhuma página fala dos rankings; ao ligá-lo na app, muda-se aqui para `true` e publica-se o site. O `public.plans.price_cents` guarda os preços antigos de quem já pagava e nunca é a referência. O Passe Época já não se vende e não aparece no site.
- `marketing/partners.mjs` — pergunta frequente sobre o código (de uma associação de estudantes ou de um criador de conteúdos) (mês grátis com 2 500 créditos de IA; com «Avançar sem código», o Grátis com 1 000). Diz sempre que o mês grátis pede um cartão, quando é a primeira cobrança e onde se cancela; é usada na página inicial e em Planos.
- `marketing/plans.mjs` — conteúdo de `/planos/` e `/en/pricing/`, com o texto do ecrã Planos da app (`locales/<pt-PT|en>/plans.json`, bloco `catalog2026`). A página abre no Anual; o seletor de período é um grupo de rádios em `mg.js` e, sem JavaScript, fica escondido e mostra o Anual (a tabela tem os três períodos). «Melhor preço · o mais barato por mês» só aparece no cartão Pro (`BEST_VALUE_PLAN`); o Grátis diz também os 2 500 créditos do código da AE e que é preciso registar um cartão. As páginas de mapa são sempre dois números juntos, sem as lições e com todas as lições feitas (`planMapPagesText()`, também para os outros textos); o teste falha se uma página mostrar só um.
- `marketing/chrome.mjs` — cabeçalho e rodapé de todas as páginas. O rodapé liga ao Instagram e ao TikTok (`SOCIAL_LINKS`, também no `sameAs` dos dados estruturados), aos Termos da app e, num botão destacado, ao Livro de Reclamações Eletrónico (obrigatório por lei; o teste verifica-o em todas as páginas, a 404 incluída).
- `lib/attribution.mjs`, `lib/web-hit.mjs` — origem da visita (`utm_*`, guardada em `sessionStorage['mg-attr']`) e contador de visitas sem cookies (`record_web_hit`). Cópias de `lib/attribution.ts` e `lib/web-hit.ts` da app.
- `marketing/mg-attr-boot.mjs` — script de todas as páginas: guarda a origem, junta os `utm_*` aos links para `/app/` (`href`, `data-web`, `data-ig-copy`) e conta a visita (`site` ou `mapa`). Corre sem consentimento de cookies; o GA4 e o pixel continuam à espera do «Aceitar».
- `marketing/bundle-mg-attr.mjs` — junta os três ficheiros acima em `site-static/mg-attr.js` (IIFE, sem comentários, sem dependências).
- `scripts/assemble-pages-site.mjs` — junta `deploy/site-root` + `site-static` + o export da app (`dist/`) na pasta enviada ao Cloudflare Pages e, se houver `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` no ambiente, injeta `window.__MG_HIT__` nas páginas (`scripts/inject-web-hit-config.mjs`).
- `scripts/check-app-parity.mjs` — confirma que `lib/app-limits.mjs`, `lib/ga4.mjs`, `lib/attribution.mjs`, `lib/web-hit.mjs` e o aviso de cookies batem certo com a app e com as funções SQL (`private.ads_clean_*`, `record_web_hit`, `private.study_rules()`, lida por `scripts/study-rules.mjs`) e os valores por defeito de `public.partners.trial_credits` e `trial_days` (lidos por `scripts/partner-trial.mjs`). Os preços comparam-se com o catálogo 2027 da app: o `PRICE_CATALOG` de `supabase/functions/_shared/price-catalog.ts` (também exportado por `stripe-billing.ts`) e as linhas de `public.plan_prices` nas migrações (lidas por `scripts/plan-prices.mjs`). Com uma app sem esse catálogo, a verificação falha e o site não é publicado.

- `scripts/indexnow.mjs` — depois de uma publicação em produção, diz ao Bing que páginas mudaram (IndexNow; o Google não o usa). Compara o `/lastmod.json` que estava no ar com o novo, por isso a pasta publicada leva uma cópia de `marketing/lastmod.json`. A chave está em `deploy/site-root/<chave>.txt` e lê-se neste repositório público: quem a usasse só podia avisar sobre páginas nossas. Se um aviso falhar, `node scripts/indexnow.mjs all` envia todas as páginas.

## Comandos (Node.js 22.18+)

```bash
npm run build   # escreve site-static/ (não publica)
npm test        # testes + verificação de que site-static/ está atualizado
```

## Adicionar um guia «Como estudar»

1. Escreve o guia num ficheiro de `marketing/study/` (mini-teste em `quiz`: perguntas `{ q, right, wrong: [3], why }` ou, com `mode: 'flashcards'`, cartões `{ front, back }`).
2. Acrescenta-o a `GUIDES` e a um grupo de `STUDY_GROUPS` em `marketing/study/index.mjs`.
3. `npm run og` (imagem de partilha), `npm run build && npm test` e faz commit de `site-static/`.

## Contador de visitas e chave anon

O URL do Supabase e a chave anon **nunca** vão para o git, para `site-static/` nem para `mg-attr.js`. Só a pasta montada para publicar recebe `<script>window.__MG_HIT__=…</script>` antes de `/mg-attr.js`. Sem as duas variáveis (build local, Site CI), nada é injetado e as páginas não contam visitas. Se só houver uma das duas, se o URL não for uma origem https (como `https://<projeto>.supabase.co`) ou se nenhuma página carregar `/mg-attr.js`, a montagem falha. A chave nunca é impressa.

## Publicação

O site e a web app são publicados juntos no projeto Cloudflare Pages `microgrind`, pelo workflow **"Publicar site"** (`.github/workflows/publish-site.yml`) do repositório `MicroGrind`. Esse workflow faz checkout deste repositório, corre `npm run build` + `npm test` + `check-app-parity`, exporta a app e monta tudo com `scripts/assemble-pages-site.mjs`. O passo de montagem tem de receber `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` (secrets do `MicroGrind`) para o contador funcionar; sem elas, o log mostra um aviso.
