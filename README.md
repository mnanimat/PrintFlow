# PrintFlow Laser

Aplicativo web responsivo para controlar pedidos de adesivos, banners e logos de corte/gravacao a laser.

## Como abrir

Abra `index.html` no navegador. O app salva pedidos, arquivos, parametros e lotes no armazenamento local do navegador.

## O que esta pronto

- Painel operacional com pedidos, prazos, fila de vetor e fila laser.
- Cadastro de pedidos com servico, material, medidas, quantidade, prazo e valor.
- Entrada de arquivos por seletor ou arrastar/soltar.
- Pipeline de vetorizacao com simulacao de IA + Inkscape.
- Selecao de ate 100 logos para lote laser.
- Previa visual da mesa de corte com parametros de potencia, velocidade, passadas e espacamento.
- Exportacao de manifesto JSON para uma ponte local Inkscape/RDWorks.
- Ponte local em `bridge/PrintFlowBridge.ps1` para consumir manifestos e preparar arquivos de importacao.
- Relatorios simples e exportacao CSV de pedidos.
- Layout adaptado para desktop e celular, com manifest PWA.

## Integracao real com Inkscape/RDWorks

Um navegador comum nao pode executar programas instalados no Windows nem controlar o RDWorks diretamente. Por isso o app exporta um manifesto de lote. Em producao, esse manifesto deve ser consumido por um pequeno agente local no Windows que:

1. monitora uma pasta de entrada;
2. roda o Inkscape CLI em lote;
3. gera arquivos SVG/DXF limpos;
4. organiza as camadas de corte e gravacao;
5. abre ou prepara a importacao no RDWorks conforme o fluxo da empresa.

Essa separacao mantem o app seguro e permite trocar o agente local sem refazer a interface.

Veja `bridge/README.md` para executar o bridge em modo manifesto unico ou monitoramento de pasta.
