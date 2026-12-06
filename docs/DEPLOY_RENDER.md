# Publicação no Render

## Serviço e build

| Campo | Valor |
| --- | --- |
| Tipo | Render Static Site |
| Repositório | Resets-Dev/DW-Engenharia |
| Branch | `main` |
| Build Command | `npm ci --include=dev && npm run build` |
| Publish Directory | `dist` |
| Node | 24.18.0, versão usada na validação local |
| Origem atual | `https://dw-engenharia.onrender.com` |

A saída inclui HTML institucional pré-renderizado, páginas jurídicas em arquivos HTML na raiz e cópias em diretórios para as URLs anteriores e `404.html`. Mantenha as rotas jurídicas como arquivos estáticos. Evite reescrita global para o index ou para a página de erro, pois ela transforma URLs ausentes em respostas 200. Confira em ambiente de homologação se o CDN usa `404.html` para uma rota inexistente e preserva HTTP 404. O preview local serve a página personalizada com esse status. Caso o Render entregue a página de erro nativa, mantenha o status 404 e valide com o provedor a associação do template. [Static Sites](https://render.com/docs/static-sites) · [Rotas e reescritas](https://render.com/docs/redirects-rewrites)

Mantenha Auto-Deploy desabilitado durante a homologação se for preciso controlar a data de lançamento. Após aprovação, revise branch e ambiente, publique pelo Dashboard ou habilite deploy automático para commits aprovados. Em regressão, selecione o deploy estável anterior no Dashboard, use Rollback se disponível e corrija o commit ou a configuração antes do próximo build. [Deploys](https://render.com/docs/deploys)

## Variáveis públicas de build

| Variável | Valor inicial | Uso |
| --- | --- | --- |
| `SITE_URL` | `https://dw-engenharia.onrender.com` | Origem HTTPS para canonical, sitemap e Open Graph |
| `SITE_INDEXABLE` | `false` | `true` após aprovação do lançamento |
| `VITE_ANALYTICS_ENABLED` | `false` | `true` após autorização de medição |
| `VITE_GA_MEASUREMENT_ID` | vazio | ID público GA4, no formato `G-…` |

Qualquer variável `VITE_` utilizada pelo navegador pode aparecer no JavaScript distribuído. Mantenha tokens e outros segredos fora das variáveis públicas. Para habilitar GA4, valide o texto de privacidade, crie a propriedade e o stream HTTPS, desative a Medição otimizada e compartilhamento com produtos de publicidade, configure as duas variáveis de analytics, ajuste a CSP e teste consentimento em homologação. O site envia visualização inicial, `services_view`, `gallery_view`, `commercial_cta_click`, `whatsapp_click` e `quote_whatsapp_open`. Os dois últimos representam abertura de contato, sem confirmação de envio ou contratação. [Privacidade do Google tag](https://developers.google.com/tag-platform/security/guides/privacy)

## Cabeçalhos do Dashboard

Em **Headers**, aplique em `/*`. A política abaixo é para a configuração padrão, com analytics desligado.

| Nome | Valor |
| --- | --- |
| Content-Security-Policy | `default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'` |
| X-Content-Type-Options | `nosniff` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=()` |
| X-Frame-Options | `DENY` |

A CSP permite estilos inline usados pelas animações e posicionamentos. O fluxo de orçamento abre uma navegação externa pelo JavaScript. `form-action 'none'` protege contra um envio nativo acidental. Para GA4 aprovado, acrescente `https://www.googletagmanager.com` a `script-src` e `https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com` a `img-src` e `connect-src`. Valide alterações em `Content-Security-Policy-Report-Only` na homologação. Use cache imutável para `/assets/*` com hash e revalidação para HTML e mídia com nomes estáveis. Evite cabeçalhos duplicados e confira a resposta efetiva do CDN. [Cabeçalhos no Render](https://render.com/docs/static-site-headers)

## Domínio, HTTPS e indexação

Adicione o domínio próprio em **Settings → Custom Domains** e use os registros indicados pelo Render. Aguarde verificação e emissão do certificado. Atualize `SITE_URL` e reconstrua antes de redirecionar aliases. O Render redireciona HTTP para HTTPS. No endereço atual foi observado HSTS do CDN. Revise a política no domínio próprio, especialmente antes de aplicar `includeSubDomains` ou preload. [Domínios](https://render.com/docs/custom-domains) · [TLS](https://render.com/docs/tls)

O padrão gera `noindex, follow` e sitemap vazio. Crawlers podem ler o `noindex`. Se a demonstração exigir sigilo, use acesso autenticado acordado com a empresa. Após autorização, configure `SITE_INDEXABLE=true` e confira a URL canônica, `robots.txt`, `sitemap.xml`, prévia Open Graph e o status HTTP via domínio público. As minutas e o 404 continuam com `noindex`.

No Search Console, use propriedade de prefixo de URL no subdomínio Render e a verificação indicada pelo Google. Para domínio próprio, prefira propriedade de domínio com TXT no DNS. Após verificar a propriedade, envie `sitemap.xml`, use a inspeção de URL e acompanhe o relatório de indexação. [Verificação de propriedade](https://support.google.com/webmasters/answer/9008080) · [Primeiros passos](https://support.google.com/webmasters/answer/10267942)

## Rotas jurídicas

Os links apontam para `/privacidade.html` e `/termos.html`. Antes de publicar, confira que o serviço está configurado com **Build Command** `npm ci --include=dev && npm run build` e **Publish Directory** `dist`. O comando executa a exportação estática e gera os dois arquivos. Executar apenas `vite build` não gera essas páginas.

Os links atuais funcionam quando o Render serve os arquivos publicados. Depois de publicar, teste também os endereços antigos. Se o CDN responder 404 para um deles, crie a regra correspondente em **Redirects/Rewrites**.

| Source | Destination | Action |
| --- | --- | --- |
| `/privacidade` | `/privacidade.html` | Rewrite |
| `/privacidade/` | `/privacidade.html` | Rewrite |
| `/termos` | `/termos.html` | Rewrite |
| `/termos/` | `/termos.html` | Rewrite |

Mantenha as regras restritas a esses caminhos. Valide que uma URL desconhecida continua a retornar HTTP 404. A configuração de preview usa `404.html` como corpo desse erro. No Render, confirme se o CDN associa esse template à resposta 404. Uma reescrita para o arquivo de erro responderia com 200. [Rotas e reescritas do Render](https://render.com/docs/redirects-rewrites)
