using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;

internal sealed class SpaceRows : Panel
{
    private readonly GrowingSpaceStyle style;
    private readonly Image scene;
    private readonly int pitch, rowHeight, artworkHeight;
    private readonly bool wood;

    internal SpaceRows(string resource, GrowingSpaceStyle style, int pitch, int rowHeight, int artworkHeight, string label,
                       bool wood = false)
    {
        this.style = style;
        this.pitch = pitch;
        this.rowHeight = rowHeight;
        this.artworkHeight = artworkHeight;
        this.wood = wood;
        scene = GrowingSpaceStyle.LoadArt(resource + "Rows");
        Bounds = GrowingSpaceStyle.ContentBounds;
        Anchor = GrowingSpaceStyle.ContentAnchor;
        BackColor = style.Canvas;
        AutoScroll = true;
        DoubleBuffered = true;
        AccessibleName = label;
    }

    protected override void OnPaintBackground(PaintEventArgs e)
    {
        base.OnPaintBackground(e);
        if (Controls.Count == 0 || ClientSize.Width < 2) return;
        float scale = e.Graphics.DpiX / 96f;
        int scroll = AutoScrollPosition.Y;
        int first = Math.Max(0, (int)((e.ClipRectangle.Top - scroll) / (pitch * scale)));
        int height = AutoScrollMinSize.Height;
        int width = ClientSize.Width;
        var g = e.Graphics;
        var previous = g.Save();
        g.SmoothingMode = SmoothingMode.AntiAlias;
        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
        using (var surface = new SolidBrush(style.Surface))
        using (var line = new Pen(style.Edge, scale))
        {
            for (int row = first; ; row++)
            {
                int top = (int)(row * pitch * scale);
                if (top >= height || top + scroll >= e.ClipRectangle.Bottom) break;
                var bounds = new RectangleF(.5f, top + scroll + .5f, width - 1, (int)(rowHeight * scale) - 1);
                using (var outline = GrowingSpaceStyle.Rounded(bounds, 9 * scale))
                {
                    var clip = g.Save();
                    g.SetClip(outline, CombineMode.Intersect);
                    g.FillRectangle(surface, bounds);
                    GrowingSpaceStyle.DrawCover(g, scene, new RectangleF(bounds.Left, bounds.Top, bounds.Width, artworkHeight * scale));
                    if (wood)
                    {
                        using (var timber = new SolidBrush(Color.FromArgb(92, 58, 35)))
                        {
                            g.FillRectangle(timber, bounds.Left, bounds.Top, 5 * scale, artworkHeight * scale);
                            g.FillRectangle(timber, bounds.Right - 5 * scale, bounds.Top, 5 * scale, artworkHeight * scale);
                        }
                    }
                    g.Restore(clip);
                    g.DrawPath(line, outline);
                }
            }
        }
        g.Restore(previous);
    }

    protected override void OnScroll(ScrollEventArgs e)
    {
        base.OnScroll(e);
        Invalidate(true);
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing) scene.Dispose();
        base.Dispose(disposing);
    }
}

internal class SpacePlot : Panel
{
    internal readonly Color CaptionColor;

    internal SpacePlot(GrowingSpaceStyle style)
    {
        CaptionColor = style.Surface;
        BackColor = Color.Transparent;
        DoubleBuffered = true;
    }
}
