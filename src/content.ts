export const company = {
  name: 'DW Engenharia', area: 'Manaus e região metropolitana', phone: '(92) 99417-9490',
  whatsapp: 'https://wa.me/5592994179490',
  logo: '/media/dw-assinatura.webp',
  monogram: '/media/dw-monograma.webp',
  description: 'Engenharia civil, construção e reformas com responsabilidade técnica em cada etapa.',
}
export const nav = [['Início','inicio'],['Sobre','sobre'],['Serviços','servicos'],['Obras','obras'],['Contato','contato']]
export const services = [
  { title: 'Construção da fundação ao acabamento', text: 'Execução completa da construção, da base estrutural aos revestimentos e detalhes finais.' },
  { title: 'Execução de obras', text: 'Execução com planejamento de etapas, materiais e mão de obra, com acompanhamento de engenheiro civil.' },
  { title: 'Reformas residenciais e comerciais', text: 'Reformas em casas, apartamentos e espaços comerciais, com responsabilidade técnica durante a execução.' },
]
export const stages = [
  { title: 'Fundação', text: 'Sapatas e vigas de fundação distribuem as cargas da edificação e sustentam a estrutura.' },
  { title: 'Estrutura', text: 'Pilares, vigas, lajes e armaduras definem a forma e sustentam os pavimentos.' },
  { title: 'Construção', text: 'O fechamento das paredes define os ambientes e os vãos de portas e janelas.' },
  { title: 'Acabamento', text: 'Cobertura, esquadrias e revestimentos completam a edificação.' },
]
export const photos = [
  'Escoramento sob laje de concreto',
  'Armadura de aço em escada de concreto',
  'Trabalho de armação em escada',
  'Estrutura de concreto vista do canteiro',
  'Vista interna do escoramento da laje',
].map((alt, i) => {
  const [width, height] = [[1599,899], [780,1040], [1200,1600], [1600,1200], [1600,1200]][i]
  const base = '/media/obra-' + (i + 1)
  const widths = i === 1 ? [480] : [480, 640, 800, 1200]
  return {
    alt, width, height, src: base + '.jpg',
    srcSet: [...widths.map(size => base + '-' + size + '.webp ' + size + 'w'),
      ...(width > widths[widths.length - 1] ? [base + '.jpg ' + width + 'w'] : [])].join(', '),
  }
})
export const faqs = [
  ['Vocês fazem só construção ou também reforma?', 'Fazemos construções completas, execução de etapas específicas e reformas residenciais e comerciais.'],
  ['Onde a DW Engenharia atende?', 'Atendemos em Manaus e região metropolitana.'],
  ['Quem acompanha a obra?', 'Um engenheiro civil acompanha a execução do início ao fim, com responsabilidade técnica durante a obra.'],
]
