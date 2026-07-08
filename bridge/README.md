# Ponte local PrintFlow

`PrintFlowBridge.ps1` consome o manifesto JSON exportado pelo app web e prepara uma pasta de trabalho para Inkscape/RDWorks.

## Processar um manifesto

```powershell
powershell -ExecutionPolicy Bypass -File .\PrintFlowBridge.ps1 -ManifestPath .\LOT-XXXX-manifesto-rdworks.json
```

## Monitorar uma pasta

```powershell
powershell -ExecutionPolicy Bypass -File .\PrintFlowBridge.ps1 -Watch -QueueFolder C:\PrintFlow\RDWorksQueue
```

Coloque os arquivos originais em uma pasta `sources` ao lado do manifesto quando quiser que o bridge tente exportar SVG pelo Inkscape.

O RDWorks varia bastante por versao e instalacao. Este bridge prepara `rdworks-import.json` e a pasta `vectors`; a etapa de importacao automatica pode ser adaptada ao fluxo real da empresa.
