# Builds the app icons from the 4lpha "4l" mark (assets/proto/logo-4l.png, 180 px, from
# the Claude Design canvas). Run: powershell -ExecutionPolicy Bypass -File scripts/make-icons.ps1
# Then rebuild the native app (npx expo prebuild, then build) for the icons to change.

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'assets\images'
$mark = [System.Drawing.Image]::FromFile((Join-Path $root 'assets\proto\logo-4l.png'))
$page = [System.Drawing.ColorTranslator]::FromHtml('#15191D')

function New-Canvas([int]$size, $fill) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  if ($fill) { $g.Clear($fill) } else { $g.Clear([System.Drawing.Color]::Transparent) }
  return @($bmp, $g)
}

function Draw-Mark($g, [int]$size, [int]$markSize, $attrs) {
  $x = [int](($size - $markSize) / 2)
  $rect = New-Object System.Drawing.Rectangle $x, $x, $markSize, $markSize
  if ($attrs) { $g.DrawImage($mark, $rect, 0, 0, $mark.Width, $mark.Height, [System.Drawing.GraphicsUnit]::Pixel, $attrs) }
  else { $g.DrawImage($mark, $rect) }
}

function Save($pair, [string]$name) {
  $pair[1].Dispose()
  $pair[0].Save((Join-Path $out $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $pair[0].Dispose()
  Write-Host "  wrote assets/images/$name"
}

# launcher icon (legacy and store): mark on the app's page color
$c = New-Canvas 1024 $page; Draw-Mark $c[1] 1024 1180 $null; Save $c 'icon.png'
# adaptive icon: solid background, mark inside the 66 % safe zone
$c = New-Canvas 512 $page; Save $c 'android-icon-background.png'
$c = New-Canvas 512 $null; Draw-Mark $c[1] 512 576 $null; Save $c 'android-icon-foreground.png'
# themed (monochrome) icon: white silhouette of the mark
$white = New-Object System.Drawing.Imaging.ColorMatrix
$white.Matrix00 = 0; $white.Matrix11 = 0; $white.Matrix22 = 0
$white.Matrix40 = 1; $white.Matrix41 = 1; $white.Matrix42 = 1
$attrs = New-Object System.Drawing.Imaging.ImageAttributes
$attrs.SetColorMatrix($white)
$c = New-Canvas 432 $null; Draw-Mark $c[1] 432 480 $attrs; Save $c 'android-icon-monochrome.png'
# splash image: the mark alone
$c = New-Canvas 288 $null; Draw-Mark $c[1] 288 520 $null; Save $c 'splash-icon.png'

$mark.Dispose()
