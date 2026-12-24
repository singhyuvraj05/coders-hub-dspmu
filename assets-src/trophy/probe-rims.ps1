$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path 'public/assets/trophy_legacy.jpg').Path)

Write-Output "--- LEFT ORBITAL OUTER TIPS (x=185..235) ---"
foreach ($y in @(388, 415, 656, 672)) {
  $hits = @()
  for ($x = 185; $x -le 245; $x++) {
    $p = $bmp.GetPixel($x, $y)
    $m = [Math]::Max($p.R, [Math]::Max($p.G, $p.B))
    if ($m -gt 20) { $hits += "$x`:$m" }
  }
  Write-Output ("y={0}: {1}" -f $y, ($hits -join ' '))
}

Write-Output "--- RIGHT ORBITAL OUTER TIPS (x=780..845) ---"
foreach ($y in @(275, 295, 610, 635)) {
  $hits = @()
  for ($x = 775; $x -le 845; $x++) {
    $p = $bmp.GetPixel($x, $y)
    $m = [Math]::Max($p.R, [Math]::Max($p.G, $p.B))
    if ($m -gt 20) { $hits += "$x`:$m" }
  }
  Write-Output ("y={0}: {1}" -f $y, ($hits -join ' '))
}

Write-Output "--- PEDESTAL BOTTOM & BACKGROUND NOISE FLOOR ---"
for ($y = 850; $y -le 890; $y += 4) {
  $pMid = $bmp.GetPixel(512, $y)
  $pCorner = $bmp.GetPixel(60, 60)
  Write-Output ("y={0} center=({1},{2},{3}) corner=({4},{5},{6})" -f $y, $pMid.R, $pMid.G, $pMid.B, $pCorner.R, $pCorner.G, $pCorner.B)
}
$bmp.Dispose()
