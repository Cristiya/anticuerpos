param([Parameter(Mandatory=$true)][string]$Res, [string]$Source = (Join-Path $PSScriptRoot '../../icons/icon-512.png'))
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'icon-assets.ps1')
$art = Read-IconMaster $Source
$legacy = @{ mdpi=48; hdpi=72; xhdpi=96; xxhdpi=144; xxxhdpi=192 }
$fore = @{ mdpi=108; hdpi=162; xhdpi=216; xxhdpi=324; xxxhdpi=432 }
try {
  foreach ($d in $legacy.Keys) {
    $dir = Join-Path $Res "mipmap-$d"
    Write-IconAsset $art $legacy[$d] 1.0 $false (Join-Path $dir 'ic_launcher.png')
    Write-IconAsset $art $legacy[$d] 0.78 $true (Join-Path $dir 'ic_launcher_round.png')
    Write-IconAsset $art $fore[$d] 0.64 $false (Join-Path $dir 'ic_launcher_foreground.png')
  }
  Write-IconAsset $art 512 0.80 $false (Join-Path $Res 'drawable-nodpi/splash_logo.png')
} finally { $art.Dispose() }
'OK'
