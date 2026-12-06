# Auditoria de produção da DW Engenharia

Auditoria local de 6 de dezembro de 2026, realizada para a Resets Dev. Projeto inspecionado na branch `main`. As mudanças foram validadas localmente. O deploy e as configurações externas dependem de autorização.

## Diagnóstico inicial

A página inicial já usava imagens WebP responsivas, fontes locais, galeria com teclado e toque e carregamento diferido da cena 3D. A cena já previa três perfis adaptativos, recursos reaproveitados, renderização sob demanda, alternativa esquemática e pausa fora da área visível. A versão inicial renderizava o conteúdo institucional via React no navegador e gerava o link de orçamento para o WhatsApp localmente. Faltavam páginas legais, uma prévia social dedicada, canonical, sitemap, controle de publicação e configuração documentada de segurança.

No endereço publicado, a resposta da raiz foi HTTP 200 por HTTPS, com redirecionamento 301 de HTTP, HSTS e `nosniff` observados. A rota jurídica e a rota inexistente consultadas retornaram HTTP 404 com resposta de texto do provedor. A raiz não apresentou CSP. Essa inspeção usou consultas públicas e antecede qualquer publicação deste trabalho. [Site publicado](https://dw-engenharia.onrender.com) · [Cabeçalhos do Render](https://render.com/docs/static-site-headers)

## Vinte requisitos originais

| Nº | Requisito | Resultado |
| --- | --- | --- |
| 01 | Privacidade | Minuta em `/privacidade.html` descreve campos, fluxo, Render, WhatsApp, medição opcional, direitos e contato institucional. Controlador, canal definitivo, bases e retenção exigem confirmação. |
| 02 | Termos | Minuta em `/termos.html` inclui finalidade, orçamento, conteúdo, links e contato. O pedido de orçamento abre uma conversa para avaliação posterior. |
| 03 | Credenciais | Revisei arquivos rastreados, histórico local disponível, fontes e artefatos distribuídos. A busca por padrões de credenciais privadas não produziu achados confirmados. O ignore cobre ambientes, chaves, certificados e configurações privadas. |
| 04 | HTTPS e cabeçalhos | CSP, proteção de iframe, referrer, nosniff e controle de permissões exercitados no preview. Recursos iniciais são locais. Regras do Dashboard e domínio definitivo constam do guia de deploy. |
| 05 | Consentimento | Analytics desligado por padrão. Quando autorizado e configurado, o painel permite aceitar, recusar, personalizar e revogar. A escolha é guardada localmente e o tag é carregado após aceite. |
| 06 | Metadados | HTML com title, descrição, pt-BR, canonical, Open Graph e cartão de compartilhamento. `SITE_URL` centraliza a origem. |
| 07 | Imagem social | JPEG 1200 × 630 com marca original, slogan da abertura e arquitetura conceitual baseada no asset já aprovado. A URL na página é absoluta. |
| 08 | Favicons | ICO de 32 e 48 px, PNG de 32 px e Apple Touch Icon de 180 px, derivados do logotipo. |
| 09 | Indexação | Build em demonstração usa noindex e não anuncia sitemap. A opção de lançamento inclui somente a home no sitemap e mantém as minutas fora da indexação. Procedimento do Search Console documentado. |
| 10 | Imagens acessíveis | Dimensões e alternativas revisadas. Fotografias relevantes têm descrição ou nome no botão da galeria. Hero decorativo tem alt vazio e legenda conceitual. Etapas têm conteúdo textual. |
| 11 | Imagens otimizadas | Preservados WebP, srcset, sizes, carregamento tardio e originais da galeria. Os quatro novos arquivos de mídia somam 152.432 bytes e servem a compartilhamento e ícones. O JPEG antigo da abertura segue disponível para compatibilidade de URLs já compartilhadas. |
| 12 | Desempenho | Pré-renderização expõe o conteúdo principal no primeiro HTML. Mantidos code splitting e WebGL sob demanda. Métricas locais abaixo. |
| 13 | Contraste e foco | Revisão de contraste, redução de movimento, foco da galeria, estados de erro e descrições por campo. A auditoria automatizada cobre somente parte da WCAG 2.2 AA. |
| 14 | Mobile | Matriz de 320 a 1920 px, incluindo 1280 px e 844 × 390 px em paisagem. Testes de abertura, navegação, overflow e galeria. |
| 15 | Página 404 | Template independente com composição arquitetônica, links e noindex. Preview entrega o template com status 404. Associação ao erro do CDN do Render precisa ser confirmada em homologação. |
| 16 | Navegação | Links de rodapé, âncoras, documentos, assets e retorno do 404 verificados localmente. O telefone usado é (92) 99417-9490. |
| 17 | Formulário | Validação com mensagem específica, foco no primeiro erro, limites, normalização de espaços, codificação e janela de 1,5 s contra abertura duplicada. O fallback permite reabrir manualmente a conversa preparada. |
| 18 | Abuso | A aplicação não recebe pedidos em servidor. CAPTCHA, honeypot e rate limiting de submissões não se aplicam. O número público pode receber contatos indesejados, conforme os controles do WhatsApp. O intervalo entre acionamentos é um recurso de interface. |
| 19 | Analytics | GA4 opcional com configuração por variáveis públicas. Eventos de CTA, visualização de seção e tentativa de abertura de conversa usam nomes fixos, sem conteúdo do formulário. Ativação e configuração da propriedade dependem de aprovação. |
| 20 | Conversão | Preservados acesso ao portfólio, chamadas de orçamento, escolha de serviço e contato imediato. Mensagens descrevem a abertura do WhatsApp e o uso de dados. |

## Requisitos complementares

- **SEO técnico.** A home inclui conteúdo institucional e `GeneralContractor` com dados fornecidos. As páginas jurídicas são HTML estático. Os estágios são legíveis sem JavaScript. Hidratação mantém galerias, formulário e animações quando JavaScript está habilitado.
- **Estabilidade.** TypeScript, ESLint e build Vite. A inspeção do npm retornou zero vulnerabilidades conhecidas nas dependências do lockfile. Sem dependências novas. A verificação por padrões não substitui revisão de exposições em sistemas externos.
- **QA.** A suíte inclui status 404, HTML sem JavaScript, regras de segurança, metadados, erros de formulário, duplicidade, consentimento configurável, a cena 3D e seus fallbacks.
- **Entrega.** Configuração externa explicada no [guia do Render](DEPLOY_RENDER.md). O [checklist](CHECKLIST_ENTREGA.md) registra as evidências e pendências reutilizáveis pela Resets Dev.

## Build e evidências

| Recurso | Baseline minificado | Build desta auditoria minificado |
| --- | ---: | ---: |
| JS principal | 261,54 kB | 264,24 kB |
| CSS | 25,33 kB | 27,42 kB |
| JS da cena | 934,33 kB | 934,33 kB |

A medição de campo de INP e a taxa de quadros sustentada em hardware real dependem de homologação ou dados de tráfego. A pontuação Lighthouse de um build de demonstração pode refletir a diretiva intencional de noindex. Registros do teste final e do perfil local são apresentados abaixo.

### Métricas de laboratório

Chrome com Lighthouse 12.8.2 no build de produção servido pelo preview. A comparação usa a medição local da entrega anterior como referência.

| Métrica | Mobile anterior | Mobile atual | Desktop anterior | Desktop atual |
| --- | ---: | ---: | ---: | ---: |
| Performance | 98 | 98 | 100 | 100 |
| Acessibilidade | 100 | 100 | 100 | 100 |
| Boas práticas | 100 | 100 | 100 | 100 |
| LCP | 2,39 s | 2,24 s | 0,59 s | 0,55 s |
| CLS | 0 | 0 | 0 | 0 |
| TBT | 46 ms | 19 ms | 0 ms | 0 ms |
| Recursos do carregamento inicial, amostra Chrome local | 244,7 kB | 216,1 kB | 305,0 kB | 276,4 kB |

O total da última linha usa `encodedBodySize` dos recursos observados em três execuções com cache de rede desativado, a 390 e 1440 px. O HTML pré-renderizado tem aproximadamente 24,2 kB sem compressão e 5,3 kB gzip. O SEO marcou 69 no modo de demonstração, com a verificação de indexabilidade afetada pelo `noindex` intencional. A variante local de lançamento foi conferida separadamente quanto à diretiva, canonical e sitemap. Os relatórios HTML locais estão em `.npm-cache/lighthouse-production-mobile.report.html` e `.npm-cache/lighthouse-production-desktop.report.html`.

No Chrome local a 1440 × 900, uma amostra de 37 ciclos com desenho durante a rolagem em qualidade Alta registrou mediana de oito chamadas de desenho por amostra e zero chamadas na janela de 500 ms em que a cena estava fora da tela. O heap JavaScript observado passou de cerca de 3,6 MB antes de visitar a cena a 9,8 MB depois do trecho de rolagem. Os contadores descrevem a sessão amostrada. Memória de GPU, FPS sustentado e INP em campo ainda requerem medição específica.

### Verificações executadas

- `npm run typecheck`, `npm run lint`, `npm run build` e `git diff --check` passaram. `npm audit` retornou zero vulnerabilidades conhecidas.
- Build padrão com **20 testes aprovados em cada** Chrome, Edge e WebKit no Windows. O caso de consentimento foi executado separadamente em Chrome, em um build local com identificador fictício e resposta do script simulada. A recusa, a persistência, o aceite e a revogação passaram.
- A matriz cobriu 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 e 1920 px, mais 844 × 390 px em paisagem. Foram verificados teclado na galeria, toque em contexto emulado, menu, formulário, acesso sem JavaScript, redução de movimento, progresso 3D, alternativa sem WebGL e HTTP 404 no preview.
- Verifiquei visualmente a imagem social, as minutas e o 404 em 390 px. Safari em dispositivo físico, Chrome Android em dispositivo físico e Firefox exigem homologação complementar. A entrega anterior registrou timeout do Firefox nesta máquina. Os testes desta auditoria usaram Chrome, Edge e WebKit.

## Arquivos e pendências

- App, formulário, hidratação e estilos em `src/App.tsx`, `src/BuildStory.tsx`, `src/Hero.tsx`, `src/main.tsx` e `src/style.css`.
- Analytics e exportação estática em `src/Analytics.tsx`, `src/prerender.tsx`, `scripts/build.mjs`, `index.html` e `vite.config.ts`.
- Configuração, testes e texto em `.env.example`, `.gitignore`, `eslint.config.mjs`, `package.json`, `playwright.config.ts`, `tests/production.spec.ts`, `README.md` e `docs/`.
- Ativos novos em `public/favicon.ico`, `public/icons/` e `public/media/social-dw.jpg`.

Confirmar minutas, controlador, canal de privacidade, retenção, aprovação de lançamento e opção de analytics com a DW Engenharia. Aplicar cabeçalhos e domínio no Render após autorização. Verificar a prévia de compartilhamento, tratamento do 404 no CDN e sitemap no Search Console após publicação. [Direitos do titular](https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares)
