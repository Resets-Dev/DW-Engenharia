import { renderToString } from 'react-dom/server'
import App from './App'
import { company } from './content'
import { legalPaths } from './legalPaths'
export { legalPaths }

const articles = {
  privacidade: {
    title: 'Política de Privacidade',
    sections: [
      ['Formulário de orçamento', 'Os campos incluem nome, tipo de serviço, etapa, área aproximada, bairro ou cidade e descrição. O navegador usa essas informações para montar o texto do pedido e abrir o WhatsApp. O site não tem banco de dados nem endpoint de orçamento. O WhatsApp recebe o texto no link de abertura. Você decide se envia a mensagem na conversa. Evite inserir documentos, dados sensíveis e informações de terceiros.'],
      ['Contato e atendimento', 'A DW Engenharia usa as informações recebidas na conversa para entender sua solicitação, responder e avaliar o orçamento. O WhatsApp é um serviço externo com regras próprias de privacidade. O Render entrega os arquivos do site e pode tratar dados técnicos, como IP e informações de requisição, para operação e segurança da hospedagem.'],
      ['Cookies e preferências', 'O site funciona sem cookies de análise por padrão. Se a empresa habilitar o Google Analytics, a página inicial solicitará sua escolha antes de carregar a ferramenta. A preferência é guardada no navegador e pode ser alterada pelo rodapé da página inicial. A medição registra interações gerais, sem incluir os campos do orçamento. Recusar ou revogar é possível a qualquer momento.'],
      ['Direitos e contato', 'Você pode pedir informações sobre o tratamento, confirmação e acesso, correção, bloqueio, anonimização, eliminação e portabilidade, conforme a LGPD e quando aplicável. Pode também revogar o consentimento e apresentar petição à ANPD. Para encaminhar um pedido à DW Engenharia, use o WhatsApp institucional indicado abaixo.'],
      ['Informações em revisão', 'A identificação formal do controlador, o canal definitivo de privacidade, as bases legais aplicáveis e os períodos de retenção das conversas e registros dependem de confirmação da empresa.'],
    ],
  },
  termos: {
    title: 'Termos de Uso',
    sections: [
      ['Finalidade do site', 'O site apresenta os serviços da DW Engenharia, registros de obras e um estudo conceitual das etapas de construção. O conteúdo informativo não substitui a avaliação técnica específica de uma obra.'],
      ['Pedidos de orçamento', 'O formulário prepara uma mensagem para o WhatsApp. O pedido abre uma conversa para avaliação do serviço. A contratação e suas condições dependem de acordo posterior entre as partes.'],
      ['Imagens e conteúdo', 'A marca, fotografias, textos e demais materiais estão sujeitos aos direitos de seus titulares. Para reutilização, verifique as autorizações aplicáveis. A imagem arquitetônica da abertura e a experiência 3D são estudos conceituais.'],
      ['Serviços externos e responsabilidades', 'O WhatsApp e outros destinos externos seguem seus próprios termos e políticas. Revise as informações antes de encaminhá-las e evite publicar dados de terceiros sem autorização. A legislação aplicável rege as responsabilidades e os direitos das partes.'],
      ['Contato', 'Para dúvidas sobre o site, os serviços ou estes termos, use o WhatsApp institucional indicado abaixo.'],
    ],
  },
} as const

export function renderHome() {
  // The document already provides the responsive image and font preloads.
  return renderToString(<App />).replace(/^(?:<link rel="preload" as="image"[^>]*\/>)+/, '')
}

export function renderPage(page: keyof typeof articles | '404') {
  const article = page === '404' ? null : articles[page]
  return renderToString(<>
    <a className="skip" href="#main">Pular para o conteúdo</a>
    <header className="document-header"><div className="shell header-inner">
      <a className="brand" href="/"><img src={company.logo} width="48" height="48" alt=""/><span>DW<span className="brand-sub">ENGENHARIA</span></span></a>
      <nav aria-label="Principal"><a href="/#servicos">Serviços</a><a href="/#contato">Orçamento</a></nav>
    </div></header>
    <main id="main" className={article ? 'section document-page shell' : 'section missing-page'} tabIndex={-1}>
      {article ? <>
        <p className="eyebrow">DW Engenharia</p><h1>{article.title}</h1>
        <p className="document-notice">Minuta sujeita à validação da DW Engenharia.</p>
        {article.sections.map(([title, body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
        <a className="button outline" href={company.whatsapp}>{company.phone} · WhatsApp</a>
      </> : <div className="shell">
        <p className="eyebrow">Erro 404</p><h1>Página não encontrada.</h1>
        <p>O endereço pode ter mudado. Volte à página inicial para conhecer nossos serviços e obras.</p>
        <a className="button primary" href="/">Voltar à página inicial</a>
      </div>}
    </main>
    <footer><nav className="shell document-footer" aria-label="Rodapé">
      <a href="/">Início</a><a href={legalPaths.privacidade}>Política de Privacidade</a><a href={legalPaths.termos}>Termos de Uso</a>
    </nav></footer>
  </>).replace(/^(?:<link rel="preload" as="image"[^>]*\/>)+/, '')
}
