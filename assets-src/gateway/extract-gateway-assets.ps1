$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$csharp = @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class GatewayExtractor {
    public struct Pt {
        public double X;
        public double Y;
        public Pt(double x, double y) { X = x; Y = y; }
    }

    // Build symmetric closed polygon from left-half polyline (top-center down to bottom-center)
    public static Pt[] BuildSymPoly(double[] leftXY) {
        int count = leftXY.Length / 2;
        var list = new List<Pt>();
        for (int i = 0; i < count; i++) {
            list.Add(new Pt(leftXY[i * 2], leftXY[i * 2 + 1]));
        }
        for (int i = count - 2; i >= 1; i--) {
            list.Add(new Pt(1199.0 - leftXY[i * 2], leftXY[i * 2 + 1]));
        }
        return list.ToArray();
    }

    // Signed distance to polygon: > 0 inside, < 0 outside, along with nearest boundary point
    public static double SignedDist(double px, double py, Pt[] poly, out double nearX, out double nearY) {
        bool inside = false;
        double minDistSq = double.MaxValue;
        nearX = px;
        nearY = py;
        int n = poly.Length;
        for (int i = 0, j = n - 1; i < n; j = i++) {
            Pt a = poly[j];
            Pt b = poly[i];
            if (((a.Y > py) != (b.Y > py)) &&
                (px < (b.X - a.X) * (py - a.Y) / ((b.Y - a.Y) + 1e-12) + a.X)) {
                inside = !inside;
            }
            double vx = b.X - a.X;
            double vy = b.Y - a.Y;
            double wx = px - a.X;
            double wy = py - a.Y;
            double c1 = wx * vx + wy * vy;
            double c2 = vx * vx + vy * vy;
            double t = c2 > 1e-12 ? Math.Max(0.0, Math.Min(1.0, c1 / c2)) : 0.0;
            double qx = a.X + t * vx;
            double qy = a.Y + t * vy;
            double dx = px - qx;
            double dy = py - qy;
            double dSq = dx * dx + dy * dy;
            if (dSq < minDistSq) {
                minDistSq = dSq;
                nearX = qx;
                nearY = qy;
            }
        }
        double dist = Math.Sqrt(minDistSq);
        return inside ? dist : -dist;
    }

    private static double SmoothStep(double e0, double e1, double x) {
        double t = Math.Max(0.0, Math.Min(1.0, (x - e0) / (e1 - e0)));
        return t * t * (3.0 - 2.0 * t);
    }

    public static byte[] ReadBGRA(Bitmap bmp) {
        int w = bmp.Width, h = bmp.Height;
        Bitmap argb = new Bitmap(w, h, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(argb)) {
            g.DrawImage(bmp, 0, 0, w, h);
        }
        BitmapData data = argb.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        byte[] buf = new byte[w * h * 4];
        Marshal.Copy(data.Scan0, buf, 0, buf.Length);
        argb.UnlockBits(data);
        argb.Dispose();
        return buf;
    }

    public static Bitmap FromBGRA(byte[] buf, int w, int h) {
        Bitmap bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb);
        BitmapData data = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        Marshal.Copy(buf, 0, data.Scan0, buf.Length);
        bmp.UnlockBits(data);
        return bmp;
    }

    private static byte ClampByte(double v) {
        if (v < 0.0) return 0;
        if (v > 255.0) return 255;
        return (byte)Math.Round(v);
    }

    // Extract radial neighborhood mist background for baked interior wires/dots cleanup
    public static byte[] CleanInteriorVoid(byte[] src, int w, int h, Pt[] polyC) {
        byte[] dst = (byte[])src.Clone();
        // Identify bright/wire pixels strictly inside interior void (> 9.5px inside P_HOLE_C to protect Frame 3 inner bevel)
        bool[] outlier = new bool[w * h];
        for (int y = 320; y < 630; y++) {
            for (int x = 480; x < 720; x++) {
                double nx, ny;
                double d = SignedDist(x, y, polyC, out nx, out ny);
                if (d < 9.5) continue; // Keep Frame 3 inner lip edge untouched
                int idx = (y * w + x) * 4;
                byte b = src[idx], g = src[idx + 1], r = src[idx + 2];
                double lum = 0.299 * r + 0.587 * g + 0.114 * b;
                // Void mist is dark (#061410 .. #1b342b, lum <= ~52). Detect stars/dots/baked arc peaks
                if (lum > 56 || (b > r + 14 && lum > 44) || (g > 72)) {
                    for (int dy = -2; dy <= 2; dy++) {
                        for (int dx = -2; dx <= 2; dx++) {
                            int xx = x + dx, yy = y + dy;
                            if (xx >= 480 && xx < 720 && yy >= 320 && yy < 630) {
                                outlier[yy * w + xx] = true;
                            }
                        }
                    }
                }
            }
        }

        // Replace flagged pixels using wide Gaussian-weighted average of unflagged neighbor mist pixels
        for (int y = 320; y < 630; y++) {
            for (int x = 480; x < 720; x++) {
                if (!outlier[y * w + x]) continue;
                double nx, ny;
                double d = SignedDist(x, y, polyC, out nx, out ny);
                if (d < 9.5) continue;
                double sumR = 0, sumG = 0, sumB = 0, wSum = 0;
                for (int dy = -9; dy <= 9; dy += 2) {
                    for (int dx = -9; dx <= 9; dx += 2) {
                        int xx = x + dx, yy = y + dy;
                        if (xx < 480 || xx >= 720 || yy < 320 || yy >= 630) continue;
                        if (outlier[yy * w + xx]) continue;
                        double d2, ny2;
                        if (SignedDist(xx, yy, polyC, out d2, out ny2) < 8.0) continue;
                        double wt = Math.Exp(-(dx * dx + dy * dy) / 28.0);
                        int nIdx = (yy * w + xx) * 4;
                        sumB += src[nIdx] * wt;
                        sumG += src[nIdx + 1] * wt;
                        sumR += src[nIdx + 2] * wt;
                        wSum += wt;
                    }
                }
                if (wSum > 0.001) {
                    int idx = (y * w + x) * 4;
                    dst[idx] = ClampByte(sumB / wSum);
                    dst[idx + 1] = ClampByte(sumG / wSum);
                    dst[idx + 2] = ClampByte(sumR / wSum);
                }
            }
        }
        return dst;
    }

    public static void ProcessAll(string srcPath, string outDir) {
        Bitmap srcBmp = (Bitmap)Bitmap.FromFile(srcPath);
        int w = srcBmp.Width;
        int h = srcBmp.Height;
        byte[] src = ReadBGRA(srcBmp);
        srcBmp.Dispose();

        // Exact symmetry-calibrated contours matching diag_mask_fit.png
        Pt[] pOuter = BuildSymPoly(new double[] {
            599.5, 72,  311, 173,  302, 398,  333, 542,  496, 818,  599.5, 821
        });
        Pt[] pHoleA = BuildSymPoly(new double[] {
            599.5, 146,  374, 227,  371, 412,  408, 544,  454, 622,  599.5, 738
        });
        Pt[] pHoleB = BuildSymPoly(new double[] {
            599.5, 274,  454, 324,  454, 444,  486, 540,  520, 594,  599.5, 650
        });
        Pt[] pHoleC = BuildSymPoly(new double[] {
            599.5, 336,  506, 372,  506, 480,  534, 558,  599.5, 610
        });

        byte[] cleanVoidSrc = CleanInteriorVoid(src, w, h, pHoleC);

        int len = w * h * 4;
        byte[] layA = new byte[len];
        byte[] layB = new byte[len];
        byte[] layC = new byte[len];
        byte[] layDraw = new byte[len];
        byte[] layDclean = new byte[len];
        byte[] layH = new byte[len];

        byte[] maskCyan = new byte[len];
        byte[] maskEmerald = new byte[len];
        byte[] maskMetal = new byte[len];

        // Nearest-edge bleed sampling helper
        Func<byte[], int, int, Tuple<byte, byte, byte>> sampleSafe = (buf, sx, sy) => {
            int cx = Math.Max(0, Math.Min(w - 1, sx));
            int cy = Math.Max(0, Math.Min(h - 1, sy));
            int si = (cy * w + cx) * 4;
            return Tuple.Create(buf[si], buf[si + 1], buf[si + 2]);
        };

        for (int y = 0; y < h; y++) {
            for (int x = 0; x < w; x++) {
                int idx = (y * w + x) * 4;
                byte sb = src[idx], sg = src[idx + 1], sr = src[idx + 2];
                double nxO, nyO, nxA, nyA, nxB, nyB, nxC, nyC;

                double dOuter = SignedDist(x, y, pOuter, out nxO, out nyO);
                double dHoleA = SignedDist(x, y, pHoleA, out nxA, out nyA);
                double dHoleB = SignedDist(x, y, pHoleB, out nxB, out nyB);
                double dHoleC = SignedDist(x, y, pHoleC, out nxC, out nyC);

                // --- A: Outer Metallic Armour (inside pOuter with 2.2px halo; outside pHoleA with 1.5px AA) ---
                double aOuterEdge = SmoothStep(-2.2, 1.2, dOuter);
                double aHoleAEdge = 1.0 - SmoothStep(-1.5, 1.5, dHoleA);
                double alphaA = Math.Max(0.0, Math.Min(1.0, aOuterEdge * aHoleAEdge));
                layA[idx] = sb; layA[idx + 1] = sg; layA[idx + 2] = sr;
                layA[idx + 3] = ClampByte(alphaA * 255.0);

                // --- B: Primary Emerald Illuminated Frame (inside pHoleA + 28px bleed padding, outside pHoleB) ---
                double bleedB = 28.0;
                if (dHoleA > -bleedB && dHoleB < 2.0) {
                    double bHoleCut = 1.0 - SmoothStep(-1.5, 1.5, dHoleB);
                    double bOuterAlpha = SmoothStep(-bleedB, -bleedB + 4.0, dHoleA);
                    double alphaB = bHoleCut * bOuterAlpha;
                    if (dHoleA >= -1.5) {
                        layB[idx] = sb; layB[idx + 1] = sg; layB[idx + 2] = sr;
                    } else {
                        // Sample dark recessed channel 4px outside pHoleA so bright neon rim never smears during parallax
                        double dx = x - nxA, dy = y - nyA;
                        double dist = Math.Max(1.0, Math.Sqrt(dx * dx + dy * dy));
                        int sx = (int)Math.Round(nxA + (dx / dist) * 4.0);
                        int sy = (int)Math.Round(nyA + (dy / dist) * 4.0);
                        var c = sampleSafe(src, sx, sy);
                        double fall = Math.Max(0.18, 0.65 * (1.0 - (-dHoleA) / (bleedB * 1.15)));
                        layB[idx] = ClampByte(c.Item1 * fall);
                        layB[idx + 1] = ClampByte(c.Item2 * fall);
                        layB[idx + 2] = ClampByte(c.Item3 * fall);
                    }
                    layB[idx + 3] = ClampByte(alphaB * 255.0);
                }

                // --- C: Secondary Recessed Tunnel Frames (inside pHoleB + 32px bleed, outside pHoleC) ---
                double bleedC = 32.0;
                if (dHoleB > -bleedC && dHoleC < 2.0) {
                    double cHoleCut = 1.0 - SmoothStep(-1.5, 1.5, dHoleC);
                    double cOuterAlpha = SmoothStep(-bleedC, -bleedC + 4.0, dHoleB);
                    double alphaC = cHoleCut * cOuterAlpha;
                    if (dHoleB >= -1.5) {
                        layC[idx] = sb; layC[idx + 1] = sg; layC[idx + 2] = sr;
                    } else {
                        double dx = x - nxB, dy = y - nyB;
                        double dist = Math.Max(1.0, Math.Sqrt(dx * dx + dy * dy));
                        int sx = (int)Math.Round(nxB + (dx / dist) * 4.0);
                        int sy = (int)Math.Round(nyB + (dy / dist) * 4.0);
                        var c = sampleSafe(src, sx, sy);
                        double fall = Math.Max(0.16, 0.62 * (1.0 - (-dHoleB) / (bleedC * 1.15)));
                        layC[idx] = ClampByte(c.Item1 * fall);
                        layC[idx + 1] = ClampByte(c.Item2 * fall);
                        layC[idx + 2] = ClampByte(c.Item3 * fall);
                    }
                    layC[idx + 3] = ClampByte(alphaC * 255.0);
                }

                // --- D: Deep Interior Void (inside pHoleC + 42px atmospheric bleed under C) ---
                double bleedD = 42.0;
                if (dHoleC > -bleedD) {
                    double alphaD = SmoothStep(-bleedD, -bleedD + 5.0, dHoleC);
                    if (dHoleC >= -1.5) {
                        layDraw[idx] = sb; layDraw[idx + 1] = sg; layDraw[idx + 2] = sr;
                        layDclean[idx] = cleanVoidSrc[idx];
                        layDclean[idx + 1] = cleanVoidSrc[idx + 1];
                        layDclean[idx + 2] = cleanVoidSrc[idx + 2];
                    } else {
                        double dx = x - nxC, dy = y - nyC;
                        double dist = Math.Max(1.0, Math.Sqrt(dx * dx + dy * dy));
                        int sx = (int)Math.Round(nxC - (dx / dist) * 10.0);
                        int sy = (int)Math.Round(nyC - (dy / dist) * 10.0);
                        var cRaw = sampleSafe(src, sx, sy);
                        var cCln = sampleSafe(cleanVoidSrc, sx, sy);
                        double fall = Math.Max(0.35, 1.0 - (-dHoleC) / (bleedD * 1.35));
                        layDraw[idx] = ClampByte(cRaw.Item1 * fall);
                        layDraw[idx + 1] = ClampByte(cRaw.Item2 * fall);
                        layDraw[idx + 2] = ClampByte(cRaw.Item3 * fall);

                        layDclean[idx] = ClampByte(cCln.Item1 * fall);
                        layDclean[idx + 1] = ClampByte(cCln.Item2 * fall);
                        layDclean[idx + 2] = ClampByte(cCln.Item3 * fall);
                    }
                    layDraw[idx + 3] = ClampByte(alphaD * 255.0);
                    layDclean[idx + 3] = ClampByte(alphaD * 255.0);
                }

                // --- H: Ground Reflection, Smoke & Backdrop (outside pOuter + 14px inward tuck behind A) ---
                double hAlpha = 1.0 - SmoothStep(10.0, 16.0, dOuter);
                layH[idx] = sb; layH[idx + 1] = sg; layH[idx + 2] = sr;
                layH[idx + 3] = ClampByte(hAlpha * 255.0);

                // --- E: Cyan Perimeter Illumination & Floor Cyan Mask ---
                double cyanScore = 0.0;
                double blueExcess = sb - sr;
                double bgRatio = sb - sg * 0.72;
                if (sb > 85 && blueExcess > 28 && bgRatio > 0 && dHoleA < 10.0) {
                    cyanScore = Math.Min(1.0, (blueExcess - 28.0) / 95.0) * Math.Min(1.0, sb / 190.0);
                }
                byte cVal = ClampByte(cyanScore * 255.0);
                maskCyan[idx] = cVal; maskCyan[idx + 1] = ClampByte(cyanScore * 235.0); maskCyan[idx + 2] = ClampByte(cyanScore * 45.0); maskCyan[idx + 3] = 255;

                // --- F: Emerald Illumination Mask (portal glowing frames only, excludes outer armour specular) ---
                double emScore = 0.0;
                double greenExcess = sg - Math.Max((int)sr, (int)sb * 0.85);
                if (dHoleA > -14.0 && sg > 65 && greenExcess > 18) {
                    emScore = Math.Min(1.0, (greenExcess - 18.0) / 115.0) * Math.Min(1.0, sg / 185.0);
                }
                byte eVal = ClampByte(emScore * 255.0);
                maskEmerald[idx] = ClampByte(emScore * 150.0); maskEmerald[idx + 1] = eVal; maskEmerald[idx + 2] = 0; maskEmerald[idx + 3] = 255;

                // --- G: Metallic Specular Highlight Mask (satin-metal bevels inside Layer A) ---
                double lum = 0.299 * sr + 0.587 * sg + 0.114 * sb;
                int spread = Math.Max(sr, Math.Max(sg, sb)) - Math.Min(sr, Math.Min(sg, sb));
                double metalScore = 0.0;
                if (alphaA > 0.2 && lum > 78 && spread < 46) {
                    metalScore = SmoothStep(78.0, 168.0, lum) * (1.0 - SmoothStep(18.0, 46.0, spread)) * alphaA;
                }
                byte mVal = ClampByte(metalScore * 255.0);
                maskMetal[idx] = mVal; maskMetal[idx + 1] = mVal; maskMetal[idx + 2] = mVal; maskMetal[idx + 3] = 255;
            }
        }

        // Save all extracted RGBA layers and masks
        SavePng(layA, w, h, System.IO.Path.Combine(outDir, "A_outer_armour.png"));
        SavePng(layB, w, h, System.IO.Path.Combine(outDir, "B_primary_emerald_frame.png"));
        SavePng(layC, w, h, System.IO.Path.Combine(outDir, "C_recessed_tunnel_frames.png"));
        SavePng(layDraw, w, h, System.IO.Path.Combine(outDir, "D_interior_raw.png"));
        SavePng(layDclean, w, h, System.IO.Path.Combine(outDir, "D_interior_cleaned.png"));
        SavePng(maskCyan, w, h, System.IO.Path.Combine(outDir, "E_cyan_perimeter_mask.png"));
        SavePng(maskEmerald, w, h, System.IO.Path.Combine(outDir, "F_emerald_illumination_mask.png"));
        SavePng(maskMetal, w, h, System.IO.Path.Combine(outDir, "G_metallic_highlight_mask.png"));
        SavePng(layH, w, h, System.IO.Path.Combine(outDir, "H_ground_atmosphere.png"));

        // --- STATIC RECONSTRUCTION TEST ---
        byte[] reconRaw = CompositeLayers(w, h, new byte[][] { layDraw, layC, layB, layH, layA });
        byte[] reconClean = CompositeLayers(w, h, new byte[][] { layDclean, layC, layB, layH, layA });
        SavePng(reconRaw, w, h, System.IO.Path.Combine(outDir, "recon_composite_raw.png"));
        SavePng(reconClean, w, h, System.IO.Path.Combine(outDir, "recon_composite_cleaned.png"));

        // Quantitative diff check (Original vs Raw Recon & Cleaned Recon)
        double maeRaw = 0, maeClean = 0;
        int exactRaw = 0, within2Raw = 0, maxErrRaw = 0;
        byte[] diffRaw5x = new byte[len];
        byte[] diffClean5x = new byte[len];

        for (int i = 0; i < len; i += 4) {
            int db = Math.Abs(src[i] - reconRaw[i]);
            int dg = Math.Abs(src[i + 1] - reconRaw[i + 1]);
            int dr = Math.Abs(src[i + 2] - reconRaw[i + 2]);
            double avg = (db + dg + dr) / 3.0;
            maeRaw += avg;
            int mx = Math.Max(db, Math.Max(dg, dr));
            if (mx > maxErrRaw) maxErrRaw = mx;
            if (mx == 0) exactRaw++;
            if (mx <= 2) within2Raw++;

            diffRaw5x[i] = ClampByte(db * 5.0);
            diffRaw5x[i + 1] = ClampByte(dg * 5.0);
            diffRaw5x[i + 2] = ClampByte(dr * 5.0);
            diffRaw5x[i + 3] = 255;

            int cdb = Math.Abs(src[i] - reconClean[i]);
            int cdg = Math.Abs(src[i + 1] - reconClean[i + 1]);
            int cdr = Math.Abs(src[i + 2] - reconClean[i + 2]);
            maeClean += (cdb + cdg + cdr) / 3.0;

            diffClean5x[i] = ClampByte(cdb * 5.0);
            diffClean5x[i + 1] = ClampByte(cdg * 5.0);
            diffClean5x[i + 2] = ClampByte(cdr * 5.0);
            diffClean5x[i + 3] = 255;
        }
        int pxCount = w * h;
        Console.WriteLine("METRICS_RAW: MAE=" + (maeRaw / pxCount).ToString("F4") +
            " MaxErr=" + maxErrRaw +
            " ExactPct=" + (100.0 * exactRaw / pxCount).ToString("F2") + "%" +
            " Within2RGBPct=" + (100.0 * within2Raw / pxCount).ToString("F2") + "%");
        Console.WriteLine("METRICS_CLEANED: MAE=" + (maeClean / pxCount).ToString("F4"));

        // --- DIAGNOSTIC COMPOSITES ---
        // 1. Side-by-side Original | Raw Recon | Cleaned Recon
        BuildSideBySide(src, reconRaw, reconClean, w, h, System.IO.Path.Combine(outDir, "cmp_original_vs_reconstructed.png"));
        // 2. 5x Diff Side-by-Side (Raw Diff 5x | Cleaned Diff 5x)
        BuildDiffSideBySide(diffRaw5x, diffClean5x, w, h, System.IO.Path.Combine(outDir, "cmp_difference_5x.png"));
        // 3. Max Parallax Bleed Stress Test (restrained real-world max camera shift: D=+12px, C=+8px, B=+4px)
        byte[] stressShifted = CompositeWithOffsets(w, h,
            new byte[][] { layDclean, layC, layB, layH, layA },
            new int[] { 12, 8, 4, 0, 0 },
            new int[] { 5, 3, 1, 0, 0 });
        SavePng(stressShifted, w, h, System.IO.Path.Combine(outDir, "diag_parallax_stress.png"));
        // 4. Contact Sheet over contrasting dark checkerboard & slate backgrounds
        BuildContactSheet(outDir, w, h);
    }

    private static byte[] CompositeLayers(int w, int h, byte[][] layers) {
        return CompositeWithOffsets(w, h, layers, new int[layers.Length], new int[layers.Length]);
    }

    private static byte[] CompositeWithOffsets(int w, int h, byte[][] layers, int[] ox, int[] oy) {
        byte[] outBuf = new byte[w * h * 4];
        for (int i = 0; i < outBuf.Length; i += 4) outBuf[i + 3] = 255;

        for (int l = 0; l < layers.Length; l++) {
            byte[] lay = layers[l];
            int dx = ox[l], dy = oy[l];
            for (int y = 0; y < h; y++) {
                int sy = y - dy;
                if (sy < 0 || sy >= h) continue;
                for (int x = 0; x < w; x++) {
                    int sx = x - dx;
                    if (sx < 0 || sx >= w) continue;
                    int sIdx = (sy * w + sx) * 4;
                    double a = lay[sIdx + 3] / 255.0;
                    if (a <= 0.0) continue;
                    int dIdx = (y * w + x) * 4;
                    double inv = 1.0 - a;
                    outBuf[dIdx] = ClampByte(lay[sIdx] * a + outBuf[dIdx] * inv);
                    outBuf[dIdx + 1] = ClampByte(lay[sIdx + 1] * a + outBuf[dIdx + 1] * inv);
                    outBuf[dIdx + 2] = ClampByte(lay[sIdx + 2] * a + outBuf[dIdx + 2] * inv);
                }
            }
        }
        return outBuf;
    }

    private static void SavePng(byte[] buf, int w, int h, string path) {
        using (Bitmap b = FromBGRA(buf, w, h)) {
            b.Save(path, ImageFormat.Png);
        }
    }

    private static void BuildSideBySide(byte[] orig, byte[] raw, byte[] clean, int w, int h, string path) {
        int tw = 480, th = (int)Math.Round(480.0 * h / w);
        Bitmap sheet = new Bitmap(tw * 3 + 24, th + 36, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(sheet))
        using (Bitmap b1 = FromBGRA(orig, w, h))
        using (Bitmap b2 = FromBGRA(raw, w, h))
        using (Bitmap b3 = FromBGRA(clean, w, h))
        using (Font f = new Font("Consolas", 11, FontStyle.Bold))
        using (Brush br = new SolidBrush(Color.FromArgb(240, 240, 245))) {
            g.Clear(Color.FromArgb(12, 18, 16));
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.DrawImage(b1, 0, 28, tw, th);
            g.DrawImage(b2, tw + 12, 28, tw, th);
            g.DrawImage(b3, (tw + 12) * 2, 28, tw, th);
            g.DrawString("1. ORIGINAL (gateway_collective.jpg)", f, br, 8, 6);
            g.DrawString("2. RECONSTRUCTED RAW COMPOSITE", f, br, tw + 20, 6);
            g.DrawString("3. RECONSTRUCTED CLEAN-VOID COMPOSITE", f, br, (tw + 12) * 2 + 8, 6);
        }
        sheet.Save(path, ImageFormat.Png);
        sheet.Dispose();
    }

    private static void BuildDiffSideBySide(byte[] d1, byte[] d2, int w, int h, string path) {
        int tw = 560, th = (int)Math.Round(560.0 * h / w);
        Bitmap sheet = new Bitmap(tw * 2 + 16, th + 36, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(sheet))
        using (Bitmap b1 = FromBGRA(d1, w, h))
        using (Bitmap b2 = FromBGRA(d2, w, h))
        using (Font f = new Font("Consolas", 11, FontStyle.Bold))
        using (Brush br = new SolidBrush(Color.FromArgb(240, 240, 245))) {
            g.Clear(Color.FromArgb(12, 18, 16));
            g.DrawImage(b1, 0, 28, tw, th);
            g.DrawImage(b2, tw + 16, 28, tw, th);
            g.DrawString("DIFF 5x: ORIGINAL vs RAW RECONSTRUCTION", f, br, 8, 6);
            g.DrawString("DIFF 5x: ORIGINAL vs CLEAN-VOID (wire/stars removed)", f, br, tw + 24, 6);
        }
        sheet.Save(path, ImageFormat.Png);
        sheet.Dispose();
    }

    private static void BuildContactSheet(string outDir, int w, int h) {
        string[] files = new string[] {
            "A_outer_armour.png",
            "B_primary_emerald_frame.png",
            "C_recessed_tunnel_frames.png",
            "D_interior_cleaned.png",
            "H_ground_atmosphere.png",
            "E_cyan_perimeter_mask.png",
            "F_emerald_illumination_mask.png",
            "G_metallic_highlight_mask.png"
        };
        string[] labels = new string[] {
            "A // OUTER METALLIC ARMOUR (alpha interior)",
            "B // PRIMARY EMERALD FRAME (+bleed)",
            "C // RECESSED TUNNEL FRAMES (+bleed)",
            "D // INTERIOR VOID CLEANED (+bleed)",
            "H // GROUND REFLECTION & ATMOSPHERE",
            "E // CYAN PERIMETER MASK",
            "F // EMERALD ILLUMINATION MASK",
            "G // METALLIC SPECULAR MASK"
        };
        int cw = 360, ch = (int)Math.Round(360.0 * h / w);
        int cols = 4, rows = 2, pad = 14, capH = 24;
        Bitmap sheet = new Bitmap(cols * cw + (cols + 1) * pad, rows * (ch + capH) + (rows + 1) * pad, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(sheet))
        using (Font f = new Font("Consolas", 10, FontStyle.Bold))
        using (Brush br = new SolidBrush(Color.FromArgb(230, 244, 240)))
        using (Brush cLight = new SolidBrush(Color.FromArgb(44, 54, 50)))
        using (Brush cDark = new SolidBrush(Color.FromArgb(26, 34, 31))) {
            g.Clear(Color.FromArgb(8, 12, 11));
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            for (int idx = 0; idx < files.Length; idx++) {
                int col = idx % cols, row = idx / cols;
                int rx = pad + col * (cw + pad);
                int ry = pad + row * (ch + capH + pad);
                g.DrawString(labels[idx], f, br, rx, ry);
                int iy = ry + capH;
                // Contrasting checkerboard behind alpha layers (first 5), dark behind masks
                if (idx < 5) {
                    int sq = 12;
                    for (int cy = 0; cy < ch; cy += sq) {
                        for (int cx = 0; cx < cw; cx += sq) {
                            Brush cb = ((cx / sq + cy / sq) % 2 == 0) ? cDark : cLight;
                            g.FillRectangle(cb, rx + cx, iy + cy, Math.Min(sq, cw - cx), Math.Min(sq, ch - cy));
                        }
                    }
                } else {
                    g.FillRectangle(Brushes.Black, rx, iy, cw, ch);
                }
                string p = System.IO.Path.Combine(outDir, files[idx]);
                using (Bitmap layerBmp = (Bitmap)Bitmap.FromFile(p)) {
                    g.DrawImage(layerBmp, rx, iy, cw, ch);
                }
            }
        }
        sheet.Save(System.IO.Path.Combine(outDir, "contact_sheet_layers.png"), ImageFormat.Png);
        sheet.Dispose();
    }
}
'@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing
$srcPath = (Resolve-Path 'public/assets/gateway_collective.jpg').Path
$outDir = (Resolve-Path 'assets-src/gateway/output').Path
[GatewayExtractor]::ProcessAll($srcPath, $outDir)
Write-Output ("Extracted all assets & diagnostics to " + $outDir)
