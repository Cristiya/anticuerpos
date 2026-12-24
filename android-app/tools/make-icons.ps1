param([Parameter(Mandatory=$true)][string]$OutDir, [string]$Source = (Join-Path $PSScriptRoot '../../icons/icon-512.png'))
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'icon-assets.ps1')
$art = Read-IconMaster $Source
try {
  New-Item -ItemType Directory -Force $OutDir | Out-Null
  $sourceFull = [IO.Path]::GetFullPath($Source)
  foreach ($n in 192,512) {
    $target = Join-Path $OutDir "icon-$n.png"
    if ([IO.Path]::GetFullPath($target) -ne $sourceFull) { Write-IconAsset $art $n 1.0 $false $target }
    Write-IconAsset $art $n 0.74 $false (Join-Path $OutDir "icon-$n-maskable.png")
  }
} finally { $art.Dispose() }
Get-ChildItem $OutDir -Filter 'icon-*.png' | Select-Object Name, Length
