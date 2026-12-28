import { F2L, OLL, OLL_CORNERS, OLL_EDGES, PLL, pllNamed } from './algs'
import { cases, demo, h, LINKS, list, move, p, practice, steps, table, tip, warn, type Article } from './types'

const twist = "R' D' R D"
export const articles333: Article[] = [
  {
    id: '333-notacao', puzzle: '333', level: 'iniciante', title: 'Conheça o 3x3 e a notação', minutes: 8,
    summary: 'Centros, meios, cantos e como ler qualquer algoritmo.',
    links: [LINKS.wca],
    blocks: [
      p('O 3x3 tem três tipos de peça: **6 centros**, que não saem do lugar e definem a cor de cada face; **12 meios**, com duas cores; e **8 cantos**, com três. Um canto nunca vira meio, então resolver é levar cada peça ao lugar dela, e não pintar faces.'),
      h('Giros das faces'),
      p('`R` direita, `L` esquerda, `U` cima, `D` baixo, `F` frente, `B` trás. A letra sozinha é um quarto de volta **horário**, visto de frente para aquela face. Com apóstrofo (`R\'`), anti-horário. Com 2 (`R2`), meia-volta.'),
      move('R', 'R'), move("U'", "U'"), move('F2', 'F2'), move('L', 'L', 'Repare: o lado esquerdo desce. O horário é sempre visto de frente para a própria face.'),
      h('Giros largos, fatias e rotações'),
      p('Letra minúscula (`r`) ou com w (`Rw`) gira **duas camadas**. `M` gira a fatia do meio na direção de L. `x`, `y` e `z` viram o cubo inteiro.'),
      move('r: duas camadas', 'r'), move('M: fatia do meio', 'M'), move('y: cubo inteiro', 'y'),
      practice("Leia e execute `R U R' U'` seis vezes: o cubo volta ao início. Depois faça o mesmo com a mão esquerda: `L' U' L U`.")
    ]
  },
  {
    id: '333-primeira-camada', puzzle: '333', level: 'iniciante', title: 'Passo 1: cruz branca e cantos', minutes: 15,
    summary: 'A primeira camada completa, com as laterais no lugar certo.',
    links: [LINKS.wca],
    blocks: [
      h('A margarida'),
      p('Segure o centro **amarelo em cima** e leve os quatro meios brancos para em volta dele. Parece uma margarida: miolo amarelo, pétalas brancas. Ainda não se preocupe com a outra cor de cada meio.'),
      h('A cruz'),
      p('Olhe a cor lateral de uma pétala e gire a camada de cima até ela encontrar o **centro da mesma cor**. Então dê meia-volta nessa face: a pétala desce para junto do centro branco. Repita com as outras três.'),
      demo('Descendo uma pétala', 'F2', 'O verde da lateral já está sobre o centro verde. Uma meia-volta resolve.', 'cross'),
      warn('O erro clássico é fazer uma cruz branca cujas laterais não batem com os centros. Confira as quatro antes de seguir.'),
      h('Os cantos brancos'),
      p('Com o branco embaixo, ache um canto branco na camada de cima e leve-o para cima do lugar dele, entre os dois centros das suas cores. Para onde o branco aponta?'),
      demo('Branco para a direita', "R U R'", undefined, 'firstLayer'), demo('Branco para a frente', "F' U' F", undefined, 'firstLayer'), demo('Branco para cima', "R U2 R' U' R U R'", undefined, 'firstLayer'),
      tip("Quer decorar uma coisa só? Repita `R U R' U'` até o canto encaixar. Demora um pouco mais, mas sempre funciona."),
      p('Se um canto branco estiver embaixo no lugar errado, faça `R U R\'` com ele na frente à direita para tirá-lo e siga normalmente.'),
      practice('Monte só a primeira camada 10 vezes. A meta é não quebrar a cruz em nenhuma.')
    ]
  },
  {
    id: '333-segunda-camada', puzzle: '333', level: 'iniciante', title: 'Passo 2: a camada do meio', minutes: 10,
    summary: 'Dois algoritmos espelhados encaixam os quatro meios.',
    links: [LINKS.wca],
    blocks: [
      p('Procure na camada de cima um meio **sem amarelo**. Gire a camada de cima até a cor da frente dele encontrar o centro igual, formando uma linha vertical. Agora veja a cor de cima do meio: ela combina com o centro da direita ou da esquerda?'),
      demo('Vai para a direita', "U R U' R' U' F' U F", 'O meio se afasta do encaixe, o canto sobe para buscá-lo e os dois descem juntos.', 'f2l'),
      demo('Vai para a esquerda', "U' L' U L U F U' F'", 'É o mesmo raciocínio, espelhado.', 'f2l'),
      p('Se não sobrar meio sem amarelo em cima e a camada ainda não estiver pronta, há um meio **preso** no lugar errado ou virado. Coloque-o na frente à direita e faça o primeiro algoritmo uma vez para soltá-lo.'),
      tip('Não decore só as letras: acompanhe o par canto e meio na animação. É essa ideia que vira o F2L no nível intermediário.'),
      practice('Faça os dois algoritmos com os olhos fechados, cinco vezes cada um.')
    ]
  },
  {
    id: '333-ultima-camada', puzzle: '333', level: 'iniciante', title: 'Passo 3: a última camada', minutes: 20,
    summary: 'Cruz amarela, meios, posição dos cantos e o giro final.',
    links: [LINKS.wca],
    blocks: [
      h('1. Cruz amarela'),
      p('Olhe só os meios amarelos de cima, ignorando os cantos. Você verá um ponto, uma letra L ou uma linha. Faça o algoritmo e olhe de novo: do ponto você chega ao L, depois à linha e por fim à cruz.'),
      demo('Linha na horizontal vira cruz', "F R U R' U' F'", 'Se for uma letra L, deixe-a com os dois meios prontos atrás e à esquerda.', 'topColor'),
      h('2. Meios nas cores certas'),
      p('Gire a camada de cima até **dois** meios combinarem com os centros. Se forem vizinhos, deixe-os atrás e à direita. Se forem opostos, faça o algoritmo uma vez e procure de novo.'),
      demo('Trocar dois meios vizinhos', "R U R' U R U2 R' U", undefined, 'noTopCorners'),
      h('3. Cantos na posição'),
      p('Procure um canto que já esteja **entre as três cores certas**, mesmo que torcido. Deixe-o na frente à direita e gire os outros três. Se não houver nenhum, faça uma vez de qualquer lado.'),
      demo('Girar três cantos', "U R U' L' U R' U' L"),
      h('4. Torcer os cantos'),
      p("Com o canto errado na frente à direita, repita `R' D' R D` até o amarelo dele ficar em cima. Então gire **só a camada de cima** para trazer o próximo canto errado e continue."),
      demo('Dois cantos torcidos', `${twist} ${twist} U ${twist} ${twist} ${twist} ${twist} U'`, 'O cubo parece bagunçar no meio do caminho. É normal: tudo se arruma quando o último canto desvira.'),
      warn('Não gire o cubo inteiro nesta etapa e termine sempre a sequência de quatro giros. Parar no meio é o que mais estraga o cubo.'),
      practice('Resolva inteiro três vezes consultando o texto, depois três sem consultar. Pronto: você sabe resolver o cubo mágico.')
    ]
  },
  {
    id: '333-cruz', puzzle: '333', level: 'intermediario', title: 'Cruz direto embaixo', minutes: 10,
    summary: 'Largue a margarida e planeje a cruz inteira na inspeção.',
    links: [LINKS.wca],
    blocks: [
      p('A margarida leva cada meio branco para cima e depois para baixo. Montar a cruz **já na face de baixo** corta giros e, melhor ainda, deixa você ver a camada de cima enquanto trabalha.'),
      p('Toda cruz pode ser feita em **8 giros ou menos**, sem contar rotações. Você não precisa achar a solução perfeita, só uma que caiba na cabeça.'),
      h('Pense em posições relativas'),
      p('Não é preciso alinhar cada meio com seu centro na hora. Basta que os meios brancos fiquem na **ordem certa entre si**; no fim, um giro de `D` alinha todos. Olhando o cubo com o branco embaixo, a ordem no sentido horário visto de cima é verde, vermelho, azul e laranja.'),
      demo('Meio em cima, virado', "U' R' F R", 'Se o branco está virado para fora, descer direto o deixaria invertido. Este caminho corrige.', 'cross'),
      demo('Encaixe com a base girada', "D' F2 D", 'A base sai do lugar, o meio desce e a base volta. O que conta é a ordem entre os meios.', 'cross'),
      steps('Localize os quatro meios brancos.', 'Resolva mentalmente os dois mais fáceis juntos.', 'Encaixe o terceiro e, com treino, o quarto.', 'Execute olhando para os cantos, e não para a cruz.'),
      practice('Faça 20 cruzes sem cronômetro, com inspeção à vontade. Registre quantas saíram em até 8 giros.')
    ]
  },
  {
    id: '333-f2l', puzzle: '333', level: 'intermediario', title: 'F2L: duas camadas de uma vez', minutes: 25,
    summary: 'Junte canto e meio em cima e encaixe os dois no mesmo movimento.',
    links: [LINKS.f2l],
    blocks: [
      p('No **F2L** (first two layers) cada canto branco desce acompanhado do seu meio. Quatro pares e as duas camadas estão prontas. É a etapa que mais consome giros em uma resolução, e por isso a que mais rende treino.'),
      p('Aprenda de forma **intuitiva** antes de olhar listas. Sempre há três momentos: tirar as peças do caminho, formar o par em cima, inserir.'),
      h('Os quatro casos que são a base'),
      p('Todos os outros se transformam em um destes. A descrição embaixo de cada caso diz onde estão as peças.'),
      cases('3d', F2L.slice(0, 4), { mask: 'f2l', describe: 'f2l' }),
      h('Transformando os outros casos'),
      p('Repare no padrão: esconder uma peça no encaixe, girar a camada de cima, trazer de volta. O cubo mostra a solução se você acompanhar as duas peças, e não os dedos.'),
      cases('3d', F2L.slice(4), { mask: 'f2l', describe: 'f2l' }),
      warn('Evite girar o cubo inteiro para achar um ângulo melhor. Cada `y` custa tempo e tira a sua visão das próximas peças.'),
      tip('Encaixes vazios são espaço livre. Resolver primeiro os pares de trás deixa os da frente, que você enxerga, para o fim.'),
      practice('Faça F2L bem devagar, sem parar entre os pares. Se parou, estava rápido demais. O objetivo é achar o próximo par enquanto insere o atual.')
    ]
  },
  {
    id: '333-oll-2', puzzle: '333', level: 'intermediario', title: 'OLL em duas etapas', minutes: 20,
    summary: 'Dez algoritmos deixam a face amarela pronta em qualquer caso.',
    links: [LINKS.ll],
    blocks: [
      p('**OLL** é orientar a última camada: deixar tudo amarelo em cima. São 57 casos, mas em duas etapas bastam 10 algoritmos.'),
      h('Primeiro, a cruz'), cases('oll', OLL_EDGES),
      h('Depois, os cantos'),
      p('Com a cruz pronta, sobram sete casos. Conte os cantos já amarelos em cima: **nenhum** (H ou Pi), **um** (Sune ou Antisune) ou **dois** (faróis, T ou gravata). Use as tarjas laterais para diferenciar.'),
      cases('oll', OLL_CORNERS),
      tip('Aprenda nesta ordem: Sune, Antisune, H, Pi, T, faróis e gravata. Enquanto faltar algum, um Sune transforma o caso em outro.'),
      practice('Vá ao cubo virtual, embaralhe e treine o reconhecimento: diga o nome do caso antes de tocar no cubo.')
    ]
  },
  {
    id: '333-pll-2', puzzle: '333', level: 'intermediario', title: 'PLL em duas etapas', minutes: 15,
    summary: 'Seis algoritmos terminam o cubo: dois para cantos, quatro para meios.',
    links: [LINKS.ll],
    blocks: [
      p('**PLL** é permutar a última camada: tudo já está amarelo em cima, falta trocar as peças de lugar.'),
      h('Primeiro, os cantos'),
      p('Procure **faróis**: dois cantos com a mesma cor no mesmo lado. Se houver, deixe-os à esquerda e faça o T. Se não houver em lado nenhum, faça o Y.'),
      cases('pll', pllNamed('T', 'Y')),
      h('Depois, os meios'),
      p('Com os cantos certos, pode haver uma lateral toda pronta. Deixe-a **atrás** e veja para que lado os três meios giram. Sem lateral pronta: se o meio combina com o lado oposto, é H; se combina com o vizinho, é Z.'),
      cases('pll', pllNamed('Ua', 'Ub', 'H', 'Z')),
      practice('Faça o Ua seguido do Ub: o cubo volta ao lugar. Repita até os giros de M saírem leves, empurrados com o anelar.')
    ]
  },
  {
    id: '333-dedos', puzzle: '333', level: 'intermediario', title: 'Truques de dedo e pegada', minutes: 10,
    summary: 'Gire com os dedos, não com os pulsos, e pare de regripar.',
    links: [LINKS.ll],
    blocks: [
      p('Velocidade não é girar com força. É **não parar** para reposicionar as mãos. Segure com polegares na frente e os outros dedos atrás, e deixe os indicadores livres.'),
      table(['Giro', 'Como fazer'], ['U', 'Puxe com o indicador direito'], ["U'", 'Puxe com o indicador esquerdo'], ['U2', 'Indicador e médio direitos, em sequência'], ["R e R'", 'Pulso direito, sem soltar o cubo'], ["F'", 'Polegar ou indicador direito, conforme a pegada'], ['M2', 'Anelar e médio por trás, em dois toques']),
      move("O gatilho: R U R' U'", "R U R' U'", 'O pulso direito sobe, o indicador direito puxa, o pulso desce, o indicador esquerdo devolve.'),
      move("O gatilho de encaixe: R' F R F'", "R' F R F'"),
      p('Quase todo algoritmo é feito de gatilhos. O T é um `R U R\' U\'` seguido de `R\' F` e do resto. Aprender por blocos é mais fácil que por letras.'),
      warn('Dor não faz parte do treino. Sentiu desconforto no punho ou nos dedos, pare e descanse.'),
      practice('Execute um algoritmo na metade da velocidade com ritmo constante, sem nenhuma pausa. Acelere só quando o som dos giros ficar uniforme.')
    ]
  },
  {
    id: '333-pll', puzzle: '333', level: 'avancado', title: 'PLL completo: os 21 casos', minutes: 40,
    summary: 'Termine a última camada com um único algoritmo.',
    links: [LINKS.pll],
    blocks: [
      p('As setas mostram para onde cada peça precisa ir. O nome vem do desenho que elas formam. Aprenda **antes do OLL completo**: são menos algoritmos e o ganho aparece em toda resolução.'),
      h('Só meios'), cases('pll', PLL.filter((x) => x.group === 'Só meios')), h('Só cantos'), cases('pll', PLL.filter((x) => x.group === 'Só cantos')),
      h('Dois cantos vizinhos'), cases('pll', PLL.filter((x) => x.group === 'Cantos vizinhos')), h('Ciclos G'),
      p('Deixe para o fim. São parecidos entre si e pedem atenção à posição dos faróis e do bloco de duas peças.'), cases('pll', PLL.filter((x) => x.group === 'Ciclos G')),
      h('Dois cantos opostos'), cases('pll', PLL.filter((x) => x.group === 'Cantos opostos')),
      h('Reconheça olhando dois lados'),
      list('**Faróis:** dois cantos iguais no mesmo lado.', '**Bloco:** canto e meio vizinhos iguais.', '**Barra:** a lateral inteira de uma cor. Pode ser U, F ou J.', '**Nada em comum:** pense em E, V, Y ou N.'),
      practice('Dois casos novos por dia, no máximo. Só marque como aprendido o que sair em menos de 2 segundos em três dias diferentes.')
    ]
  },
  {
    id: '333-oll', puzzle: '333', level: 'avancado', title: 'OLL completo: os 57 casos', minutes: 60,
    summary: 'Toda a orientação em um algoritmo, agrupada por desenho.',
    links: [LINKS.oll],
    blocks: [
      p('Os números seguem a convenção usada pela comunidade. Aprenda por **grupo de desenho**, porque casos do mesmo grupo costumam usar algoritmos aparentados. Comece pelos que você já sabe: cruz pronta, T e linha.'),
      ...['Cruz pronta', 'Letra T', 'Letra P', 'Quadrado', 'Letra C', 'Letra W', 'Cantos prontos', 'Linha', 'Peixe', 'Raio pequeno', 'Raio grande', 'Cavalo', 'Letra L', 'Desajeitado', 'Ponto'].flatMap((g) => [h(g), cases('oll', OLL.filter((x) => x.group === g))]),
      practice('Um grupo por semana. Mantenha as duas etapas como plano B: reconhecer na hora vale mais do que lembrar devagar.')
    ]
  },
  {
    id: '333-fluidez', puzzle: '333', level: 'avancado', title: 'Fluidez: enxergue o próximo passo', minutes: 15,
    summary: 'Look-ahead, cruz mais um par e treino com propósito.',
    links: [LINKS.f2l],
    blocks: [
      p('Quando os algoritmos já saem rápido, o tempo se esconde nas **pausas**. Look-ahead é acompanhar as próximas peças enquanto as mãos terminam a atual.'),
      h('Look-ahead no F2L'),
      steps('Escolha um ritmo em que você nunca precise parar, mesmo que pareça lento.', 'Ao começar uma inserção, tire os olhos dela: as mãos já sabem.', 'Procure primeiro cantos brancos na camada de cima e depois o meio que combina.', 'Se perdeu a próxima peça, desacelere em vez de parar.'),
      h('Cruz mais um par'),
      p('Na inspeção, além da cruz, siga um canto e um meio até o fim dela. Começar o F2L já sabendo o primeiro par elimina uma das maiores pausas da resolução.'),
      demo('Cruz que termina com o par montado', "D' R' D R U R'", 'O fim da cruz prepara o par que entra logo em seguida.', 'f2l'),
      h('Divida o tempo'),
      table(['Etapa', 'Referência em 20 s', 'Referência em 12 s'], ['Cruz', '3 s', '1,5 s'], ['F2L', '10 s', '6 s'], ['OLL', '3,5 s', '2 s'], ['PLL', '3,5 s', '2,5 s']),
      p('São proporções aproximadas, para você achar a etapa que destoa. Filme uma resolução e meça as suas.'),
      practice('Bloco de 30 minutos: 10 de F2L lento, 10 no algoritmo mais fraco e 10 de resoluções cronometradas. Olhe a média de 10, e não o melhor tempo.')
    ]
  }
]
