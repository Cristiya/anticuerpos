# Shared renderer for the approved Anticuerpos artwork. The master is icons/icon-512.png.
Add-Type -AssemblyName System.Drawing

function Read-IconMaster([string]$Path) {
  # Read into memory so regenerating icon-512.png never locks the source file.
  $stream = [System.IO.MemoryStream]::new([System.IO.File]::ReadAllBytes($Path))
  $loaded = [System.Drawing.Image]::FromStream($stream)
  try { return [System.Drawing.Bitmap]::new($loaded) }
  finally { $loaded.Dispose(); $stream.Dispose() }
}

function Write-IconAsset([System.Drawing.Image]$Image, [int]$Size, [double]$Scale, [bool]$Round, [string]$Path) {
  $bmp = [System.Drawing.Bitmap]::new($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $brush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 3, 42, 17))
  $clip = $null
  try {
    $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
    $g.Clear([System.Drawing.Color]::Transparent)
    if ($Round) {
      $clip = [System.Drawing.Drawing2D.GraphicsPath]::new()
      $clip.AddEllipse(0, 0, $Size, $Size)
      $g.SetClip($clip)
    }
    $g.FillRectangle($brush, 0, 0, $Size, $Size)
    $inner = [int][math]::Floor($Size * $Scale)
    $offset = [int][math]::Floor(($Size - $inner) / 2)
    $g.DrawImage($Image, $offset, $offset, $inner, $inner)
    $g.Flush()
    New-Item -ItemType Directory -Force (Split-Path -Parent $Path) | Out-Null
    $bmp.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
  } finally { if ($clip) { $clip.Dispose() }; $brush.Dispose(); $g.Dispose(); $bmp.Dispose() }
}
