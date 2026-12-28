import { CLL, ORTEGA_OLL, ORTEGA_PBL } from './algs'
import { cases, demo, h, LINKS, list, move, p, practice, steps, table, tip, warn, type Article } from './types'

export const articles222: Article[] = [
  {
    id: '222-notacao', puzzle: '222', level: 'iniciante', title: 'Conheça o 2x2 e a notação', minutes: 5,
    summary: 'As letras que descrevem cada giro e o que muda por não haver centros.',
    links: [LINKS.wca],
    blocks: [
      p('O 2x2 só tem **8 cantos**. Não há centros para indicar a cor de cada lado, então quem manda é o primeiro canto que você escolhe: as outras peças se organizam em volta dele.'),
      h('Cada letra é uma face'),
      p('`R` é a direita (right), `L` a esquerda (left), `U` a de cima (up), `D` a de baixo (down), `F` a da frente (front) e `B` a de trás (back). A letra sozinha é um quarto de volta no **sentido horário**, como se você olhasse para aquela face.'),
      move('R: direita, sentido horário', 'R'), move("R': direita, sentido anti-horário", "R'", 'O apóstrofo inverte o sentido. Lê-se "R linha".'), move('U2: em cima, meia-volta', 'U2', 'O 2 significa dois quartos de volta.'), move('F: frente', 'F'),
      tip('No 2x2, girar `L` dá o mesmo resultado que girar `R` e virar o cubo. Por isso quase tudo se resolve só com R, U e F.'),
      h('Sua primeira sequência'),
      move("R U R' U'", "R U R' U' R U R' U' R U R' U' R U R' U' R U R' U' R U R' U'", 'Seis repetições trazem o cubo de volta ao início. É o melhor exercício de dedos que existe.'),
      practice('Faça as seis repetições três vezes seguidas sem consultar a tela e sem perder a conta.')
    ]
  },
  {
    id: '222-camadas', puzzle: '222', level: 'iniciante', title: 'Resolva com o método de camadas', minutes: 15,
    summary: 'Uma camada, depois a cor de cima, depois a posição dos cantos.',
    links: [LINKS.ortega],
    blocks: [
      p('São três etapas. Nos exemplos o branco fica **embaixo** e o amarelo em cima.'),
      h('1. Primeira camada'),
      p('Escolha um canto branco e deixe-o embaixo. Traga os outros três, um por vez, conferindo se as **cores laterais** dos vizinhos combinam. Posicione o canto em cima do lugar dele e olhe para onde o branco aponta.'),
      demo('Branco para a direita', "R U R'", undefined, 'firstLayer'), demo('Branco para a frente', "F' U' F", undefined, 'firstLayer'), demo('Branco para cima', "R U2 R' U' R U R'", undefined, 'firstLayer'),
      warn('Uma face branca com laterais que não combinam ainda não é uma camada. Confira cada par antes de seguir.'),
      h('2. Deixe o amarelo todo em cima'),
      p('Repita o **Sune** até a face de cima ficar amarela. Antes de cada repetição, posicione o cubo assim:'),
      list('**Um amarelo em cima:** ele fica na frente, à esquerda.', '**Nenhum amarelo em cima:** deixe um amarelo virado para a esquerda, no canto da frente à esquerda.', '**Dois amarelos em cima:** deixe um amarelo virado para a frente, no canto da frente à esquerda.'),
      demo('Sune', "R U R' U R U2 R'", 'Memorize como um movimento só: sobe, gira, desce, gira, sobe, gira duas, desce.'),
      h('3. Coloque os cantos no lugar'),
      p('Procure na camada de cima um lado com as duas cores iguais. Deixe esse par à **esquerda** e faça a sequência abaixo. Se não houver nenhum par, faça uma vez de qualquer lado: o par aparece.'),
      demo('Trocar dois cantos vizinhos', "R U R' U' R' F R2 U' R' U' R U R' F'", 'No fim, gire a camada de cima até tudo se alinhar.'),
      practice('Resolva cinco vezes seguidas com o texto fechado. Só depois comece a olhar o cronômetro.')
    ]
  },
  {
    id: '222-ortega', puzzle: '222', level: 'intermediario', title: 'Ortega: 12 algoritmos que mudam tudo', minutes: 25,
    summary: 'Monte só uma face, oriente a oposta e resolva as duas camadas de uma vez.',
    links: [LINKS.ortega],
    blocks: [
      p('No método de camadas você gasta tempo combinando as laterais da primeira camada. O **Ortega** dispensa isso: basta uma **face** de uma cor. As duas camadas são acertadas juntas no fim.'),
      steps('**Face:** quatro cantos brancos embaixo, sem se importar com as laterais.', '**OLL:** amarelo todo em cima, com 1 de 7 algoritmos.', '**PBL:** as duas camadas no lugar, com 1 de 5 algoritmos.'),
      h('OLL: oriente a face de cima'),
      p('Compare a face de cima e as tarjas laterais com o desenho. Gire só a camada de cima até bater.'),
      cases('oll', ORTEGA_OLL),
      tip('No **H**, o algoritmo de 5 giros mexe na ordem da camada de baixo. No Ortega isso não atrapalha, porque o PBL vem depois.'),
      h('PBL: permute as duas camadas'),
      p('Conte os **pares prontos** (dois adesivos iguais lado a lado) nas laterais de cada camada. Uma camada tem quatro pares (pronta), um par (cantos vizinhos trocados) ou nenhum (cantos opostos trocados).'),
      cases('3d', ORTEGA_PBL),
      table(['Camada de cima', 'Camada de baixo', 'Algoritmo'], ['1 par, atrás', '1 par, atrás', "R2 U' R2 U2 F2 U' R2"], ['nenhum par', 'nenhum par', 'R2 F2 R2'], ['1 par, na frente', 'nenhum par', "R U' R F2 R' U R'"], ['1 par, à esquerda', 'pronta', "R U R' U' R' F R2 U' R' U' R U R' F'"], ['nenhum par', 'pronta', "F R U' R' U' R U R' F' R U R' U' R' F R F'"]),
      practice('Aprenda primeiro os três PBL mais curtos. Depois treine reconhecer: embaralhe, faça a face e diga em voz alta o caso antes de executar.')
    ]
  },
  {
    id: '222-inspecao', puzzle: '222', level: 'intermediario', title: 'Planeje a face inteira na inspeção', minutes: 8,
    summary: 'Quinze segundos bastam para começar sem parar.',
    links: [LINKS.wca],
    blocks: [
      p('Em competição você tem até **15 segundos** para observar antes de começar. No 2x2, a primeira face costuma sair em poucos giros: dá para planejá-la por completo.'),
      steps('Procure a cor com mais adesivos já juntos. Não se prenda ao branco.', 'Imagine o primeiro giro e pergunte onde foi parar cada canto dessa cor.', 'Siga até fechar a face e repita a sequência inteira mentalmente.', 'Só então solte a barra e execute sem olhar para os cantos que já planejou.'),
      demo('Exemplo: três cantos prontos', "R U' R'", 'O canto que falta está em cima. Preveja os três giros e já olhe para a face de cima enquanto executa.', 'firstLayer'),
      tip('Ligue a inspeção de 15 segundos no cronômetro. Pelas regras da WCA, começar entre 15 e 17 segundos soma 2 segundos, e depois disso a tentativa é anulada. O CuboLab aplica a mesma regra.'),
      practice('Em 10 embaralhamentos, planeje a face, feche os olhos e execute. Conte quantas saíram certas. Ao passar de 7, comece a prever também o OLL.')
    ]
  },
  {
    id: '222-cll', puzzle: '222', level: 'avancado', title: 'CLL e EG: termine com um algoritmo', minutes: 20,
    summary: 'Como funcionam os métodos dos cubistas mais rápidos e por onde começar.',
    links: [LINKS.cll, LINKS.eg],
    blocks: [
      p('No **CLL** você monta a primeira **camada** completa e resolve toda a última com um único algoritmo, orientando e permutando ao mesmo tempo. São cerca de 42 casos.'),
      p('O **EG** vai além: aceita a camada de baixo com cantos fora de ordem. O CLL é o caso em que ela está pronta, o **EG-1** cobre dois vizinhos trocados e o **EG-2**, dois opostos trocados. O conjunto passa de 100 algoritmos.'),
      h('Um primeiro lote de CLL'),
      p('Vários você já conhece do Ortega. A diferença é reconhecer também **onde estão as laterais**, para saber quando cada um termina o cubo.'),
      cases('3d', CLL),
      h('Como estudar sem se perder'),
      steps('Aprenda por família: Sune, Antisune, H, Pi, U, T e L.', 'Dentro da família, reconheça pela relação entre dois adesivos, e não pelo cubo todo.', 'Só some novos casos quando os antigos saírem em menos de 1,5 segundo.', 'Complete o CLL antes do EG-1. O EG-2 é o que menos aparece no treino do dia a dia.'),
      practice('Escolha uma família por semana. Use o embaralhador, monte a camada e anote quantas vezes o caso da semana apareceu e saiu sem hesitar.')
    ]
  }
]
