$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$csharp = @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class TrophyExtractorB {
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

    private static double RibbonBandProximity(double px, double py, double cx, double cy, double rx, double ry, double angleDeg, double bandHalfWidthPx) {
        double rad = angleDeg * Math.PI / 180.0;
        double cos = Math.Cos(rad), sin = Math.Sin(rad);
        double dx = px - cx, dy = py - cy;
        double ux = dx * cos + dy * sin;
        double uy = -dx * sin + dy * cos;
        double gradLen = Math.Sqrt((ux * ux) / Math.Pow(rx, 4) + (uy * uy) / Math.Pow(ry, 4)) + 1e-6;
        double pxDist = Math.Abs((ux * ux) / (rx * rx) + (uy * uy) / (ry * ry) - 1.0) / (2.0 * gradLen);
        return 1.0 - SmoothStep(bandHalfWidthPx * 0.42, bandHalfWidthPx, pxDist);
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
        // Oriented facet polygons for true multi-facet directional studio response
        Pt[] rightSilverBladePoly = new Pt[] {
            new Pt(510, 268), new Pt(624, 180), new Pt(624, 480),
            new Pt(540, 560), new Pt(502, 470), new Pt(502, 280)
        };
        Pt[] leftWingPoly = new Pt[] {
            new Pt(395, 152), new Pt(485, 250), new Pt(476, 620),
            new Pt(355, 716), new Pt(386, 290)
        };

        int len = w * h * 4;
        byte[] sculpture = new byte[len];
        byte[] maskZone = new byte[len];   // R=Pedestal, G=EmeraldSeams, B=Crown+Cyan
        byte[] maskOrbs = new byte[len];   // R=OrbA, G=OrbB, B=BevelSharpEdges
        byte[] maskNormal = new byte[len]; // R=FacetNormalX(0.5=center), G=FacetNormalY, B=SilverVsGraphite

        for (int y = 0; y < h; y++) {
            for (int x = 0; x < w; x++) {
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
                double dRightBlade = SignedDist(x, y, rightSilverBladePoly);
                double dLeftWing = SignedDist(x, y, leftWingPoly);

                // Tightly calibrated ellipse bands (halfWidth 9.5px hugs metallic stroke only; removes outer mist completely)
                double orbA = RibbonBandProximity(x, y, 500.5, 526.0, 321.0, 132.0, 18.5, 9.5);
                double orbB = RibbonBandProximity(x, y, 518.5, 496.0, 352.0, 128.0, -28.5, 9.5);
                double orbTight = Math.Max(orbA, orbB);

                // Local edge sharpness via horizontal/vertical gradient magnitude (detects dark titanium ribbon strokes too)
                int xPrev = Math.Max(0, x - 2), xNext = Math.Min(w - 1, x + 2);
                int yPrev = Math.Max(0, y - 2), yNext = Math.Min(h - 1, y + 2);
                int iL = (y * w + xPrev) * 4, iR = (y * w + xNext) * 4;
                int iU = (yPrev * w + x) * 4, iD = (yNext * w + x) * 4;
                double lumL = 0.299 * src[iL + 2] + 0.587 * src[iL + 1] + 0.114 * src[iL];
                double lumR = 0.299 * src[iR + 2] + 0.587 * src[iR + 1] + 0.114 * src[iR];
                double lumU = 0.299 * src[iU + 2] + 0.587 * src[iU + 1] + 0.114 * src[iU];
                double lumD = 0.299 * src[iD + 2] + 0.587 * src[iD + 1] + 0.114 * src[iD];
                double edgeGrad = Math.Sqrt((lumR - lumL) * (lumR - lumL) + (lumD - lumU) * (lumD - lumU));

                // --- 1. Artifact-Free Foreground Sculpture RGBA ---
                double solidAlpha = SmoothStep(-1.3, 1.3, dSolid);
                double ribbonAlpha = 0.0;
                if (solidAlpha < 0.999) {
                    // Preserve BOTH bright silver ribbon highlights AND dark charcoal metallic ribbon spans without mist halos
                    if (orbTight > 0.04) {
                        double lumDrive = SmoothStep(11.0, 27.0, (double)maxCh);
                        double edgeDrive = SmoothStep(6.0, 17.0, edgeGrad);
                        ribbonAlpha = orbTight * Math.Max(lumDrive, edgeDrive * 0.92);
                    }
                }
                double finalAlpha = Math.Max(solidAlpha, ribbonAlpha);

                if (finalAlpha > 0.004) {
                    if (solidAlpha > 0.5) {
                        sculpture[idx] = b; sculpture[idx + 1] = g; sculpture[idx + 2] = r;
                    } else {
                        // Gently clamp un-premultiplied ribbon color so edges stay clean metallic silver on gray/checkerboard
                        double norm = Math.Min(1.8, 1.0 / Math.Max(0.55, finalAlpha));
                        sculpture[idx] = ClampByte(b * norm);
                        sculpture[idx + 1] = ClampByte(g * norm);
                        sculpture[idx + 2] = ClampByte(r * norm);
                    }
                    sculpture[idx + 3] = ClampByte(finalAlpha * 255.0);
                }

                // --- 2. Zone Masks (R=Pedestal, G=EmeraldSeams, B=Crown+Cyan) ---
                double mPed = SmoothStep(-1.5, 3.0, dPedestal);
                double greenExcess = g - Math.Max((int)r, (int)b * 0.9);
                double mEmerald = (dMonolith > -5.0 && g > 44 && greenExcess > 10)
                    ? SmoothStep(10.0, 58.0, greenExcess) * SmoothStep(44.0, 140.0, (double)g)
                    : 0.0;
                double cyanExcess = b - r;
                double mCrown = SmoothStep(-1.5, 3.0, dCrown) * Math.Max(0.45 * SmoothStep(24.0, 145.0, lum), SmoothStep(14.0, 72.0, cyanExcess));

                maskZone[idx] = ClampByte(mCrown * 255.0);       // B
                maskZone[idx + 1] = ClampByte(mEmerald * 255.0); // G
                maskZone[idx + 2] = ClampByte(mPed * 255.0);     // R
                maskZone[idx + 3] = 255;

                // --- 3. Independent Orbital & Bevel Edge Masks (R=OrbA, G=OrbB, B=SharpBevelCatch) ---
                // Front-crossing occlusion guard: inside monolith, ribbons pass in front ONLY across y > 485!
                bool inFrontChest = (dMonolith <= 0.0) || (y > 485);
                double neutral = 1.0 - SmoothStep(16.0, 54.0, (double)spread);
                double orbSignal = Math.Max(SmoothStep(11.0, 29.0, lum), SmoothStep(6.0, 17.0, edgeGrad) * 0.90);
                double mOrbA = (inFrontChest && orbA > 0.06 && (lum > 11.0 || edgeGrad > 6.0) && mEmerald < 0.25)
                    ? orbA * orbSignal * neutral
                    : 0.0;
                double mOrbB = (inFrontChest && orbB > 0.06 && (lum > 11.0 || edgeGrad > 6.0) && mEmerald < 0.25)
                    ? orbB * orbSignal * neutral
                    : 0.0;

                double mBevel = (dSolid > 0 && edgeGrad > 18 && mEmerald < 0.25)
                    ? SmoothStep(18.0, 68.0, edgeGrad)
                    : 0.0;

                maskOrbs[idx] = ClampByte(mBevel * 255.0); // B: crisp bevel chamfers
                maskOrbs[idx + 1] = ClampByte(mOrbB * 255.0); // G: Band B strictly
                maskOrbs[idx + 2] = ClampByte(mOrbA * 255.0); // R: Band A strictly
                maskOrbs[idx + 3] = 255;

                // --- 4. Facet-Orientation & Brushed Specular Map (R=NormalX, G=NormalY, B=SilverStrength) ---
                double fnX = 0.0; // -1 left-facing, 0 center, +1 right-facing
                double fnY = 0.2;
                if (dCrown > 0) {
                    fnX = (x < 512) ? -0.45 : 0.45;
                    fnY = 0.78;
                } else if (dPedestal > 0) {
                    fnX = Math.Max(-0.9, Math.Min(0.9, (x - 512.0) / 195.0));
                    fnY = 0.48;
                } else if (dRightBlade > 0) {
                    fnX = 0.65;
                    fnY = 0.28;
                } else if (dLeftWing > 0) {
                    fnX = -0.68;
                    fnY = 0.22;
                } else if (dMonolith > 0) {
                    fnX = (x - 506.0) / 135.0;
                    fnY = 0.15;
                }

                double mSilver = (dSolid > 0 && lum > 68 && mEmerald < 0.25)
                    ? SmoothStep(68.0, 155.0, lum) * neutral * (1.0 - mEmerald)
                    : 0.0;

                maskNormal[idx] = ClampByte(mSilver * 255.0);              // B: Silver strength
                maskNormal[idx + 1] = ClampByte((fnY * 0.5 + 0.5) * 255.0); // G: Facet Y
                maskNormal[idx + 2] = ClampByte((fnX * 0.5 + 0.5) * 255.0); // R: Facet X
                maskNormal[idx + 3] = 255;
            }
        }

        SavePng(sculpture, w, h, Path.Combine(outDir, "trophy_sculpture_b.png"));
        SavePng(maskZone, w, h, Path.Combine(outDir, "trophy_masks_zone_b.png"));
        SavePng(maskOrbs, w, h, Path.Combine(outDir, "trophy_masks_orbs_b.png"));
        SavePng(maskNormal, w, h, Path.Combine(outDir, "trophy_masks_normals_b.png"));

        BuildArtifactAuditSheet(sculpture, w, h, outDir);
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

    private static void BuildArtifactAuditSheet(byte[] sculp, int w, int h, string outDir) {
        int tw = 420, th = 420, pad = 14, capH = 26;
        Bitmap sheet = new Bitmap(tw * 2 + pad * 3, (th + capH) * 2 + pad * 3, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(sheet))
        using (Bitmap bSculp = MakeBmp(sculp, w, h))
        using (Font f = new Font("Consolas", 10, FontStyle.Bold))
        using (Brush br = new SolidBrush(Color.FromArgb(240, 246, 243)))
        using (Brush bgHero = new LinearGradientBrush(new Point(0, 0), new Point(tw, th), Color.FromArgb(8, 28, 20), Color.FromArgb(5, 8, 7)))
        using (Brush bgGray = new SolidBrush(Color.FromArgb(82, 90, 86)))
        using (Brush cL = new SolidBrush(Color.FromArgb(52, 62, 58)))
        using (Brush cD = new SolidBrush(Color.FromArgb(30, 38, 35))) {
            g.Clear(Color.FromArgb(8, 12, 11));
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;

            var panels = new[] {
                new { Label = "1. ON PURE BLACK (#000000)", Kind = 0, Col = 0, Row = 0 },
                new { Label = "2. ON ACHIEVEMENTS HERO (#081C14)", Kind = 1, Col = 1, Row = 0 },
                new { Label = "3. ON CONTRASTING GRAY (#525A56)", Kind = 2, Col = 0, Row = 1 },
                new { Label = "4. ON TRANSPARENCY CHECKERBOARD", Kind = 3, Col = 1, Row = 1 }
            };

            foreach (var p in panels) {
                int rx = pad + p.Col * (tw + pad), ry = pad + p.Row * (th + capH + pad);
                g.DrawString(p.Label, f, br, rx, ry + 4);
                int iy = ry + capH;
                if (p.Kind == 0) g.FillRectangle(Brushes.Black, rx, iy, tw, th);
                else if (p.Kind == 1) g.FillRectangle(bgHero, rx, iy, tw, th);
                else if (p.Kind == 2) g.FillRectangle(bgGray, rx, iy, tw, th);
                else {
                    int sq = 14;
                    for (int cy = 0; cy < th; cy += sq)
                        for (int cx = 0; cx < tw; cx += sq)
                            g.FillRectangle(((cx / sq + cy / sq) % 2 == 0) ? cD : cL, rx + cx, iy + cy, Math.Min(sq, tw - cx), Math.Min(sq, th - cy));
                }
                g.DrawImage(bSculp, rx, iy, tw, th);
            }
        }
        sheet.Save(Path.Combine(outDir, "diag_artifact_audit.png"), ImageFormat.Png);
        sheet.Dispose();
    }
}
'@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing
$srcPath = (Resolve-Path 'public/assets/trophy_legacy.jpg').Path
$outDir = (Resolve-Path 'assets-src/trophy/output').Path
[TrophyExtractorB]::ProcessAll($srcPath, $outDir)
Get-ChildItem -Path $outDir/*_b.png, $outDir/diag_artifact_audit.png | Select-Object Name, @{N='KB';E={[Math]::Round($_.Length/1KB,1)}}
