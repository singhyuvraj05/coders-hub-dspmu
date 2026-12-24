$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$csharp = @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class TrophyExtractor {
    public struct Pt {
        public double X;
        public double Y;
        public Pt(double x, double y) { X = x; Y = y; }
    }

    public static double SignedDist(double px, double py, Pt[] poly) {
        bool inside = false;
        double minDistSq = double.MaxValue;
        int n = poly.Length;
        for (int i = 0, j = n - 1; i < n; j = i++) {
            Pt a = poly[j], b = poly[i];
            if (((a.Y > py) != (b.Y > py)) &&
                (px < (b.X - a.X) * (py - a.Y) / ((b.Y - a.Y) + 1e-12) + a.X)) {
                inside = !inside;
            }
            double vx = b.X - a.X, vy = b.Y - a.Y;
            double wx = px - a.X, wy = py - a.Y;
            double c1 = wx * vx + wy * vy;
            double c2 = vx * vx + vy * vy;
            double t = c2 > 1e-12 ? Math.Max(0.0, Math.Min(1.0, c1 / c2)) : 0.0;
            double qx = a.X + t * vx, qy = a.Y + t * vy;
            double dSq = (px - qx) * (px - qx) + (py - qy) * (py - qy);
            if (dSq < minDistSq) minDistSq = dSq;
        }
        double dist = Math.Sqrt(minDistSq);
        return inside ? dist : -dist;
    }

    private static double SmoothStep(double e0, double e1, double x) {
        double t = Math.Max(0.0, Math.Min(1.0, (x - e0) / (e1 - e0)));
        return t * t * (3.0 - 2.0 * t);
    }

    private static byte ClampByte(double v) {
        if (v < 0.0) return 0;
        if (v > 255.0) return 255;
        return (byte)Math.Round(v);
    }

    // Distance from a pixel to a tilted ellipse perimeter (normalized geometric distance)
    private static double RibbonBandProximity(double px, double py, double cx, double cy, double rx, double ry, double angleDeg, double bandHalfWidthPx) {
        double rad = angleDeg * Math.PI / 180.0;
        double cos = Math.Cos(rad), sin = Math.Sin(rad);
        double dx = px - cx, dy = py - cy;
        double ux = dx * cos + dy * sin;
        double uy = -dx * sin + dy * cos;
        double r = Math.Sqrt((ux * ux) / (rx * rx) + (uy * uy) / (ry * ry));
        // Approximate pixel distance from ellipse perimeter
        double gradLen = Math.Sqrt((ux * ux) / Math.Pow(rx, 4) + (uy * uy) / Math.Pow(ry, 4)) + 1e-6;
        double pxDist = Math.Abs((ux * ux) / (rx * rx) + (uy * uy) / (ry * ry) - 1.0) / (2.0 * gradLen);
        return 1.0 - SmoothStep(bandHalfWidthPx * 0.45, bandHalfWidthPx, pxDist);
    }

    public static void ProcessAll(string srcPath, string outDir) {
        Bitmap srcBmp = (Bitmap)Bitmap.FromFile(srcPath);
        int w = srcBmp.Width, h = srcBmp.Height;

        Bitmap argb = new Bitmap(w, h, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(argb)) { g.DrawImage(srcBmp, 0, 0, w, h); }
        srcBmp.Dispose();

        BitmapData data = argb.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        byte[] src = new byte[w * h * 4];
        Marshal.Copy(data.Scan0, src, 0, src.Length);
        argb.UnlockBits(data);
        argb.Dispose();

        // Exact sculptural hull (crown + vertical tower + split chamfered pedestal) from diag_trophy_grid.png + fit-ribbons.ps1
        Pt[] monolithPoly = new Pt[] {
            new Pt(395, 146), new Pt(510, 154), new Pt(626, 174),
            new Pt(626, 260), new Pt(642, 680), new Pt(660, 718),
            new Pt(352, 722), new Pt(386, 290)
        };
        Pt[] pedestalPoly = new Pt[] {
            new Pt(352, 716), new Pt(506, 708), new Pt(660, 718),
            new Pt(676, 760), new Pt(729, 810), new Pt(729, 846),
            new Pt(512, 879), new Pt(295, 846), new Pt(297, 810),
            new Pt(337, 760)
        };
        Pt[] crownPoly = new Pt[] {
            new Pt(394, 144), new Pt(510, 154), new Pt(628, 172),
            new Pt(626, 212), new Pt(512, 268), new Pt(394, 212)
        };

        int len = w * h * 4;
        byte[] sculpture = new byte[len];
        byte[] maskZone = new byte[len]; // R=Pedestal, G=EmeraldSeams, B=Crown+Cyan
        byte[] maskSpec = new byte[len]; // R=SilverFacets, G=GraphitePlanes, B=OrbitalRibbons

        for (int y = 0; y < h; y++) {
            double ny = (double)y / (h - 1);
            double edgeFade = SmoothStep(0.02, 0.09, ny) * (1.0 - SmoothStep(0.89, 0.96, ny));
            for (int x = 0; x < w; x++) {
                double nx = (double)x / (w - 1);
                edgeFade = edgeFade * 1.0;
                double xFade = SmoothStep(0.04, 0.12, nx) * (1.0 - SmoothStep(0.88, 0.96, nx));
                int idx = (y * w + x) * 4;

                byte b = src[idx], g = src[idx + 1], r = src[idx + 2];
                int maxCh = Math.Max((int)r, Math.Max((int)g, (int)b));
                int minCh = Math.Min((int)r, Math.Min((int)g, (int)b));
                double lum = 0.299 * r + 0.587 * g + 0.114 * b;
                int spread = maxCh - minCh;

                double dMonolith = SignedDist(x, y, monolithPoly);
                double dPedestal = SignedDist(x, y, pedestalPoly);
                double dSolid = Math.Max(dMonolith, dPedestal);
                double dCrown = SignedDist(x, y, crownPoly);

                // Orbital band proximity masks calibrated mathematically to fit-ribbons.ps1 tips
                double orbA = RibbonBandProximity(x, y, 500.5, 526.0, 321.0, 132.0, 18.5, 19.0);
                double orbB = RibbonBandProximity(x, y, 518.5, 496.0, 352.0, 128.0, -28.5, 19.0);
                double orbZone = Math.Max(orbA, orbB);

                // --- 1. Foreground Sculpture RGBA ---
                double solidAlpha = SmoothStep(-1.5, 1.5, dSolid);
                double bgAlpha = 0.0;
                if (solidAlpha < 0.999) {
                    // Preserve sharp orbital metallic bands cleanly; keep subtle horizon mist only near center
                    double ribbonBoost = orbZone > 0.06 ? SmoothStep(7.0, 34.0, (double)maxCh) : 0.0;
                    double mist = (y < 860 && maxCh > 16) ? SmoothStep(16.0, 56.0, (double)maxCh) * 0.42 : 0.0;
                    bgAlpha = Math.Max(ribbonBoost, mist) * edgeFade * xFade;
                }
                double finalAlpha = Math.Max(solidAlpha, bgAlpha);

                if (finalAlpha > 0.004) {
                    if (solidAlpha > 0.5) {
                        sculpture[idx] = b; sculpture[idx + 1] = g; sculpture[idx + 2] = r;
                    } else {
                        double norm = Math.Min(2.4, 1.0 / Math.Max(0.4, finalAlpha));
                        sculpture[idx] = ClampByte(b * norm);
                        sculpture[idx + 1] = ClampByte(g * norm);
                        sculpture[idx + 2] = ClampByte(r * norm);
                    }
                    sculpture[idx + 3] = ClampByte(finalAlpha * 255.0);
                }

                // --- 2. Zone Masks (R=Pedestal, G=EmeraldSeams, B=Crown+Cyan) ---
                double mPed = SmoothStep(-2.0, 4.0, dPedestal);
                double greenExcess = g - Math.Max((int)r, (int)b * 0.92);
                double mEmerald = (dMonolith > -6.0 && g > 48 && greenExcess > 11)
                    ? SmoothStep(11.0, 62.0, greenExcess) * SmoothStep(48.0, 145.0, (double)g)
                    : 0.0;
                double cyanExcess = b - r;
                double mCrown = SmoothStep(-2.0, 3.0, dCrown) * Math.Max(0.4 * SmoothStep(26.0, 150.0, lum), SmoothStep(14.0, 75.0, cyanExcess));

                maskZone[idx] = ClampByte(mCrown * 255.0);       // B
                maskZone[idx + 1] = ClampByte(mEmerald * 255.0); // G
                maskZone[idx + 2] = ClampByte(mPed * 255.0);     // R
                maskZone[idx + 3] = 255;

                // --- 3. Surface Specular Masks (R=BrushedSilver, G=GraphitePlanes, B=OrbitalRibbons) ---
                double neutral = 1.0 - SmoothStep(14.0, 52.0, (double)spread);
                double mSilver = (dSolid > 0 && lum > 76 && mEmerald < 0.25)
                    ? SmoothStep(76.0, 162.0, lum) * neutral * (1.0 - mEmerald)
                    : 0.0;
                double mGraphite = (dSolid > 0 && lum >= 18 && lum <= 88 && mEmerald < 0.2)
                    ? SmoothStep(16.0, 36.0, lum) * (1.0 - SmoothStep(64.0, 92.0, lum)) * neutral
                    : 0.0;
                double mOrbital = (orbZone > 0.08 && lum > 14 && mEmerald < 0.22)
                    ? orbZone * SmoothStep(14.0, 72.0, lum) * neutral
                    : 0.0;

                maskSpec[idx] = ClampByte(mOrbital * 255.0);   // B
                maskSpec[idx + 1] = ClampByte(mGraphite * 255.0); // G
                maskSpec[idx + 2] = ClampByte(mSilver * 255.0);   // R
                maskSpec[idx + 3] = 255;
            }
        }

        SavePng(sculpture, w, h, Path.Combine(outDir, "trophy_sculpture.png"));
        SavePng(maskZone, w, h, Path.Combine(outDir, "trophy_masks_zone.png"));
        SavePng(maskSpec, w, h, Path.Combine(outDir, "trophy_masks_spec.png"));

        // Composite reconstruction over #050807 & compare vs original
        byte[] reconOnObsidian = new byte[len];
        double mae = 0;
        for (int i = 0; i < len; i += 4) {
            double a = sculpture[i + 3] / 255.0;
            reconOnObsidian[i] = ClampByte(sculpture[i] * a + 7.0 * (1.0 - a));
            reconOnObsidian[i + 1] = ClampByte(sculpture[i + 1] * a + 8.0 * (1.0 - a));
            reconOnObsidian[i + 2] = ClampByte(sculpture[i + 2] * a + 5.0 * (1.0 - a));
            reconOnObsidian[i + 3] = 255;
            mae += (Math.Abs(src[i] - reconOnObsidian[i]) + Math.Abs(src[i + 1] - reconOnObsidian[i + 1]) + Math.Abs(src[i + 2] - reconOnObsidian[i + 2])) / 3.0;
        }
        Console.WriteLine("TROPHY_STATIC_MAE_VS_ORIG: " + (mae / (w * h)).ToString("F4"));
        SavePng(reconOnObsidian, w, h, Path.Combine(outDir, "recon_trophy.png"));

        BuildDiagnosticSheets(src, reconOnObsidian, sculpture, maskZone, maskSpec, w, h, outDir);
    }

    private static void SavePng(byte[] buf, int w, int h, string path) {
        using (Bitmap bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb)) {
            BitmapData data = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
            Marshal.Copy(buf, 0, data.Scan0, buf.Length);
            bmp.UnlockBits(data);
            bmp.Save(path, ImageFormat.Png);
        }
    }

    private static Bitmap MakeBmp(byte[] buf, int w, int h) {
        Bitmap bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb);
        BitmapData data = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        Marshal.Copy(buf, 0, data.Scan0, buf.Length);
        bmp.UnlockBits(data);
        return bmp;
    }

    private static void BuildDiagnosticSheets(byte[] orig, byte[] recon, byte[] sculp, byte[] zMask, byte[] sMask, int w, int h, string outDir) {
        int tw = 420, th = 420, pad = 14, capH = 26;
        Bitmap sheet = new Bitmap(tw * 3 + pad * 4, (th + capH) * 2 + pad * 3, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(sheet))
        using (Bitmap bOrig = MakeBmp(orig, w, h))
        using (Bitmap bRecon = MakeBmp(recon, w, h))
        using (Bitmap bSculp = MakeBmp(sculp, w, h))
        using (Bitmap bZone = MakeBmp(zMask, w, h))
        using (Bitmap bSpec = MakeBmp(sMask, w, h))
        using (Font f = new Font("Consolas", 10, FontStyle.Bold))
        using (Brush br = new SolidBrush(Color.FromArgb(240, 246, 243)))
        using (Brush cL = new SolidBrush(Color.FromArgb(46, 56, 52)))
        using (Brush cD = new SolidBrush(Color.FromArgb(28, 36, 33))) {
            g.Clear(Color.FromArgb(8, 12, 11));
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;

            var items = new[] {
                new { Bmp = bOrig, Label = "1. ORIGINAL (trophy_legacy.jpg)", Check = false },
                new { Bmp = bRecon, Label = "2. STATIC RECONSTRUCTION (#050807)", Check = false },
                new { Bmp = bSculp, Label = "3. TRANSPARENT SCULPTURE + RIBBONS", Check = true },
                new { Bmp = bZone, Label = "4. ZONE MASKS (R:Pedestal G:Emerald B:Crown)", Check = false },
                new { Bmp = bSpec, Label = "5. SPECULAR MASKS (R:Silver G:Graphite B:Ribbons)", Check = false }
            };

            for (int i = 0; i < items.Length; i++) {
                int col = i % 3, row = i / 3;
                int rx = pad + col * (tw + pad), ry = pad + row * (th + capH + pad);
                g.DrawString(items[i].Label, f, br, rx, ry + 4);
                int iy = ry + capH;
                if (items[i].Check) {
                    int sq = 14;
                    for (int cy = 0; cy < th; cy += sq)
                        for (int cx = 0; cx < tw; cx += sq)
                            g.FillRectangle(((cx / sq + cy / sq) % 2 == 0) ? cD : cL, rx + cx, iy + cy, Math.Min(sq, tw - cx), Math.Min(sq, th - cy));
                }
                g.DrawImage(items[i].Bmp, rx, iy, tw, th);
            }
        }
        sheet.Save(Path.Combine(outDir, "contact_sheet_trophy_masks.png"), ImageFormat.Png);
        sheet.Dispose();
    }
}
'@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing
$srcPath = (Resolve-Path 'public/assets/trophy_legacy.jpg').Path
$outDir = (Resolve-Path 'assets-src/trophy/output').Path
[TrophyExtractor]::ProcessAll($srcPath, $outDir)
Get-ChildItem -Path $outDir | Select-Object Name, @{N='KB';E={[Math]::Round($_.Length/1KB,1)}}
