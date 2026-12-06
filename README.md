# DW Engenharia

Website institucional de engenharia civil, construção e reformas em Manaus. Projeto local em React, TypeScript e Vite, com CSS, Motion, Three.js, React Three Fiber, Drei e ícones Lucide.

## Desenvolvimento

Requer Node.js 22.12 ou superior.

```sh
npm ci
npm run dev
```

```sh
npm run typecheck
npm run lint
npx playwright install chromium
npm test
npm run build
npm run preview
```

Os testes cobrem as larguras de 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 e 1920 px, além de 844 × 390 px em paisagem, menu móvel, galeria por teclado e toque, progresso reversível da montagem, perguntas frequentes e a mensagem de orçamento. Para usar o Edge instalado localmente, defina `DW_BROWSER_CHANNEL=msedge`. Para testar Firefox ou WebKit, instale o motor correspondente com Playwright e defina `DW_BROWSER_ENGINE=firefox` ou `DW_BROWSER_ENGINE=webkit`. Para testar um servidor já em execução, defina `DW_TEST_BASE_URL` com seu endereço. O conteúdo de produção fica em `dist/`.

## Organização

- `src/content.ts` reúne dados institucionais, serviços, etapas, perguntas e caminhos da galeria.
- `src/App.tsx` contém a página e suas interações, e `src/style.css` reúne os estilos.
- `src/Hero.tsx` coordena o parallax da abertura. `src/BuildStory.tsx` controla a narrativa e a visualização simplificada. `src/Scene.tsx` contém os lotes de peças instanciadas, a montagem progressiva e a câmera do modelo conceitual.
- `public/media/` contém as imagens locais. A abertura arquitetônica foi gerada para este projeto e é identificada como ilustração.
- `index.html` contém os metadados de busca, Open Graph e os dados estruturados locais.

## Atualizações e confirmações

Para substituir as fotos, mantenha os nomes `obra-1.jpg` a `obra-5.jpg` e gere as variantes WebP correspondentes ou atualize os caminhos, dimensões e textos alternativos em `src/content.ts`. O logotipo e as cinco fotos da [prévia institucional](https://dw-engenharia.siteaudit.com.br/preview) são servidos a partir de cópias locais. Confirme com o cliente a versão definitiva do logotipo e as imagens para publicação. Substitua também o ícone do site se o caminho do logotipo mudar.

Confirme com o cliente o nome institucional, a área de atendimento, os serviços e o telefone antes da publicação. Atualize os metadados e os dados estruturados em `index.html` se essas informações mudarem. Quando houver domínio próprio, altere SITE_URL no ambiente do build para atualizar canonical, Open Graph e sitemap.

O formulário abre o WhatsApp com a mensagem preparada. A pessoa pode revisar o texto antes de enviá-lo na conversa.

## Ilustração da abertura

`public/media/arquitetura.jpg` foi criada com a ferramenta integrada ImageGen. O prompt foi:

> Wide 1536x1024 premium architectural visualization for a civil engineering website background. A large physically realistic isometric architectural scale model of an unfinished two-story contemporary Brazilian concrete house being constructed, precise layered slabs, exposed steel reinforcing rods, sandy concrete, dark window frames, many carefully detailed realistic architectural features. Three quarter view looking slightly down, building occupying right 65% of image, fully visible with space around it, left 35% nearly empty near-black graphite for overlay text, dark charcoal studio environment and dark matte concrete floor. Dramatic warm white key light from top right with deep elegant shadows, warm champagne highlights, gray steel, monochrome premium art direction. Delicate CAD dimension lines and grid along the foreground floor with NO letters or numbers. No people, no logos, no text, no marks. Photoreal, highly refined studio rendering.

## Entrega de produção

`npm run build` gera HTML pré-renderizado para a página inicial, as minutas em `/privacidade.html` e `/termos.html`, o template `/404.html` e os arquivos de indexação. Use o preview de produção para conferir essas páginas. A demonstração usa `noindex` por padrão. O arquivo `.env.example` reúne as configurações públicas de origem, indexação e analytics.

- [Relatório da auditoria](docs/AUDITORIA_PRODUCAO.md)
- [Configuração de deploy no Render](docs/DEPLOY_RENDER.md)
- [Checklist de entrega](docs/CHECKLIST_ENTREGA.md)

## Exportar o código-fonte

Execute `npm run export:source` para gerar `exports/dw-engenharia-source.zip`. O ZIP inclui o código atual do workspace, os assets publicados, os testes, a documentação e as configurações do projeto. O exportador usa uma lista de caminhos e extensões permitidos, ignora links simbólicos e exclui dependências instaladas, builds, histórico Git, referências de design, caches e relatórios. Arquivos de ambiente privados ficam fora do ZIP. O processo interrompe a exportação se identificar um padrão conhecido de credencial em um texto selecionado.

O build remove os artefatos intermediários de pré-renderização ao terminar. Para guardar resultados de uma auditoria, registre as métricas e conclusões em `docs/`.
