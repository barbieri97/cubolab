import type { Level, PuzzleId } from '@core/types'
import type { Goal } from './types'

const make = (puzzle: PuzzleId, level: Level, items: [slug: string, text: string, article?: string][]): Goal[] =>
  items.map(([slug, text, article]) => ({ id: `${puzzle}-${level}-${slug}`, puzzle, level, text, article: article && `${puzzle}-${article}` }))

export const GOALS: Goal[] = [
  ...make('222', 'iniciante', [
    ['notacao', 'Leio e executo qualquer sequência de R, U e F', 'notacao'], ['camada', 'Monto a primeira camada com as laterais certas', 'camadas'], ['sune', 'Faço o Sune de memória', 'camadas'],
    ['sozinho', 'Resolvo sem consultar nada', 'camadas'], ['min', 'Resolvi em menos de 1 minuto']]),
  ...make('222', 'intermediario', [
    ['face', 'Monto uma face em até 5 segundos', 'inspecao'], ['oll', 'Sei os 7 casos de OLL', 'ortega'], ['pbl', 'Sei os 5 casos de PBL', 'ortega'],
    ['plano', 'Planejo a face inteira na inspeção', 'inspecao'], ['sub10', 'Resolvi em menos de 10 segundos']]),
  ...make('222', 'avancado', [
    ['cores', 'Começo por qualquer cor', 'inspecao'], ['camada', 'Planejo a primeira camada completa na inspeção', 'cll'], ['cll', 'Sei todos os casos de CLL', 'cll'],
    ['eg1', 'Comecei a aprender EG-1', 'cll'], ['sub5', 'Resolvi em menos de 5 segundos']]),
  ...make('333', 'iniciante', [
    ['notacao', 'Leio a notação sem consultar', 'notacao'], ['cruz', 'Faço a cruz branca com as laterais certas', 'primeira-camada'], ['camada', 'Completo a primeira camada', 'primeira-camada'],
    ['meio', 'Completo a camada do meio', 'segunda-camada'], ['ultima', 'Completo a última camada', 'ultima-camada'], ['sozinho', 'Resolvo sem consultar nada', 'ultima-camada'], ['min2', 'Resolvi em menos de 2 minutos']]),
  ...make('333', 'intermediario', [
    ['cruz', 'Faço a cruz direto embaixo', 'cruz'], ['f2l', 'Faço o F2L intuitivo nos quatro encaixes', 'f2l'], ['oll2', 'Sei o OLL em duas etapas (10 algoritmos)', 'oll-2'],
    ['pll2', 'Sei o PLL em duas etapas (6 algoritmos)', 'pll-2'], ['dedos', 'Giro U e U\' com os indicadores', 'dedos'], ['min', 'Resolvi em menos de 1 minuto'], ['sub30', 'Resolvi em menos de 30 segundos']]),
  ...make('333', 'avancado', [
    ['pll', 'Sei os 21 casos de PLL', 'pll'], ['oll', 'Sei os 57 casos de OLL', 'oll'], ['cruz', 'Planejo a cruz inteira na inspeção', 'cruz'],
    ['par', 'Planejo a cruz e o primeiro par', 'fluidez'], ['look', 'Faço o F2L sem pausas entre os pares', 'fluidez'], ['sub20', 'Resolvi em menos de 20 segundos'], ['sub15', 'Resolvi em menos de 15 segundos']]),
  ...make('444', 'iniciante', [
    ['cores', 'Sei o esquema de cores de memória', 'notacao'], ['centros', 'Monto os seis centros', 'centros'], ['meios', 'Emparelho os 12 meios', 'meios'],
    ['oll', 'Reconheço e resolvo a paridade de OLL', 'paridades'], ['pll', 'Reconheço e resolvo a paridade de PLL', 'paridades'], ['sozinho', 'Resolvo sem consultar nada', 'paridades']]),
  ...make('444', 'intermediario', [
    ['centros', 'Monto os centros em menos de 1 minuto', 'reducao'], ['323', 'Emparelho os meios com o 3-2-3', 'reducao'], ['paridade', 'Faço as duas paridades de memória', 'paridades'],
    ['min3', 'Resolvi em menos de 3 minutos'], ['min2', 'Resolvi em menos de 2 minutos']]),
  ...make('444', 'avancado', [
    ['yau', 'Uso o método Yau do começo ao fim', 'yau'], ['centro', 'Planejo o primeiro centro na inspeção', 'reducao'], ['paridade', 'Faço a paridade de OLL em menos de 5 segundos', 'fluidez'],
    ['s75', 'Resolvi em menos de 1:15'], ['min', 'Resolvi em menos de 1 minuto']]),
  ...make('pyra', 'iniciante', [
    ['notacao', 'Leio a notação dos vértices', 'notacao'], ['pontas', 'Acerto pontas e centros sem pensar', 'camadas'], ['base', 'Monto a base completa', 'camadas'],
    ['sozinho', 'Resolvo sem consultar nada', 'camadas'], ['min', 'Resolvi em menos de 1 minuto']]),
  ...make('pyra', 'intermediario', [
    ['cinco', 'Sei os cinco casos da última camada', 'ultima'], ['keyhole', 'Resolvo com keyhole', 'keyhole'], ['centros', 'Planejo centros e um meio na inspeção', 'inspecao'],
    ['sub20', 'Resolvi em menos de 20 segundos'], ['sub12', 'Resolvi em menos de 12 segundos']]),
  ...make('pyra', 'avancado', [
    ['v', 'Planejo o V inteiro na inspeção', 'inspecao'], ['l4e', 'Resolvo o L4E com um algoritmo na maioria dos casos', 'l4e'], ['pontas', 'Faço as pontas junto com o final', 'inspecao'],
    ['sub8', 'Resolvi em menos de 8 segundos'], ['sub5', 'Resolvi em menos de 5 segundos']])
]
