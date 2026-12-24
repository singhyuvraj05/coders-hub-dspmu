$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path 'public/assets/gateway_collective.jpg').Path)

function FindBrightPeaksX([int]$y, [int]$x0, [int]$x1) {
  $res = @()
  $prevLum = 0
  for ($x = $x0; $x -le $x1; $x++) {
    $p = $bmp.GetPixel($x, $y)
    $lum = [int](0.299*$p.R + 0.587*$p.G + 0.114*$p.B)
    $pNext = if ($x -lt $x1) { $bmp.GetPixel($x+1, $y) } else { $p }
    $nextLum = [int](0.299*$pNext.R + 0.587*$pNext.G + 0.114*$pNext.B)
    if ($lum -gt 115 -and $lum -ge $prevLum -and $lum -ge $nextLum) {
      $res += "$x($lum)"
    }
    $prevLum = $lum
  }
  return ($res -join ', ')
}

foreach ($y in @(150, 174, 226, 260, 290, 340, 398, 440, 500, 540, 580, 620, 660, 700, 750, 816)) {
  Write-Output ("y={0,3} LEFT : {1}" -f $y, (FindBrightPeaksX $y 295 602))
  Write-Output ("y={0,3} RIGHT: {1}" -f $y, (FindBrightPeaksX $y 598 905))
}
$bmp.Dispose()
