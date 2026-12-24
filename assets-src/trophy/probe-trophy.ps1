$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$srcPath = (Resolve-Path 'public/assets/trophy_legacy.jpg').Path
$outGrid = Join-Path (Resolve-Path 'assets-src/trophy/output').Path 'diag_trophy_grid.png'

$bmp = [System.Drawing.Bitmap]::FromFile($srcPath)
$w = $bmp.Width
$h = $bmp.Height
Write-Output ("Trophy Source: " + $w + "x" + $h)

$canvas = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($canvas)
$g.DrawImage($bmp, 0, 0, $w, $h)

$penMinor = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(65, 255, 255, 255), 1)
$penMajor = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(145, 255, 220, 60), 1)
$font = New-Object System.Drawing.Font('Consolas', 10, [System.Drawing.FontStyle]::Bold)
$brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(230, 255, 230, 80))

for ($x = 0; $x -lt $w; $x += 50) {
  $pen = if ($x % 100 -eq 0) { $penMajor } else { $penMinor }
  $g.DrawLine($pen, $x, 0, $x, $h)
  if ($x % 100 -eq 0) {
    $g.DrawString($x.ToString(), $font, $brush, $x + 2, 4)
    $g.DrawString($x.ToString(), $font, $brush, $x + 2, $h - 20)
  }
}
for ($y = 0; $y -lt $h; $y += 50) {
  $pen = if ($y % 100 -eq 0) { $penMajor } else { $penMinor }
  $g.DrawLine($pen, 0, $y, $w, $y)
  if ($y % 100 -eq 0) {
    $g.DrawString($y.ToString(), $font, $brush, 4, $y + 2)
    $g.DrawString($y.ToString(), $font, $brush, $w - 38, $y + 2)
  }
}

$canvas.Save($outGrid, [System.Drawing.Imaging.ImageFormat]::Png)
$brush.Dispose(); $font.Dispose(); $penMajor.Dispose(); $penMinor.Dispose(); $g.Dispose(); $canvas.Dispose(); $bmp.Dispose()
Write-Output ("Saved trophy coordinate grid: " + $outGrid)
