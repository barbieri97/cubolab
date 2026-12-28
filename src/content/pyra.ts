import { PYRA_INSERT, PYRA_L4E, PYRA_LL } from './algs'
import { cases, demo, h, LINKS, list, move, p, practice, steps, table, tip, warn, type Article } from './types'

export const articlesPyra: Article[] = [
  {
    id: 'pyra-notacao', puzzle: 'pyra', level: 'iniciante', title: 'Conheça a pirâmide e a notação', minutes: 6,
    summary: 'Quatro vértices, giros de um terço e pontas que giram sozinhas.',
    links: [LINKS.wca],
    blocks: [
      p('A pirâmide (Pyraminx) tem **4 pontas**, **4 centros** logo abaixo delas e **6 meios** com duas cores. As pontas são triviais e os centros só giram no lugar. O desafio está todo nos seis meios.'),
      h('Giros'),
      p('Aqui as letras indicam **vértices**, não faces: `U` em cima, `L` à esquerda, `R` à direita e `B` atrás. Cada giro é de **um terço de volta** (120°), no sentido horário visto de fora do vértice.'),
      move('U', 'U'), move('R', 'R'), move("L'", "L'", 'O apóstrofo inverte o sentido.'),
      p('Letra **minúscula** gira só a ponta: `u`, `l`, `r`, `b`.'),
      move('u: só a ponta', 'u'),
      tip('Não existe meia-volta: dois giros no mesmo sentido equivalem a um no sentido contrário.'),
      practice("Faça `R U R' U'` três vezes: a pirâmide volta ao início.")
    ]
  },
  {
    id: 'pyra-camadas', puzzle: 'pyra', level: 'iniciante', title: 'Resolva por camadas', minutes: 15,
    summary: 'Pontas, centros, base e os três meios de cima.',
    links: [LINKS.pyra, LINKS.pyraAdv],
    blocks: [
      h('1. Pontas'),
      p('Gire cada ponta até ela combinar com o centro logo abaixo. São no máximo quatro giros.'),
      demo('Acertar as pontas', "u l' r b'", undefined, 'tips'),
      h('2. Centros da base'),
      p('Escolha a cor de baixo (nos exemplos, amarelo). Gire `L`, `R` e `B` até os três centros mostrarem essa cor **embaixo**. Qual cor é? A que não aparece no centro do vértice de cima.'),
      demo('Acertar os centros', "R L'", undefined, 'pyraCenters'),
      h('3. Meios da base'),
      p('Ache em cima um meio com a cor da base e deixe a vaga dele na frente. Gire `U` até a **cor da base aparecer na face da frente**. O meio estará à direita ou à esquerda, e cada lado tem seu encaixe.'),
      cases('3d', PYRA_INSERT, { mask: 'pyraBase' }),
      p('Se um meio da base estiver no lugar errado ou virado, encaixe outro no lugar dele: ele sobe e você o recoloca.'),
      h('4. Os três meios de cima'),
      p('Gire `U` até o centro de cima combinar com as faces. Se os meios não estiverem certos, eles giram em ciclo. Um destes dois costuma bastar para começar:'),
      cases('3d', PYRA_LL.slice(0, 2)),
      tip('Repetir o mesmo ciclo duas vezes equivale a fazer o ciclo contrário. Com um só algoritmo e paciência você já termina muitos casos. Os outros estão no próximo artigo.'),
      practice('Resolva cinco vezes seguidas. Meta: menos de 1 minuto cada.')
    ]
  },
  {
    id: 'pyra-ultima', puzzle: 'pyra', level: 'intermediario', title: 'Última camada: os cinco casos', minutes: 12,
    summary: 'Reconheça e resolva os três últimos meios com um algoritmo.',
    links: [LINKS.pyra],
    blocks: [
      p('Com a base pronta e o centro de cima alinhado, restam só **cinco** situações, fora a resolvida. Quatro são ciclos de três meios, e uma tem dois meios virados no lugar.'),
      cases('3d', PYRA_LL),
      h('Como reconhecer'),
      steps('Alinhe o centro de cima com as faces.', 'Algum meio está certo? Então os outros dois estão virados: é o último caso.', 'Nenhum está certo? É um ciclo. Veja para onde vai o meio da frente à esquerda e se ele chega virado.'),
      tip('Estes algoritmos foram calculados pelo próprio CuboLab, que testou todas as sequências de R, L e U. Não existe versão mais curta com esses giros.'),
      practice('Faça cada algoritmo e, na sequência, o que o desfaz. Identificar o par contrário fixa os dois.')
    ]
  },
  {
    id: 'pyra-keyhole', puzzle: 'pyra', level: 'intermediario', title: 'Keyhole: use a vaga aberta', minutes: 10,
    summary: 'Deixe um espaço na base e use-o para encaixar o resto.',
    links: [LINKS.pyraAdv],
    blocks: [
      p('No **keyhole** (buraco de fechadura) você resolve os centros e só **dois** meios da base. A vaga que sobra vira área de manobra: por ela passam os meios de cima, sem algoritmos longos.'),
      steps('Pontas e centros, como sempre.', 'Dois meios da base. Deixe a vaga na frente.', 'Leve um meio de cima ao lugar usando a vaga.', 'Restam três peças em ciclo. Feche com um dos algoritmos abaixo.'),
      cases('3d', PYRA_L4E.slice(0, 4)),
      p('Todos têm quatro giros. Os três meios envolvidos trocam de lugar e o quarto não se mexe.'),
      practice('Faça 10 resoluções com a vaga sempre na frente. Depois tente escolher qual vaga deixar olhando na inspeção.')
    ]
  },
  {
    id: 'pyra-l4e', puzzle: 'pyra', level: 'avancado', title: 'L4E: os quatro últimos meios', minutes: 20,
    summary: 'Um V na base e um único algoritmo para o resto.',
    links: [LINKS.pyraAdv, LINKS.pyra],
    blocks: [
      p('**L4E** (last four edges) começa com um **V**: os centros da base e dois meios. Os quatro meios que faltam saem de uma vez.'),
      p('Primeiro alinhe o centro de cima. Depois classifique: três peças em ciclo, duas trocas simultâneas ou peças viradas no lugar. A seguir, uma seleção dos casos mais curtos.'),
      cases('3d', PYRA_L4E),
      tip("Vários são dois gatilhos seguidos, um de cada mão: `R U R'` e `L' U' L`. Aprenda os gatilhos e os casos vêm de brinde."),
      h('Reconhecimento'),
      list('Olhe primeiro a **vaga da frente**: a peça certa está nela? Virada?', 'Depois compare os dois meios visíveis de cima com as faces.', 'O de trás você deduz, sem girar a pirâmide.'),
      practice('Monte só o V a partir de 20 embaralhamentos. Ele precisa sair em até 5 giros para o L4E compensar.')
    ]
  },
  {
    id: 'pyra-inspecao', puzzle: 'pyra', level: 'avancado', title: 'Inspeção e escolha de método', minutes: 10,
    summary: 'Veja o começo inteiro antes de soltar a barra.',
    links: [LINKS.wca, LINKS.pyraAdv],
    blocks: [
      p('Em um quebra-cabeça que se resolve em cerca de 10 giros, a **inspeção decide o tempo**. Use os 15 segundos inteiros enquanto treina.'),
      steps('Anote mentalmente as pontas erradas. Deixe-as para o fim, junto com o último algoritmo.', 'Ache os giros que acertam os centros.', 'Siga dois meios da base durante esses giros.', 'Escolha o V que usa menos giros, em qualquer cor.', 'Tente prever o caso que vai sobrar.'),
      table(['Se você vê…', 'Prefira'], ['Dois meios da base já juntos dos centros', 'V e L4E'], ['Três meios de cima quase prontos', 'Resolver o topo primeiro'], ['Nada pronto', 'Keyhole, que perdoa mais']),
      demo('Pontas junto com o final', "R U' R' L' U L u r'", 'As pontas giram no embalo do último algoritmo, sem reposicionar as mãos.'),
      warn('Um V planejado pela metade costuma ser mais lento que um método simples planejado inteiro.'),
      practice('Execute o V de olhos fechados em 10 embaralhamentos. Quando acertar 8, comece a prever também o caso final.')
    ]
  }
]
