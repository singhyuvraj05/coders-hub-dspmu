$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path 'public/assets/gateway_collective.jpg').Path)

# Trace exact x of top emerald peaks (y=145..360 along x=370..600) to get exact bend knees
Write-Output "--- RING TOP-LEFT CORNERS (scan vertical drop at fixed X) ---"
foreach ($x in @(374, 382, 395, 424, 440, 468, 498, 520, 560, 600)) {
  $hits = @()
  for ($y = 140; $y -le 380; $y += 2) {
    $p = $bmp.GetPixel($x, $y)
    $gDom = $p.G - [Math]::Max($p.R, $p.B)
    $lum = [int](0.299*$p.R + 0.587*$p.G + 0.114*$p.B)
    if ($lum -gt 135 -or $gDom -gt 45) { $hits += "$y($lum)" }
  }
  Write-Output ("x={0,3}: {1}" -f $x, ($hits -join ' '))
}

Write-Output "--- RING BOTTOM-LEFT CORNERS (scan vertical at fixed X, y=540..760) ---"
foreach ($x in @(405, 425, 452, 476, 502, 535, 565, 600)) {
  $hits = @()
  for ($y = 540; $y -le 760; $y += 2) {
    $p = $bmp.GetPixel($x, $y)
    $lum = [int](0.299*$p.R + 0.587*$p.G + 0.114*$p.B)
    if ($lum -gt 115) { $hits += "$y($lum)" }
  }
  Write-Output ("x={0,3}: {1}" -f $x, ($hits -join ' '))
}
$bmp.Dispose()
