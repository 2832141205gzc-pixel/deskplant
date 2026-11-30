using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;

internal static class ExpansionUi
{
    internal static void Heading(Control parent, string title, string subtitle, Font titleFont, Font body, GrowingSpaceStyle theme)
    {
        GardenWindow.AddLabel(parent, new Rectangle(20, 13, 415, 44), title, titleFont, theme.Ink);
        GardenWindow.AddLabel(parent, new Rectangle(21, 57, 520, 24), subtitle, body, theme.Muted);
    }

    internal static void SetBalance(Label label, long coins)
    {
        label.Text = "金币  " + coins.ToString("N0");
    }

    internal static RectangleF Fit(RectangleF viewport, float width, float height)
    {
        float scale = Math.Min(viewport.Width / width, viewport.Height / height);
        var w = width * scale;
        var h = height * scale;
        return new RectangleF(viewport.X + (viewport.Width - w) / 2, viewport.Y + (viewport.Height - h) / 2, w, h);
    }
}

internal class ExpansionPanel : Panel
{
    private readonly Color canvas;
    internal Color BorderInk;

    internal ExpansionPanel(GrowingSpaceStyle theme)
    {
        canvas = theme.Canvas;
        BackColor = theme.Surface;
        BorderInk = theme.Edge;
        DoubleBuffered = true;
    }

    protected override void OnPaintBackground(PaintEventArgs e)
    {
        e.Graphics.Clear(canvas);
        if (Width < 2 || Height < 2) return;
        e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
        var bounds = new RectangleF(.5f, .5f, Width - 1, Height - 1);
        using (var outline = GrowingSpaceStyle.Rounded(bounds, 9 * e.Graphics.DpiX / 96f))
        using (var fill = new SolidBrush(BackColor))
        using (var border = new Pen(BorderInk))
        {
            e.Graphics.FillPath(fill, outline);
            e.Graphics.DrawPath(border, outline);
        }
    }
}
