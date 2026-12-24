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

public static class TrophyExtractorC {
    public struct Pt {
        public double X;
        public double Y;
        public Pt(double x, double y) { X = x; Y = y; }
    }

    public struct RibbonSample {
        public double X;
        public double Y;
        public double HW;
        public double S; // [0, 1) normalized loop parameter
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

    private static RibbonSample[] BuildClosedSpline(double[][] knots, int subSteps) {
        int n = knots.Length;
        RibbonSample[] outSamples = new RibbonSample[n * subSteps];
        int total = outSamples.Length;
        int idx = 0;
        for (int i = 0; i < n; i++) {
            double[] p0 = knots[(i - 1 + n) % n];
            double[] p1 = knots[i];
            double[] p2 = knots[(i + 1) % n];
            double[] p3 = knots[(i + 2) % n];
            for (int s = 0; s < subSteps; s++) {
                double t = (double)s / subSteps;
                double t2 = t * t, t3 = t2 * t;
                double x = 0.5 * ((2.0 * p1[0]) + (-p0[0] + p2[0]) * t + (2.0 * p0[0] - 5.0 * p1[0] + 4.0 * p2[0] - p3[0]) * t2 + (-p0[0] + 3.0 * p1[0] - 3.0 * p2[0] + p3[0]) * t3);
                double y = 0.5 * ((2.0 * p1[1]) + (-p0[1] + p2[1]) * t + (2.0 * p0[1] - 5.0 * p1[1] + 4.0 * p2[1] - p3[1]) * t2 + (-p0[1] + 3.0 * p1[1] - 3.0 * p2[1] + p3[1]) * t3);
                double hw = 0.5 * ((2.0 * p1[2]) + (-p0[2] + p2[2]) * t + (2.0 * p0[2] - 5.0 * p1[2] + 4.0 * p2[2] - p3[2]) * t2 + (-p0[2] + 3.0 * p1[2] - 3.0 * p2[2] + p3[2]) * t3);
                outSamples[idx] = new RibbonSample { X = x, Y = y, HW = hw, S = (double)idx / total };
                idx++;
            }
        }
        return outSamples;
    }

