import { FOUR } from './algs'
import { demo, h, LINKS, list, move, p, practice, steps, table, tip, warn, type Article } from './types'

export const articles444: Article[] = [
  {
    id: '444-notacao', puzzle: '444', level: 'iniciante', title: 'Conheça o 4x4 e a notação', minutes: 8,
    summary: 'Centros que se movem, meios em dobro e giros largos.',
    links: [LINKS.wca, LINKS.four],
    blocks: [
      p('O 4x4 tem **24 centros**, **24 meios** e **8 cantos**. A ideia da **redução** é juntar os centros, emparelhar os meios e então resolver como um 3x3.'),
      warn('Aqui nenhum centro é fixo. Você precisa saber de cor o esquema: branco oposto ao amarelo, azul oposto ao verde, vermelho oposto ao laranja. Com branco embaixo e verde na frente, o laranja fica à direita.'),
      h('Os giros novos'),
      p('Letras simples giram só a camada de fora, como no 3x3. Com **w** (de wide, larga) giram as **duas** camadas daquele lado. `2R` gira só a fatia interna da direita.'),
      move('Rw: duas camadas da direita', 'Rw'), move('Uw: duas camadas de cima', 'Uw'), move('2R: só a fatia interna', '2R'),
      practice("Execute `Rw U Rw' U'` devagar até não confundir mais giro simples com giro largo.")
    ]
  },
  {
    id: '444-centros', puzzle: '444', level: 'iniciante', title: 'Passo 1: os seis centros', minutes: 15,
    summary: 'Forme barras de duas peças e junte-as sem desfazer o que está pronto.',
    links: [LINKS.four],
    blocks: [
      p('Cada centro tem quatro peças. Monte primeiro **barras** de duas e depois una duas barras. Comece pelo branco, faça o amarelo do lado oposto e só então os quatro restantes.'),
      demo('Trocar duas barras', FOUR.centerBars, 'A fatia sobe, a face de cima dá meia-volta e a fatia desce. Uma barra entra e a outra sai.', 'centers'),
      steps('Branco: forme uma barra, forme outra, junte.', 'Amarelo: igual, sempre devolvendo a fatia que você tirou do centro branco.', 'Laterais: com branco e amarelo dos lados, os giros largos da direita não os estragam, e sobra o anel dos quatro restantes.', 'Confira a ordem das cores antes de fechar o último.'),
      h('E se eu montar na ordem errada?'),
      p('Acontece com todo mundo. Dois consertos resolvem sem recomeçar:'),
      demo('Centros vizinhos trocados (cima e frente)', FOUR.centerSwapUF, undefined, 'centers'),
      demo('Centros opostos trocados (esquerda e direita)', FOUR.centerSwapLR, undefined, 'centers'),
      tip('Tire a dúvida sobre a ordem olhando um **canto**: ele mostra três cores vizinhas e nunca mente.'),
      practice('Monte só os centros 10 vezes. Meta: menos de 2 minutos sem errar o esquema.')
    ]
  },
  {
    id: '444-meios', puzzle: '444', level: 'iniciante', title: 'Passo 2: emparelhe os meios', minutes: 15,
    summary: 'Doze pares, sempre com o mesmo movimento de vai e volta.',
    links: [LINKS.four],
    blocks: [
      p('Cada meio do 3x3 aqui são **duas peças** iguais. Você vai alinhar as duas em uma fatia, guardar o par pronto e desfazer a fatia para recuperar os centros.'),
      demo('Fatia, troca, volta', FOUR.pairSimple, '1) A fatia junta o par. 2) O par pronto sai e um par ruim entra no lugar. 3) A fatia volta e os centros se refazem.', 'edges'),
      warn('Nunca volte a fatia antes de tirar o par pronto dali, ou ele se separa de novo.'),
      h('Quando as duas peças estão na mesma altura'),
      p('Se a cor não casa ao girar a fatia, uma das peças está virada. Vire o meio da frente à direita e tente de novo:'),
      demo('Os dois últimos meios', FOUR.pairFlip, 'A fatia desalinha os centros, o meio é virado e a volta da fatia fecha os dois pares.', 'edges'),
      p(`O miolo desse algoritmo, \`${FOUR.flip}\`, serve sempre que você precisar virar o meio da frente à direita.`),
      practice('Conte em voz alta os pares prontos até 12. Pular a conferência é o que faz descobrir um par aberto lá no fim.')
    ]
  },
  {
    id: '444-paridades', puzzle: '444', level: 'iniciante', title: 'Passo 3: fase 3x3 e paridades', minutes: 15,
    summary: 'Dois casos que não existem no 3x3 e como sair deles.',
    links: [LINKS.four, LINKS.parity],
    blocks: [
      p('Com centros e meios prontos, use **só giros das camadas de fora** e resolva como um 3x3. Mas em parte das resoluções aparece algo impossível no cubo comum: é a **paridade**. Ela vem de como os meios foram pareados e não é erro seu.'),
      h('Paridade de OLL'),
      p('Um **único meio virado** na última camada. Você nota ao fazer a cruz amarela: há um ou três meios amarelos em cima, quando deveriam ser zero, dois ou quatro.'),
      demo('Meio virado na frente', FOUR.ollParity, 'Segure o meio errado na frente. Ele também mexe em outras peças de cima, então faça antes de terminar o OLL.'),
      tip('Aprenda por ritmo: entre cada giro largo há sempre um `U2`. Decore só a sequência dos giros largos.'),
      h('Paridade de PLL'),
      p('Na troca final, **dois meios** ou **dois cantos** sobram trocados. No 3x3 isso não acontece.'),
      demo('Meios da frente e de trás trocados', FOUR.pllParity, 'Apenas meias-voltas. Se restar um caso comum de PLL, resolva em seguida.'),
      table(['O que você vê', 'O que fazer'], ['1 ou 3 meios amarelos em cima', 'Paridade de OLL'], ['Só 2 meios trocados', 'Paridade de PLL'], ['Só 2 cantos trocados', 'Paridade de PLL e depois o PLL que sobrar']),
      practice('Faça a paridade de PLL duas vezes seguidas: o cubo volta ao lugar. Ótimo para memorizar sem precisar embaralhar.')
    ]
  },
  {
    id: '444-reducao', puzzle: '444', level: 'intermediario', title: 'Redução eficiente e pareamento 3-2-3', minutes: 15,
    summary: 'Vários pares por fatia, em vez de um de cada vez.',
    links: [LINKS.fourFast],
    blocks: [
      p('Parear um meio por vez gasta duas fatias por par. No **3-2-3**, uma ida e volta da fatia rende vários.'),
      steps('**3:** gire a fatia alinhando três pares e, ao voltar, saia com os três prontos.', '**2:** repita com os meios que restam, fechando mais dois.', '**3:** termine com os três últimos em mais uma ida e volta.'),
      demo('O bloco básico, encadeado', FOUR.pairSimple, 'Antes de voltar a fatia, já procure o parceiro da peça que acabou de entrar. É ele que vira o próximo par.', 'edges'),
      h('Centros sem pausa'),
      list('Planeje o primeiro centro inteiro na inspeção.', 'Procure barras já formadas antes de criar novas.', 'Nos quatro últimos, faça primeiro dois vizinhos: sobra mais liberdade.'),
      h('Os dois últimos meios'),
      p('Com só dois meios abertos, eles sempre se resolvem juntos. Deixe-os na frente, à esquerda e à direita.'),
      demo('Dois últimos', FOUR.pairFlip, undefined, 'edges'),
      practice('Cronometre só a redução em 10 resoluções. Separe centros de meios para saber qual treinar.')
    ]
  },
  {
    id: '444-yau', puzzle: '444', level: 'avancado', title: 'Método Yau', minutes: 20,
    summary: 'A cruz nasce durante a redução e a fase 3x3 começa sem pausa.',
    links: [LINKS.yau, LINKS.fourFast],
    blocks: [
      p('Popularizado por Robert Yau, é o método mais usado no 4x4. O truque é resolver parte da **cruz** no meio da redução, quando ela custa quase nada.'),
      steps('**Dois centros opostos:** branco e amarelo.', '**Três meios da cruz:** pareie três dos quatro meios brancos e encaixe-os em volta do centro branco, que fica à esquerda.', '**Quatro centros restantes:** só com giros largos da direita e giros de cima, para não tocar na cruz.', '**Último meio da cruz:** pareie e encaixe. Agora a cruz vai para baixo.', '**Oito meios restantes:** use o 3-2-3. A camada de baixo está pronta, então tudo o que interessa está à vista.', '**Fase 3x3:** a cruz já existe. Comece direto no F2L.'),
      h('Por que é mais rápido'),
      table(['Redução comum', 'Yau'], ['Procura meios em 12 lugares', 'Procura em 8, sem olhar para baixo'], ['Pausa para planejar a cruz', 'A cruz já está pronta'], ['Centros com liberdade total', 'Centros restritos a Rw e U']),
      demo('Centros sem tocar na esquerda', FOUR.centerBars, 'Observe que a face esquerda, onde fica a cruz parcial, não se mexe.', 'centers'),
      warn('Respeite a ordem das cores nos três meios da cruz. Se um entrar trocado, o F2L inteiro fica impossível.'),
      practice('Faça 5 resoluções lentas parando ao fim de cada etapa para conferir. Só cronometre quando não precisar mais da lista.')
    ]
  },
  {
    id: '444-fluidez', puzzle: '444', level: 'avancado', title: 'Paridade rápida e look-ahead', minutes: 12,
    summary: 'Reconheça cedo, execute sem quebrar o ritmo e meça as etapas.',
    links: [LINKS.fourFast, LINKS.parity],
    blocks: [
      p('No nível avançado, a paridade não é surpresa: é só mais um algoritmo. A diferença está em **reconhecer antes** e executar sem hesitar.'),
      h('Paridade de OLL'),
      p('Durante a inserção do último par do F2L, conte os meios amarelos que ficarão em cima. Número ímpar? Já posicione as mãos.'),
      demo('Execute em blocos', FOUR.ollParity, 'Divida em três: a entrada com a rotação, o miolo com Lw e a saída.'),
      h('Paridade de PLL'),
      p('Casos com só dois meios ou dois cantos trocados indicam paridade. Faça-a primeiro e reconheça o PLL que sobra durante o último `Uw2`.'),
      demo('Só meias-voltas', FOUR.pllParity),
      h('Onde está o tempo'),
      table(['Etapa', 'Referência em 1 min'], ['Centros e cruz parcial', '22 s'], ['Meios', '15 s'], ['Fase 3x3', '23 s']),
      p('São proporções aproximadas para achar o seu ponto fraco. A maioria perde mais tempo nos centros do que imagina.'),
      practice('Faça 10 paridades de OLL seguidas, com um embaralhamento qualquer da última camada entre elas. Meta: menos de 5 segundos cada.')
    ]
  }
]
