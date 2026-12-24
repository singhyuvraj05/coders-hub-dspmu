$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path 'public/assets/gateway_collective.jpg').Path)

# Find exact bright frame ridges on horizontal y levels on the left half
$ys = @(150, 185, 224, 240, 265, 292, 315, 342, 375, 420, 470, 520, 560, 600, 640, 678, 710, 745, 780)
foreach ($y in $ys) {
  $edges = @()
  for ($x = 295; $x -le 605; $x += 2) {
    $p = $bmp.GetPixel($x, $y)
    $lum = [int](0.299*$p.R + 0.587*$p.G + 0.114*$p.B)
    $gDom = $p.G - [Math]::Max($p.R, $p.B)
    if ($lum -gt 125 -or ($p.G -gt 135 -and $p.B -gt 95)) {
      $tag = if ($p.B -gt $p.G - 5 -and $p.B -gt 130) { 'C' } elseif ($gDom -gt 20) { 'E' } else { 'M' }
      $edges += "$x`:$tag($lum)"
    }
  }
  Write-Output ("y={0,3}: {1}" -f $y, ($edges -join ' '))
}
$bmp.Dispose()
