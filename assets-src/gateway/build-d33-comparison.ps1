$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$origPath = (Resolve-Path 'public/assets/gateway_collective.jpg').Path
$shotFallback = 'C:\Users\user\.gemini\antigravity\brain\9314638e-f38a-4df0-8dc6-47d47b9f05b1\browser_evidence\e0c2b837-4cf3-4f00-a436-17ab353eeb00\final_step_49.png'
$shotFirstGl = 'C:\Users\user\.gemini\antigravity\brain\9314638e-f38a-4df0-8dc6-47d47b9f05b1\browser_evidence\e0c2b837-4cf3-4f00-a436-17ab353eeb00\final_step_55.png'
$shotSettled = 'C:\Users\user\.gemini\antigravity\brain\9314638e-f38a-4df0-8dc6-47d47b9f05b1\browser_evidence\e0c2b837-4cf3-4f00-a436-17ab353eeb00\final_step_61.png'
$outSheet = Join-Path (Resolve-Path 'assets-src/gateway/output').Path 'cmp_d33_handoff_4way.png'

# Hero stage box on 1440x900 desktop is at (843.85, 281.42) with size 512 x 382.5.
# Crop 580 x 455 region centered around stage so architectural grid & edges are clearly visible at 1:1 display scale.
$cropX = 810
$cropY = 245
$tileW = 580
$tileH = 455
$pad = 16
$capH = 34

$sheetW = $tileW * 2 + $pad * 3
$sheetH = ($tileH + $capH) * 2 + $pad * 3

$sheet = New-Object System.Drawing.Bitmap($sheetW, $sheetH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($sheet)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.Clear([System.Drawing.Color]::FromArgb(8, 12, 11))

$font = New-Object System.Drawing.Font('Consolas', 12, [System.Drawing.FontStyle]::Bold)
$brushTitle = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(244, 247, 245))
$brushBg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(5, 8, 7))
$penBorder = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(34, 51, 44), 1)

$tiles = @(
  @{ Label = '1. ORIGINAL ARTWORK (gateway_collective.jpg @ 512x382)'; Kind = 'orig'; X = $pad; Y = $pad },
  @{ Label = '2. CORRECTED STATIC FALLBACK (transparent poster)'; Kind = 'crop'; Path = $shotFallback; X = $pad * 2 + $tileW; Y = $pad },
  @{ Label = '3. FIRST INTERACTIVE WEBGL FRAME (handoff)'; Kind = 'crop'; Path = $shotFirstGl; X = $pad; Y = $pad * 2 + $capH + $tileH },
  @{ Label = '4. STABILIZED INTERACTIVE GATEWAY (~2.0s active)'; Kind = 'crop'; Path = $shotSettled; X = $pad * 2 + $tileW; Y = $pad * 2 + $capH + $tileH }
)

foreach ($tile in $tiles) {
  $tx = [int]$tile.X
  $ty = [int]$tile.Y
  $g.DrawString($tile.Label, $font, $brushTitle, $tx, $ty + 6)
  $iy = $ty + $capH
  $g.FillRectangle($brushBg, $tx, $iy, $tileW, $tileH)

  if ($tile.Kind -eq 'orig') {
    $origImg = [System.Drawing.Bitmap]::FromFile($origPath)
    # Render at exact 512x382.5 equivalent scale centered identically inside the 580x455 crop window (offset 34, 36)
    $g.DrawImage($origImg, $tx + 34, $iy + 36, 512, 383)
    $origImg.Dispose()
  } else {
    $shot = [System.Drawing.Bitmap]::FromFile($tile.Path)
    $sx = $shot.Width / 1440.0
    $sy = $shot.Height / 900.0
    $srcRect = New-Object System.Drawing.Rectangle([int][Math]::Round($cropX * $sx), [int][Math]::Round($cropY * $sy), [int][Math]::Round($tileW * $sx), [int][Math]::Round($tileH * $sy))
    $dstRect = New-Object System.Drawing.Rectangle($tx, $iy, $tileW, $tileH)
    $g.DrawImage($shot, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
    $shot.Dispose()
  }
  $g.DrawRectangle($penBorder, $tx, $iy, $tileW - 1, $tileH - 1)
}

$sheet.Save($outSheet, [System.Drawing.Imaging.ImageFormat]::Png)
$penBorder.Dispose(); $brushBg.Dispose(); $brushTitle.Dispose(); $font.Dispose(); $g.Dispose(); $sheet.Dispose()
Write-Output ("Saved 4-way D3.3 comparison sheet: " + $outSheet)
