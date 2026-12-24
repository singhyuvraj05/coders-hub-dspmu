$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$srcPath = (Resolve-Path 'public/assets/gateway_collective.jpg').Path
$outPath = Join-Path (Resolve-Path 'assets-src/gateway/output').Path 'diag_mask_fit.png'

$bmp = [System.Drawing.Bitmap]::FromFile($srcPath)
$canvas = New-Object System.Drawing.Bitmap($bmp.Width, $bmp.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($canvas)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.DrawImage($bmp, 0, 0, $bmp.Width, $bmp.Height)

function DrawSymPoly([System.Drawing.Graphics]$gfx, [System.Drawing.Color]$col, [float]$width, $leftPts) {
  $all = New-Object System.Collections.Generic.List[System.Drawing.PointF]
  foreach ($pt in $leftPts) {
    $all.Add([System.Drawing.PointF]::new([float]$pt[0], [float]$pt[1]))
  }
  for ($i = $leftPts.Count - 2; $i -ge 1; $i--) {
    $pt = $leftPts[$i]
    $mx = 1199.0 - [float]$pt[0]
    $all.Add([System.Drawing.PointF]::new($mx, [float]$pt[1]))
  }
  $pen = New-Object System.Drawing.Pen($col, $width)
  $gfx.DrawPolygon($pen, $all.ToArray())
  $pen.Dispose()
}

# 1. Outer Armour Hull (P_OUTER) - Magenta
$pOuter = @(
  @(599.5, 72),
  @(311, 173),
  @(302, 398),
  @(333, 542),
  @(496, 818),
  @(599.5, 821)
)
DrawSymPoly $g ([System.Drawing.Color]::FromArgb(220, 255, 60, 200)) 1.5 $pOuter

# 2. Outer Armour Cutout (P_HOLE_A) - Yellow
$pHoleA = @(
  @(599.5, 146),
  @(374, 227),
  @(371, 412),
  @(408, 544),
  @(454, 622),
  @(599.5, 738)
)
DrawSymPoly $g ([System.Drawing.Color]::FromArgb(220, 255, 235, 50)) 1.5 $pHoleA

# 3. Primary Emerald Frame Cutout (P_HOLE_B) - Orange (separates B from C cleanly in shadow groove)
$pHoleB = @(
  @(599.5, 274),
  @(454, 324),
  @(454, 444),
  @(486, 540),
  @(520, 594),
  @(599.5, 650)
)
DrawSymPoly $g ([System.Drawing.Color]::FromArgb(220, 255, 140, 30)) 1.5 $pHoleB

# 4. Recessed Tunnel Frames Cutout (P_HOLE_C) - Red (tightly frames the dark sanctuary aperture)
$pHoleC = @(
  @(599.5, 336),
  @(506, 372),
  @(506, 480),
  @(534, 558),
  @(599.5, 610)
)
DrawSymPoly $g ([System.Drawing.Color]::FromArgb(220, 255, 50, 60)) 1.5 $pHoleC

$canvas.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $canvas.Dispose(); $bmp.Dispose()
Write-Output ("Saved refined fit overlay: " + $outPath)
