# Checklist de entrega da Resets Dev

Duplique este checklist em cada projeto. Registre ambiente, data, evidência e responsável por pendências. Atualize o estado após homologação e novamente após a publicação.

Estados permitidos: **Implementado e testado**, **Implementado, aguardando validação**, **Pendente** e **Não aplicável**. Justifique a ausência de um requisito e registre a evidência de aprovação para alterações externas.

| Requisito | Estado neste projeto | Evidência ou próxima verificação |
| --- | --- | --- |
| Política de privacidade | Implementado, aguardando validação | Minuta estática em /privacidade.html. Confirmar controlador, canal, bases legais e retenção. |
| Termos de uso | Implementado, aguardando validação | Minuta estática em /termos.html. Obter aprovação da empresa. |
| Credenciais e .gitignore | Implementado e testado | Busca por padrões em fontes e build e verificação de arquivos rastreados. |
| HTTPS e cabeçalhos | Implementado, aguardando validação | HTTPS público consultado. Aplicar e verificar cabeçalhos no Render após autorização. |
| Consentimento | Implementado, aguardando validação | Configuração desativada por padrão. Validar propriedade e autorização antes de ativar. |
| Metadados e SEO local | Implementado e testado | HTML gerado com canonical, Open Graph e dados da empresa. |
| Prévia social | Implementado, aguardando validação | JPEG 1200 × 630 local. Conferir preview nos serviços após publicação. |
| Favicons | Implementado e testado | ICO, PNG e Apple Touch Icon no build. |
| Indexação e sitemap | Implementado, aguardando validação | Ativar indexação após aprovação e verificar propriedade no Search Console. |
| Imagens acessíveis | Implementado e testado | Alt, dimensões, navegação de galeria, alternativa textual da cena. |
| Otimização de imagens | Implementado e testado | WebP responsivo, versões JPEG completas para ampliação e prioridade do hero. |
| Performance | Implementado, aguardando validação | Consultar Lighthouse local e medir INP e FPS em campo. |
| Contraste e teclado | Implementado e testado | Auditar Lighthouse, foco, erros e teclado. A auditoria automatizada cobre parte da WCAG. |
| Mobile | Implementado, aguardando validação | Matriz Playwright. Homologar Safari iOS e Chrome Android em aparelhos. |
| 404 | Implementado, aguardando validação | HTML personalizado e HTTP 404 em preview. Confirmar tratamento no CDN. |
| Navegação e links | Implementado e testado | Âncoras, rotas legais, mídia e telefone institucional. |
| Formulário | Implementado e testado | Teste de validação, encoding, deduplicação e link de recuperação. |
| Anti-spam de endpoint | Não aplicável | O navegador prepara um link. A aplicação não recebe envios. |
| Analytics | Implementado, aguardando validação | Eventos opcionais. Ativação depende de autorização e identificação da propriedade. |
| Conversão e CTAs | Implementado e testado | CTAs para obras e orçamento, seleção de serviço e link WhatsApp. |
| SEO técnico | Implementado e testado | HTML institucional sem JavaScript, Schema.org e controles de indexação. |
| Manutenção de dependências | Implementado e testado | TypeScript, ESLint, build e npm audit. |
| QA em Firefox | Pendente | Rodar em ambiente com Firefox automatizável. |
| Publicação e rollback | Pendente | Exigem autorização, acesso e validação em ambiente externo. |
