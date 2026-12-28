<div align="center">

<img src="build/icon.png" width="112" alt="Ícone do CuboLab" />

# CuboLab

**Seu laboratório de treino de cubo mágico: 2x2, 3x3, 4x4 e Pyraminx.**

Cronômetro de precisão, embaralhador, estudos animados, metas e análise de evolução.<br/>
Tudo em português, no seu computador e sem depender de internet.

[![Versão](https://img.shields.io/github/v/release/barbieri97/cubolab?label=vers%C3%A3o&color=ffd21f)](https://github.com/barbieri97/cubolab/releases/latest)
[![CI](https://github.com/barbieri97/cubolab/actions/workflows/ci.yml/badge.svg)](https://github.com/barbieri97/cubolab/actions/workflows/ci.yml)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-14a35a)](LICENSE)

### [⬇ Baixar para Windows, Linux ou macOS](https://github.com/barbieri97/cubolab/releases/latest)

<img src="docs/img/cronometro.png" width="860" alt="Tela do cronômetro, com embaralhamento, tempo, médias e desenho do cubo" />

</div>

## O que ele faz

| | |
|---|---|
| **Cronômetro** | Segure a barra de espaço, solte para começar e aperte para parar. O tempo vem do instante em que a tecla foi registrada, não do quadro desenhado na tela. Tem inspeção de 15 s, +2 e DNF. |
| **Embaralhador** | Mostra os movimentos e como o cubo fica no final, em 3D e planificado, com animação passo a passo. |
| **Estudos** | 30 artigos, do primeiro giro ao PLL e OLL completos, Ortega, Yau, paridades e L4E, com algoritmos animados. |
| **Metas e nível** | Marque o que já domina. O nível sai da média das suas 10 últimas resoluções. |
| **Desempenho** | Recorde, ao5, ao12, tendência, gráfico de evolução e distribuição dos tempos de cada cubo. |
| **Histórico** | Aponta tempos rápidos ou lentos demais, para você apagar o que não vale. Dá para desfazer. |
| **Cubo virtual** | Um 3x3 para embaralhar e resolver com o mouse ou o teclado, com tempos separados. |
| **Arte para o Instagram** | Gera uma imagem de feed ou story com seu tempo e sua evolução. |
| **Contas** | Cada pessoa entra com usuário e senha e vê só os próprios resultados. |

## Por dentro

<table>
<tr>
<td width="50%"><img src="docs/img/estudos.png" alt="Artigo de F2L com casos ilustrados" /><br/><sub><b>Estudos ilustrados.</b> Clique em um caso para ver a animação.</sub></td>
<td width="50%"><img src="docs/img/desempenho.png" alt="Gráfico de evolução e distribuição dos tempos" /><br/><sub><b>Evolução.</b> Cada resolução e a média das 10 últimas.</sub></td>
</tr>
<tr>
<td><img src="docs/img/metas.png" alt="Nível atual e listas de metas" /><br/><sub><b>Metas por nível.</b> Cada uma leva ao artigo certo.</sub></td>
<td><img src="docs/img/embaralhador.png" alt="Embaralhador do 4x4" /><br/><sub><b>Embaralhador.</b> Confira se o cubo ficou certo.</sub></td>
</tr>
</table>

<div align="center">

### Cubo virtual e arte para postar

<img src="docs/img/cubo.gif" height="380" alt="Cubo 3x3 virtual girando" />
&nbsp;&nbsp;
<img src="docs/img/arte-feed.png" height="380" alt="Arte amarela para o feed com tempo e evolução" />
&nbsp;&nbsp;
<img src="docs/img/arte-story.png" height="380" alt="Arte escura para story com tempo e evolução" />

<sub>As imagens usam dados de demonstração.</sub>

</div>

## Instalação

Baixe o arquivo do seu sistema na [última versão](https://github.com/barbieri97/cubolab/releases/latest):

| Sistema | Arquivo |
|---|---|
| Windows 10 ou 11 (64 bits) | `CuboLab-…-win-x64.exe` |
| Linux (64 bits) | `CuboLab-…-linux-x86_64.AppImage` |
| macOS com Apple Silicon | `CuboLab-…-mac-arm64.dmg` |
| macOS com Intel | `CuboLab-…-mac-x64.dmg` |

O app ainda não tem certificado pago de assinatura, então o sistema pode pedir uma confirmação na primeira vez:

- **Windows:** se aparecer "O Windows protegeu o computador", clique em **Mais informações** e em **Executar assim mesmo**.
- **macOS:** tente abrir o app uma vez. Depois vá em **Ajustes do Sistema → Privacidade e Segurança** e clique em **Abrir Mesmo Assim**.
- **Linux:** dê permissão de execução com `chmod +x CuboLab-*.AppImage` e abra o arquivo. Algumas distribuições pedem o pacote `libfuse2`.

### Atualizações

O CuboLab procura versões novas ao abrir e a cada 4 horas. No Windows e no Linux, você baixa e instala pelo próprio app. No macOS, ele avisa e abre a página de download. Sem internet, tudo continua funcionando.

## Seus dados

- Tempos, metas e contas ficam em um banco SQLite no seu computador. O CuboLab só acessa a internet para procurar atualizações e quando você clica em um link.
- As senhas são guardadas com hash `scrypt`. **Não há recuperação de senha.**
- O arquivo do banco não é criptografado: as contas separam os resultados dentro do app, mas quem tiver acesso ao computador pode abrir o arquivo.

## Desenvolvimento

Precisa do [Node.js](https://nodejs.org) 24.

```bash
git clone https://github.com/barbieri97/cubolab.git
cd cubolab
npm install
npm run dev
```

| Comando | Para que serve |
|---|---|
| `npm test` | Testa o motor dos cubos, as estatísticas e todos os algoritmos dos artigos |
| `npm run e2e` | Testa os fluxos no Electron |
| `npm run typecheck` | Confere os tipos |
| `npm run dist` | Gera o instalador do seu sistema em `dist/` |

```text
src/core      motor dos cubos, desenho, embaralhamento e estatísticas (TypeScript puro)
src/content   artigos, algoritmos e metas
src/main      janela, banco, contas e atualizações
src/renderer  telas em Vue
```

Os algoritmos dos artigos passam por teste automático no motor: casos de OLL, PLL e similares precisam resolver o que prometem sem estragar o que já estava pronto.

**Para lançar uma versão:** rode `npm version patch` (ou `minor`, `major`) e `git push --follow-tags`. O GitHub Actions testa, compila nos três sistemas e publica a release só quando tudo estiver pronto.

## Créditos

Embaralhamentos por [cubing.js](https://github.com/cubing/cubing.js) (MPL-2.0). Fontes [Archivo](https://github.com/Omnibus-Type/Archivo) e [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) (OFL). Feito com Electron e Vue. Veja os [avisos de terceiros](THIRD_PARTY_NOTICES.md).

Projeto independente, sem vínculo com a World Cube Association nem com fabricantes de cubos.

Código sob licença [MIT](LICENSE).