    private static void QuerySpline(double px, double py, RibbonSample[] samples, out double minDist, out double hwAtClosest, out double sAtClosest) {
        int m = samples.Length;
        double bestDSq = double.MaxValue;
        double bestHw = 5.0;
        double bestS = 0.0;
        // Coarse stride scan (stride 8 -> 60 pts), then local +/- 10 fine segment scan for speed & exactness
        int bestIdx = 0;
        for (int i = 0; i < m; i += 8) {
            double dx = px - samples[i].X;
            double dy = py - samples[i].Y;
            double dSq = dx * dx + dy * dy;
            if (dSq < bestDSq) { bestDSq = dSq; bestIdx = i; }
        }
        bestDSq = double.MaxValue;
        for (int offset = -10; offset <= 10; offset++) {
            int i0 = (bestIdx + offset + m) % m;
            int i1 = (i0 + 1) % m;
            double ax = samples[i0].X, ay = samples[i0].Y;
            double vx = samples[i1].X - ax, vy = samples[i1].Y - ay;
            double c2 = vx * vx + vy * vy;
            double t = c2 > 1e-9 ? Math.Max(0.0, Math.Min(1.0, ((px - ax) * vx + (py - ay) * vy) / c2)) : 0.0;
            double qx = ax + t * vx, qy = ay + t * vy;
            double dSq = (px - qx) * (px - qx) + (py - qy) * (py - qy);
            if (dSq < bestDSq) {
                bestDSq = dSq;
                bestHw = samples[i0].HW + (samples[i1].HW - samples[i0].HW) * t;
                bestS = samples[i0].S;
            }
        }
        minDist = Math.Sqrt(bestDSq);
        hwAtClosest = bestHw;
        sAtClosest = bestS;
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
            new Pt(626, 260), new Pt(629, 440), new Pt(644, 680), new Pt(660, 718),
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
        Pt[] rightSilverBladePoly = new Pt[] {
            new Pt(510, 268), new Pt(624, 180), new Pt(624, 480),
            new Pt(540, 560), new Pt(502, 470), new Pt(502, 280)
        };
        Pt[] leftWingPoly = new Pt[] {
            new Pt(395, 152), new Pt(485, 250), new Pt(476, 620),
            new Pt(355, 716), new Pt(386, 290)
        };

        // Reference-verified closed Catmull-Rom spline knots: (x, y, halfWidthPx)
        double[][] knotsA = new double[][] {
            new double[] {374, 391, 4.4}, new double[] {318, 381, 4.5}, new double[] {258, 378, 4.6},
            new double[] {212, 390, 4.7}, new double[] {196, 417, 4.7}, new double[] {216, 459, 5.2},
            new double[] {260, 502, 5.8}, new double[] {316, 542, 6.2}, new double[] {376, 581, 6.6},
            new double[] {456, 624, 7.0}, new double[] {536, 650, 7.0}, new double[] {622, 667, 6.6},
            new double[] {706, 675, 6.0}, new double[] {777, 668, 5.8}, new double[] {810, 632, 4.8},
            new double[] {792, 588, 4.4}, new double[] {746, 546, 4.2}, new double[] {676, 501, 4.0},
            new double[] {626, 468, 4.0}, new double[] {510, 415, 4.0}
        };
        double[][] knotsB = new double[][] {
            new double[] {368, 476, 4.3}, new double[] {309, 524, 4.6}, new double[] {257, 577, 4.8},
            new double[] {218, 631, 5.0}, new double[] {211, 668, 5.0}, new double[] {246, 685, 5.3},
            new double[] {304, 676, 5.8}, new double[] {362, 651, 6.4}, new double[] {442, 613, 6.8},
            new double[] {520, 569, 7.0}, new double[] {610, 515, 6.8}, new double[] {706, 456, 6.8},
            new double[] {783, 393, 6.5}, new double[] {823, 338, 5.8}, new double[] {832, 297, 4.6},
            new double[] {804, 280, 4.0}, new double[] {758, 281, 3.8}, new double[] {700, 298, 3.8},
            new double[] {638, 325, 3.8}, new double[] {510, 390, 4.0}
        };

        RibbonSample[] splineA = BuildClosedSpline(knotsA, 24);
        RibbonSample[] splineB = BuildClosedSpline(knotsB, 24);

        int len = w * h * 4;
        byte[] sculpture = new byte[len];
        byte[] maskZone = new byte[len];   // R=Pedestal, G=EmeraldSeams, B=Crown+Cyan
        byte[] maskOrbs = new byte[len];   // R=OrbA, G=OrbB, B=BevelEdges
        byte[] maskNormal = new byte[len]; // R=FacetNormalX, G=FacetNormalY, B=SilverStrength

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

                // Query exact variable-width spline coverage inside orbital bounding box
                double covA = 0.0, covB = 0.0;
                double distA = 999.0, hwA = 5.0, sA = 0.0;
                double distB = 999.0, hwB = 5.0, sB = 0.0;
                if (x >= 175 && x <= 860 && y >= 260 && y <= 710) {
                    QuerySpline(x, y, splineA, out distA, out hwA, out sA);
                    if (distA < hwA + 2.0) {
                        covA = 1.0 - SmoothStep(hwA - 1.15, hwA + 0.40, distA);
                    }
                    QuerySpline(x, y, splineB, out distB, out hwB, out sB);
                    if (distB < hwB + 2.0) {
                        covB = 1.0 - SmoothStep(hwB - 1.15, hwB + 0.40, distB);
                    }
                }

                // Occlusion guard: ribbons behind monolith above y<=485, in front below y>485
                double frontMonolithFactor = SmoothStep(482.0, 488.0, (double)y);
                double monolithOcc = SmoothStep(-1.0, 1.0, dMonolith); // 1 inside monolith, 0 outside
                double visiblePastMonolith = 1.0 - monolithOcc * (1.0 - frontMonolithFactor);
                // Exception: where Band A exits/enters at bottom chest vs back edge around y=468..485 outside monolith dMonolith<=0 -> visiblePastMonolith=1

                double visA = covA * visiblePastMonolith;
                double visB = covB * visiblePastMonolith;

                // Resolve ribbon-over-ribbon priority cleanly at intersections:
                // Left/Center intersection (x < 560): Band A sits over Band B; Right intersection (x >= 560): Band B over Band A
                double rawA = visA, rawB = visB;
                if (visA > 0.02 && visB > 0.02) {
                    if (x < 560) {
                        rawB = visB * (1.0 - visA);
                    } else {
                        rawA = visA * (1.0 - visB);
                    }
                }

                // Sharp gradient magnitude across sculpture bevels
                int xPrev = Math.Max(0, x - 2), xNext = Math.Min(w - 1, x + 2);
                int yPrev = Math.Max(0, y - 2), yNext = Math.Min(h - 1, y + 2);
                int iL = (y * w + xPrev) * 4, iR = (y * w + xNext) * 4;
                int iU = (yPrev * w + x) * 4, iD = (yNext * w + x) * 4;
                double lumL = 0.299 * src[iL + 2] + 0.587 * src[iL + 1] + 0.114 * src[iL];
                double lumR = 0.299 * src[iR + 2] + 0.587 * src[iR + 1] + 0.114 * src[iR];
                double lumU = 0.299 * src[iU + 2] + 0.587 * src[iU + 1] + 0.114 * src[iU];
                double lumD = 0.299 * src[iD + 2] + 0.587 * src[iD + 1] + 0.114 * src[iD];
                double edgeGrad = Math.Sqrt((lumR - lumL) * (lumR - lumL) + (lumD - lumU) * (lumD - lumU));

                // --- 1. Artifact-Free Foreground Sculpture RGBA with Permanent Dark-Metal Ribbons ---
                double solidAlpha = SmoothStep(-1.3, 1.3, dSolid);
                double ribbonCov = Math.Max(visA, visB);
                double finalAlpha = Math.Max(solidAlpha, ribbonCov);

                if (finalAlpha > 0.004) {
                    if (solidAlpha >= ribbonCov || solidAlpha > 0.65) {
                        sculpture[idx] = b;
                        sculpture[idx + 1] = g;
                        sculpture[idx + 2] = r;
                    } else {
                        // Outside monolith: combine crisp artwork metallic pixels with sculpted dark-titanium baseline
                        // where background black previously crushed the shadowed side of the metallic curve.
                        double activeDist = (visA >= visB) ? distA : distB;
                        double activeHw = (visA >= visB) ? hwA : hwB;
                        double radialRatio = Math.Min(1.0, activeDist / Math.Max(1.0, activeHw));
                        double edgeBevelTone = 22.0 + 24.0 * Math.Pow(radialRatio, 1.6); // 22 center gunmetal -> 46 brushed rim
                        double srcWeight = SmoothStep(10.0, 32.0, lum);

                        // Subtle directional studio shading around back-side arcs so rebuilt dark metal has real depth
                        double darkR = edgeBevelTone * 0.92;
                        double darkG = edgeBevelTone * 1.00;
                        double darkB = edgeBevelTone * 1.04;

                        sculpture[idx] = ClampByte(darkB * (1.0 - srcWeight) + b * srcWeight);
                        sculpture[idx + 1] = ClampByte(darkG * (1.0 - srcWeight) + g * srcWeight);
                        sculpture[idx + 2] = ClampByte(darkR * (1.0 - srcWeight) + r * srcWeight);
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

                // --- 3. Continuous Spline Orbital & Bevel Edge Masks (R=OrbA, G=OrbB, B=SharpBevelCatch) ---
                double mOrbA = rawA * (1.0 - mEmerald * 0.20);
                double mOrbB = rawB * (1.0 - mEmerald * 0.20);

                // Sharp bevel catch along BOTH monolith ridges AND outer metallic rim edges of the curved ribbons!
                double sculptBevel = (dSolid > 0 && edgeGrad > 18 && mEmerald < 0.25)
                    ? SmoothStep(18.0, 68.0, edgeGrad)
                    : 0.0;
                double rimA = visA * SmoothStep(0.55, 0.88, Math.Min(1.0, distA / Math.Max(1.0, hwA)));
                double rimB = visB * SmoothStep(0.55, 0.88, Math.Min(1.0, distB / Math.Max(1.0, hwB)));
                double mBevel = Math.Max(sculptBevel, Math.Max(rimA, rimB) * 0.82);

                maskOrbs[idx] = ClampByte(mBevel * 255.0); // B: monolith chamfers + continuous orbital rim bevels
                maskOrbs[idx + 1] = ClampByte(mOrbB * 255.0); // G: Continuous Band B strictly
                maskOrbs[idx + 2] = ClampByte(mOrbA * 255.0); // R: Continuous Band A strictly
                maskOrbs[idx + 3] = 255;

                // --- 4. Facet-Orientation & Brushed Specular Map (R=NormalX, G=NormalY, B=SilverStrength) ---
                double fnX = 0.0, fnY = 0.2;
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

                double neutral = 1.0 - SmoothStep(16.0, 54.0, (double)spread);
                double mSilver = (dSolid > 0 && lum > 68 && mEmerald < 0.25)
                    ? SmoothStep(68.0, 155.0, lum) * neutral * (1.0 - mEmerald)
                    : 0.0;

                maskNormal[idx] = ClampByte(mSilver * 255.0);
                maskNormal[idx + 1] = ClampByte((fnY * 0.5 + 0.5) * 255.0);
                maskNormal[idx + 2] = ClampByte((fnX * 0.5 + 0.5) * 255.0);
                maskNormal[idx + 3] = 255;
            }
        }

        string pSculpC = Path.Combine(outDir, "trophy_sculpture_c.png");
        SavePng(sculpture, w, h, pSculpC);
        SavePng(maskZone, w, h, Path.Combine(outDir, "trophy_masks_zone_c.png"));
        SavePng(maskOrbs, w, h, Path.Combine(outDir, "trophy_masks_orbs_c.png"));
        SavePng(maskNormal, w, h, Path.Combine(outDir, "trophy_masks_normals_c.png"));

        BuildArtifactAuditSheet(sculpture, w, h, Path.Combine(outDir, "diag_artifact_audit_c.png"));
        BuildBeforeAfterSheet(Path.Combine(outDir, "trophy_sculpture_b.png"), pSculpC, Path.Combine(outDir, "diag_extraction_b_vs_c.png"));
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

    private static void BuildArtifactAuditSheet(byte[] sculp, int w, int h, string outPath) {
        int tw = 420, th = 420, pad = 14, capH = 26;
        Bitmap sheet = new Bitmap(tw * 2 + pad * 3, (th + capH) * 2 + pad * 3, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(sheet))
        using (Bitmap bSculp = MakeBmp(sculp, w, h))
        using (Font f = new Font("Consolas", 10, FontStyle.Bold))
        using (Brush txt = new SolidBrush(Color.FromArgb(240, 230, 240, 235))) {
            g.Clear(Color.FromArgb(255, 10, 14, 12));
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;

            Rectangle[] rects = new Rectangle[] {
                new Rectangle(pad, pad + capH, tw, th),
                new Rectangle(pad * 2 + tw, pad + capH, tw, th),
                new Rectangle(pad, pad * 2 + capH * 2 + th, tw, th),
                new Rectangle(pad * 2 + tw, pad * 2 + capH * 2 + th, tw, th),
            };
            string[] labels = new string[] {
                "1. D4.1C ON PURE BLACK (#000000)",
                "2. D4.1C ON HERO (#081C14)",
                "3. D4.1C ON CONTRASTING GRAY (#525A56)",
                "4. D4.1C ON CHECKERBOARD",
            };

            for (int i = 0; i < 4; i++) {
                Rectangle r = rects[i];
                g.DrawString(labels[i], f, txt, r.X, r.Y - 20);
                if (i == 0) g.FillRectangle(Brushes.Black, r);
                else if (i == 1) {
                    using (LinearGradientBrush hb = new LinearGradientBrush(r, Color.FromArgb(255, 5, 8, 7), Color.FromArgb(255, 8, 28, 20), 45f))
                        g.FillRectangle(hb, r);
                } else if (i == 2) {
                    using (SolidBrush gb = new SolidBrush(Color.FromArgb(255, 82, 90, 86)))
                        g.FillRectangle(gb, r);
                } else {
                    int cs = 14;
                    using (SolidBrush c1 = new SolidBrush(Color.FromArgb(255, 36, 42, 40)))
                    using (SolidBrush c2 = new SolidBrush(Color.FromArgb(255, 58, 66, 62))) {
                        for (int cy = 0; cy < th; cy += cs)
                            for (int cx = 0; cx < tw; cx += cs)
                                g.FillRectangle((((cx / cs) + (cy / cs)) % 2 == 0) ? c1 : c2, r.X + cx, r.Y + cy, Math.Min(cs, tw - cx), Math.Min(cs, th - cy));
                    }
                }
                g.DrawImage(bSculp, r);
            }
        }
        sheet.Save(outPath, ImageFormat.Png);
        sheet.Dispose();
    }

    private static void BuildBeforeAfterSheet(string pathB, string pathC, string outPath) {
        int tw = 440, th = 440, pad = 16, capH = 26;
        Bitmap sheet = new Bitmap(tw * 2 + pad * 3, th + capH + pad * 2, PixelFormat.Format32bppArgb);
        using (Graphics g = Graphics.FromImage(sheet))
        using (Bitmap bOld = (Bitmap)Bitmap.FromFile(pathB))
        using (Bitmap bNew = (Bitmap)Bitmap.FromFile(pathC))
        using (Font f = new Font("Consolas", 10, FontStyle.Bold))
        using (Brush txt = new SolidBrush(Color.FromArgb(245, 220, 240, 232)))
        using (SolidBrush grayBg = new SolidBrush(Color.FromArgb(255, 76, 84, 80))) {
            g.Clear(Color.FromArgb(255, 8, 12, 10));
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;

            Rectangle r1 = new Rectangle(pad, pad + capH, tw, th);
            Rectangle r2 = new Rectangle(pad * 2 + tw, pad + capH, tw, th);
            g.DrawString("BEFORE: D4.1B EXTRACTION (CONTRAST GRAY)", f, txt, r1.X, r1.Y - 20);
            g.DrawString("AFTER: D4.1C CONTINUOUS SPLINE EXTRACTION", f, txt, r2.X, r2.Y - 20);
            g.FillRectangle(grayBg, r1);
            g.FillRectangle(grayBg, r2);
            g.DrawImage(bOld, r1);
            g.DrawImage(bNew, r2);
        }
        sheet.Save(outPath, ImageFormat.Png);
        sheet.Dispose();
    }
}
'@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$src = Join-Path $root "public\assets\trophy_legacy.jpg"
$out = Join-Path $PSScriptRoot "output"
New-Item -ItemType Directory -Force -Path $out | Out-Null
[TrophyExtractorC]::ProcessAll($src, $out)
Get-ChildItem $out -Filter "*_c*.png" | Select-Object Name, @{Name='KB';Expression={[math]::Round($_.Length / 1KB, 1)}}
