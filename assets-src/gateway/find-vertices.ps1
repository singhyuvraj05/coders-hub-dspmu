$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path 'public/assets/gateway_collective.jpg').Path)

function ScanLine {
  param([string]$Label, [int]$Y, [int]$XStart, [int]$XEnd)
  $peaks = @()
  for ($x = $XStart; $x -le $XEnd; $x++) {
    $p = $bmp.GetPixel($x, $Y)
    $lum = 0.299 * $p.R + 0.587 * $p.G + 0.114 * $p.B
    if ($lum -gt 95) {
      $peaks += ("$x`:(" + $p.R + "," + $p.G + "," + $p.B + ")")
    }
  }
  Write-Output "$Label (y=$Y): $($peaks -join ' | ')"
}

function ScanCol {
  param([string]$Label, [int]$X, [int]$YStart, [int]$YEnd)
  $peaks = @()
  for ($y = $YStart; $y -le $YEnd; $y++) {
    $p = $bmp.GetPixel($X, $y)
    $lum = 0.299 * $p.R + 0.587 * $p.G + 0.114 * $p.B
    if ($lum -gt 95) {
      $peaks += ("$y`:(" + $p.R + "," + $p.G + "," + $p.B + ")")
    }
  }
  Write-Output "$Label (x=$X): $($peaks -join ' | ')"
}

Write-Output "=== TOP & BOTTOM VERTICAL CENTERLINE ==="
ScanCol "CenterTop" 600 70 360
ScanCol "CenterBot" 600 600 840

Write-Output "=== SHOULDER CORNER REGION (y=170..290, left x=300..440) ==="
ScanLine "Y174" 174 300 340
ScanLine "Y190" 190 300 390
ScanLine "Y230" 230 300 445
ScanLine "Y285" 285 300 460
ScanLine "Y330" 330 300 520

Write-Output "=== LOWER LEFT FLANK & STRUT FOOT ==="
ScanLine "Y550" 550 320 470
ScanLine "Y660" 660 400 540
ScanLine "Y815" 815 470 730

Write-Output "=== RIGHT SHOULDER SYMMETRY CHECK ==="
ScanLine "R_Y174" 174 860 905
ScanLine "R_Y400" 400 760 910
$bmp.Dispose()
