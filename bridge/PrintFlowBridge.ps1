param(
  [string]$QueueFolder = "C:\PrintFlow\RDWorksQueue",
  [string]$ManifestPath = "",
  [switch]$Watch,
  [switch]$OpenRdWorks
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Get-SafeName {
  param([string]$Name)
  $invalid = [System.IO.Path]::GetInvalidFileNameChars()
  $safe = -join ($Name.ToCharArray() | ForEach-Object { if ($invalid -contains $_) { "-" } else { $_ } })
  if ([string]::IsNullOrWhiteSpace($safe)) { return "arquivo" }
  return $safe
}

function Wait-ReadableFile {
  param([string]$Path)
  for ($i = 0; $i -lt 20; $i++) {
    try {
      $stream = [System.IO.File]::Open($Path, "Open", "Read", "Read")
      $stream.Close()
      return
    } catch {
      Start-Sleep -Milliseconds 250
    }
  }
  throw "Arquivo nao ficou legivel: $Path"
}

function Resolve-SourceFile {
  param(
    [object]$Item,
    [string]$ManifestFolder
  )

  $candidates = @(
    (Join-Path $ManifestFolder $Item.sourceFile),
    (Join-Path $ManifestFolder "sources\$($Item.sourceFile)"),
    $Item.sourceFile
  )

  foreach ($candidate in $candidates) {
    if ($candidate -and (Test-Path -LiteralPath $candidate)) {
      return (Resolve-Path -LiteralPath $candidate).Path
    }
  }

  return $null
}

function Invoke-InkscapeExport {
  param(
    [string]$InkscapePath,
    [string]$Source,
    [string]$OutFile
  )

  if (-not (Test-Path -LiteralPath $InkscapePath)) {
    return @{
      ok = $false
      reason = "Inkscape nao encontrado em $InkscapePath"
    }
  }

  if (-not (Test-Path -LiteralPath $Source)) {
    return @{
      ok = $false
      reason = "Arquivo fonte nao encontrado: $Source"
    }
  }

  $args = @(
    "--batch-process",
    "--export-type=svg",
    "--export-filename=$OutFile",
    $Source
  )

  $process = Start-Process -FilePath $InkscapePath -ArgumentList $args -Wait -PassThru -WindowStyle Hidden
  return @{
    ok = ($process.ExitCode -eq 0 -and (Test-Path -LiteralPath $OutFile))
    reason = "Inkscape exit code $($process.ExitCode)"
  }
}

function Invoke-PrintFlowManifest {
  param([string]$Path)

  Wait-ReadableFile -Path $Path
  $manifest = Get-Content -LiteralPath $Path -Raw | ConvertFrom-Json
  $manifestFolder = Split-Path -Parent (Resolve-Path -LiteralPath $Path).Path
  $batch = $manifest.batch
  $bridge = $manifest.bridge

  $batchName = Get-SafeName -Name $batch.id
  $outRoot = Join-Path $QueueFolder "processed\$batchName"
  $vectorOut = Join-Path $outRoot "vectors"
  New-Item -ItemType Directory -Force -Path $vectorOut | Out-Null

  $report = [ordered]@{
    schema = "printflow.bridge.report.v1"
    manifest = $Path
    processedAt = (Get-Date).ToString("o")
    batch = $batch.id
    items = @()
  }

  foreach ($item in $batch.items) {
    $safeVector = Get-SafeName -Name $item.vectorFile
    $outFile = Join-Path $vectorOut $safeVector
    $source = Resolve-SourceFile -Item $item -ManifestFolder $manifestFolder

    if ($source) {
      $result = Invoke-InkscapeExport -InkscapePath $bridge.inkscapePath -Source $source -OutFile $outFile
    } else {
      $result = @{
        ok = $false
        reason = "Fonte nao localizada. Coloque os arquivos em uma pasta sources ao lado do manifesto."
      }
    }

    if (-not $result.ok) {
      $placeholder = Join-Path $vectorOut ($safeVector + ".pendente.txt")
      Set-Content -LiteralPath $placeholder -Value $result.reason -Encoding UTF8
    }

    $report.items += [ordered]@{
      id = $item.id
      client = $item.client
      sourceFile = $item.sourceFile
      vectorFile = $outFile
      material = $item.material
      quantity = $item.quantity
      width = $item.width
      height = $item.height
      layers = $item.layers
      ok = [bool]$result.ok
      message = $result.reason
    }
  }

  $rdworksImport = [ordered]@{
    batch = $batch.id
    material = $batch.material
    operation = $batch.operation
    bed = @{
      widthMm = $batch.bedW
      heightMm = $batch.bedH
      spacingMm = $batch.spacing
    }
    laser = @{
      power = $batch.power
      speed = $batch.speed
      passes = $batch.passes
    }
    vectorFolder = $vectorOut
    items = $report.items
  }

  $reportPath = Join-Path $outRoot "bridge-report.json"
  $importPath = Join-Path $outRoot "rdworks-import.json"
  $report | ConvertTo-Json -Depth 12 | Set-Content -LiteralPath $reportPath -Encoding UTF8
  $rdworksImport | ConvertTo-Json -Depth 12 | Set-Content -LiteralPath $importPath -Encoding UTF8

  if ($OpenRdWorks -and $bridge.rdworksPath -and (Test-Path -LiteralPath $bridge.rdworksPath)) {
    Start-Process -FilePath $bridge.rdworksPath -WorkingDirectory $outRoot | Out-Null
  }

  return [ordered]@{
    ok = $true
    outputFolder = $outRoot
    report = $reportPath
    rdworksImport = $importPath
  }
}

function Start-QueueWatcher {
  param([string]$Folder)

  New-Item -ItemType Directory -Force -Path $Folder | Out-Null
  Write-Host "Monitorando $Folder"
  Write-Host "Salve manifestos *.json nessa pasta para processar."

  $watcher = New-Object System.IO.FileSystemWatcher
  $watcher.Path = (Resolve-Path -LiteralPath $Folder).Path
  $watcher.Filter = "*.json"
  $watcher.IncludeSubdirectories = $false
  $watcher.EnableRaisingEvents = $true

  Register-ObjectEvent -InputObject $watcher -EventName Created -Action {
    try {
      $result = Invoke-PrintFlowManifest -Path $Event.SourceEventArgs.FullPath
      Write-Host "Processado: $($result.outputFolder)"
    } catch {
      Write-Host "Falha: $($_.Exception.Message)"
    }
  } | Out-Null

  while ($true) {
    Start-Sleep -Seconds 1
  }
}

if ($ManifestPath) {
  Invoke-PrintFlowManifest -Path $ManifestPath | ConvertTo-Json -Depth 8
} elseif ($Watch) {
  Start-QueueWatcher -Folder $QueueFolder
} else {
  Write-Host "Uso:"
  Write-Host ".\PrintFlowBridge.ps1 -ManifestPath .\LOT-XXXX-manifesto-rdworks.json"
  Write-Host ".\PrintFlowBridge.ps1 -Watch -QueueFolder C:\PrintFlow\RDWorksQueue"
}
