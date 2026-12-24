$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$csharp = @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class GatewayRuntimePromoter {
    private static double SmoothStep(double e0, double e1, double x) {
        double t = Math.Max(0.0, Math.Min(1.0, (x - e0) / (e1 - e0)));
        return t * t * (3.0 - 2.0 * t);
    }

    private static byte ClampByte(double v) {
        if (v < 0.0) return 0;
        if (v > 255.0) return 255;
        return (byte)Math.Round(v);
    }

    private static byte[] LoadResizedBGRA(string path, int targetW, int targetH) {
        using (Bitmap src = (Bitmap)Bitmap.FromFile(path))
        using (Bitmap dst = new Bitmap(targetW, targetH, PixelFormat.Format32bppArgb)) {
            using (Graphics g = Graphics.FromImage(dst)) {
                g.CompositingMode = CompositingMode.SourceCopy;
                g.CompositingQuality = CompositingQuality.HighQuality;
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                g.DrawImage(src, 0, 0, targetW, targetH);
            }
            BitmapData data = dst.LockBits(new Rectangle(0, 0, targetW, targetH), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            byte[] buf = new byte[targetW * targetH * 4];
            Marshal.Copy(data.Scan0, buf, 0, buf.Length);
            dst.UnlockBits(data);
            return buf;
        }
    }

    private static void SaveOptimizedPng(byte[] buf, int w, int h, string outPath, PixelFormat fmt) {
        using (Bitmap bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb)) {
            BitmapData data = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
            Marshal.Copy(buf, 0, data.Scan0, buf.Length);
            bmp.UnlockBits(data);
            if (fmt == PixelFormat.Format24bppRgb) {
                using (Bitmap rgb24 = new Bitmap(w, h, PixelFormat.Format24bppRgb)) {
                    using (Graphics g = Graphics.FromImage(rgb24)) {
                        g.DrawImage(bmp, 0, 0, w, h);
                    }
                    rgb24.Save(outPath, ImageFormat.Png);
                }
            } else {
                bmp.Save(outPath, ImageFormat.Png);
            }
        }
    }

    private static void CleanAlphaRGB(byte[] buf, int darkFloor) {
        for (int i = 0; i < buf.Length; i += 4) {
            byte a = buf[i + 3];
            if (a <= 1) {
                buf[i] = 0; buf[i + 1] = 0; buf[i + 2] = 0; buf[i + 3] = 0;
            } else if (darkFloor > 0 && buf[i] <= darkFloor && buf[i + 1] <= darkFloor && buf[i + 2] <= darkFloor) {
                buf[i] = 0; buf[i + 1] = 0; buf[i + 2] = 0;
            }
        }
    }

    private static byte[] CompositePoster(int w, int h, byte[][] layers) {
        byte[] outBuf = new byte[w * h * 4];
        for (int l = 0; l < layers.Length; l++) {
            byte[] src = layers[l];
            for (int i = 0; i < outBuf.Length; i += 4) {
                double sa = src[i + 3] / 255.0;
                if (sa <= 0.001) continue;
                double da = outBuf[i + 3] / 255.0;
                double outA = sa + da * (1.0 - sa);
                if (outA <= 0.001) continue;
                for (int c = 0; c < 3; c++) {
                    double num = src[i + c] * sa + outBuf[i + c] * da * (1.0 - sa);
                    outBuf[i + c] = ClampByte(num / outA);
                }
                outBuf[i + 3] = ClampByte(outA * 255.0);
            }
        }
        return outBuf;
    }

    public static void Promote(string d31OutDir, string prodDir) {
        Directory.CreateDirectory(prodDir);

        const int W = 1024;
        const int H = 765;

        byte[] layA = LoadResizedBGRA(Path.Combine(d31OutDir, "A_outer_armour.png"), W, H);
        byte[] layB = LoadResizedBGRA(Path.Combine(d31OutDir, "B_primary_emerald_frame.png"), W, H);
        byte[] layC = LoadResizedBGRA(Path.Combine(d31OutDir, "C_recessed_tunnel_frames.png"), W, H);
        byte[] layD = LoadResizedBGRA(Path.Combine(d31OutDir, "D_interior_cleaned.png"), W, H);
        byte[] layH = LoadResizedBGRA(Path.Combine(d31OutDir, "H_ground_atmosphere.png"), W, H);

        byte[] maskE = LoadResizedBGRA(Path.Combine(d31OutDir, "E_cyan_perimeter_mask.png"), W, H);
        byte[] maskF = LoadResizedBGRA(Path.Combine(d31OutDir, "F_emerald_illumination_mask.png"), W, H);
        byte[] maskG = LoadResizedBGRA(Path.Combine(d31OutDir, "G_metallic_highlight_mask.png"), W, H);

        // 1. Preserve soft atmospheric smoke, outer filaments & bottom cyan reflection while converting
        //    near-black background (#000..#020202) to transparent alpha + dissolving outer borders cleanly.
        for (int y = 0; y < H; y++) {
            double ny = (double)y / (H - 1);
            double botFade = 1.0 - SmoothStep(0.92, 0.992, ny);
            double topFade = SmoothStep(0.01, 0.06, ny);
            for (int x = 0; x < W; x++) {
                double nx = (double)x / (W - 1);
                double leftFade = SmoothStep(0.015, 0.085, nx);
                double rightFade = 1.0 - SmoothStep(0.915, 0.985, nx);
                double dx = (nx - 0.5) / 0.49;
                double dy = (ny - 0.5) / 0.49;
                double ellipseFade = 1.0 - SmoothStep(0.82, 1.0, Math.Sqrt(dx * dx + dy * dy));

                int idx = (y * W + x) * 4;
                double origAlpha = layH[idx + 3] / 255.0;
                if (origAlpha <= 0.004) {
                    layH[idx] = 0; layH[idx + 1] = 0; layH[idx + 2] = 0; layH[idx + 3] = 0;
                    continue;
                }

                byte b = layH[idx], g = layH[idx + 1], r = layH[idx + 2];
                int maxCh = Math.Max((int)r, Math.Max((int)g, (int)b));

                // SmoothScreen-like atmospheric glow lift: eliminates <=7 JPEG block speckles and prevents
                // dark smoke from muddying #081b14 green backdrop while keeping floor reflections & filaments silky
                double lumAlpha = SmoothStep(7.0, 62.0, (double)maxCh);
                double mult = botFade * topFade * leftFade * rightFade * ellipseFade;
                double finalAlpha = origAlpha * lumAlpha * mult;

                if (finalAlpha > 0.004) {
                    // Screen-style color normalization: keep faint mist & floor reflections purely luminous (rgb / alpha)
                    double norm = Math.Min(3.2, 1.0 / Math.Max(0.26, lumAlpha));
                    layH[idx] = ClampByte(b * norm);
                    layH[idx + 1] = ClampByte(g * norm);
                    layH[idx + 2] = ClampByte(r * norm);
                    layH[idx + 3] = ClampByte(finalAlpha * 255.0);
                } else {
                    layH[idx] = 0; layH[idx + 1] = 0; layH[idx + 2] = 0; layH[idx + 3] = 0;
                }
            }
        }

        CleanAlphaRGB(layA, 2);
        CleanAlphaRGB(layB, 2);
        CleanAlphaRGB(layC, 2);
        CleanAlphaRGB(layD, 1);
        CleanAlphaRGB(layH, 2);

        // 2. Pack masks E (R), F (G), G (B) into one RGB texture
        byte[] packedEFG = new byte[W * H * 4];
        for (int i = 0; i < packedEFG.Length; i += 4) {
            packedEFG[i] = maskG[i + 1];     // B: Metallic Specular G
            packedEFG[i + 1] = maskF[i + 1]; // G: Emerald Illumination F
            packedEFG[i + 2] = maskE[i];     // R: Cyan Perimeter E
            packedEFG[i + 3] = 255;
        }

        // 3. Emit exact resting-frame transparent poster fallback matching WebGL Frame 0 1:1
        byte[] poster = CompositePoster(W, H, new byte[][] { layD, layC, layB, layH, layA });

        SaveOptimizedPng(layA, W, H, Path.Combine(prodDir, "layer-a-armour.png"), PixelFormat.Format32bppArgb);
        SaveOptimizedPng(layB, W, H, Path.Combine(prodDir, "layer-b-emerald.png"), PixelFormat.Format32bppArgb);
        SaveOptimizedPng(layC, W, H, Path.Combine(prodDir, "layer-c-tunnel.png"), PixelFormat.Format32bppArgb);
        SaveOptimizedPng(layD, W, H, Path.Combine(prodDir, "layer-d-void.png"), PixelFormat.Format32bppArgb);
        SaveOptimizedPng(layH, W, H, Path.Combine(prodDir, "layer-h-ground.png"), PixelFormat.Format32bppArgb);
        SaveOptimizedPng(packedEFG, W, H, Path.Combine(prodDir, "masks-efg.png"), PixelFormat.Format24bppRgb);
        SaveOptimizedPng(poster, W, H, Path.Combine(prodDir, "gateway-poster.png"), PixelFormat.Format32bppArgb);
    }
}
'@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing
$d31Dir = (Resolve-Path 'assets-src/gateway/output').Path
$prodDir = Join-Path (Resolve-Path 'public/assets').Path 'gateway'
[GatewayRuntimePromoter]::Promote($d31Dir, $prodDir)
Get-ChildItem -Path $prodDir | Select-Object Name, @{N='KB';E={[Math]::Round($_.Length/1KB,1)}} | Sort-Object KB -Descending
