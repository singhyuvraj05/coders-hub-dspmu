$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$srcPath = (Resolve-Path 'public/assets/gateway_collective.jpg').Path
$outGrid = Join-Path (Resolve-Path 'assets-src/gateway/output').Path 'diag_coordinate_grid.png'

$bmp = [System.Drawing.Bitmap]::FromFile($srcPath)
$w = $bmp.Width
$h = $bmp.Height
Write-Output ("Source Image: " + $w + "x" + $h)

# Sample horizontal cross-section at y = 360 and vertical cross-section at x = 600
Write-Output "--- VERTICAL SLICE x=600 (scan crown & bottom lip) ---"
for ($y = 60; $y -le 850; $y += 2) {
  $p = $bmp.GetPixel(600, $y)
  $lum = [Math]::Round(0.299 * $p.R + 0.587 * $p.G + 0.114 * $p.B)
  if ($lum -gt 38 -or ($y -gt 120 -and $y -lt 360) -or ($y -gt 630 -and $y -lt 830)) {
    if ($lum -gt 55) {
      Write-Output ("y={0,3}: RGB({1,3},{2,3},{3,3}) lum={4,3}" -f $y, $p.R, $p.G, $p.B, $lum)
    }
  }
}

Write-Output "--- HORIZONTAL SLICE y=420 (left-to-right frame edges) ---"
for ($x = 240; $x -le 960; $x += 2) {
  $p = $bmp.GetPixel($x, 420)
  $lum = [Math]::Round(0.299 * $p.R + 0.587 * $p.G + 0.114 * $p.B)
  if ($lum -gt 48) {
    Write-Output ("x={0,3}: RGB({1,3},{2,3},{3,3}) lum={4,3}" -f $x, $p.R, $p.G, $p.B, $lum)
  }
}

# Draw 100px major / 50px minor coordinate grid onto copy
$canvas = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($canvas)
$g.DrawImage($bmp, 0, 0, $w, $h)

$penMinor = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(70, 255, 255, 255), 1)
$penMajor = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(140, 255, 220, 60), 1)
$font = New-Object System.Drawing.Font('Consolas', 10, [System.Drawing.FontStyle]::Bold)
$brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(230, 255, 230, 80))

for ($x = 0; $x -lt $w; $x += 50) {
  $pen = if ($x % 100 -eq 0) { $penMajor } else { $penMinor }
  $g.DrawLine($pen, $x, 0, $x, $h)
  if ($x % 100 -eq 0) {
    $g.DrawString($x.ToString(), $font, $brush, $x + 3, 4)
    $g.DrawString($x.ToString(), $font, $brush, $x + 3, $h - 20)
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
Write-Output ("Saved diagnostic grid: " + $outGrid)
