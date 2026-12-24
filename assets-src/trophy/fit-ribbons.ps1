$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path 'public/assets/trophy_legacy.jpg').Path)

# Check exact pixel bounds along major axis of Ellipse A (top-left -> bottom-right) & Ellipse B (bottom-left -> top-right)
Write-Output "--- PEDESTAL OUTER CORNERS (y=720..880) ---"
foreach ($y in @(722, 760, 818, 845, 872)) {
  $lx = 0; $rx = 0
  for ($x = 260; $x -le 450; $x++) { $p = $bmp.GetPixel($x, $y); if ([Math]::Max($p.R, [Math]::Max($p.G, $p.B)) -gt 14) { $lx = $x; break } }
  for ($x = 760; $x -ge 580; $x--) { $p = $bmp.GetPixel($x, $y); if ([Math]::Max($p.R, [Math]::Max($p.G, $p.B)) -gt 14) { $rx = $x; break } }
  Write-Output ("y={0}: left={1} right={2}" -f $y, $lx, $rx)
}

Write-Output "--- ELLIPSE RIBBON POINTS ---"
foreach ($x in @(196, 250, 350, 500, 650, 750, 828)) {
  $ys = @()
  for ($y = 240; $y -le 710; $y += 2) {
    $p = $bmp.GetPixel($x, $y)
    $m = [Math]::Max($p.R, [Math]::Max($p.G, $p.B))
    if ($m -gt 48 -and ($x -lt 340 -or $x -gt 675)) {
      $ys += "$y($m)"
    }
  }
  if ($ys.Count -gt 0) { Write-Output ("x={0}: {1}" -f $x, ($ys -join ' ')) }
}
$bmp.Dispose()
