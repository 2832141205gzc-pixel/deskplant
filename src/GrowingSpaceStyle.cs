using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;

internal sealed class GrowingSpaceStyle
{
    internal static readonly Color Navigation = Color.FromArgb(31, 53, 43);
    internal static readonly Color NavigationInk = Color.FromArgb(233, 240, 224);
    internal static readonly Color NavigationSelection = Color.FromArgb(215, 229, 197);

    internal static readonly GrowingSpaceStyle Garden = new GrowingSpaceStyle(0xF3F4EB, 0xFFFDF7, 0xD6DECE, 0x213F33, 0x53675A, 0x356649);
    internal static readonly GrowingSpaceStyle Orchard = new GrowingSpaceStyle(0xF8F4E9, 0xFFFCF4, 0xE5DCC7, 0x45462C, 0x6B634E, 0x81541F);
    internal static readonly GrowingSpaceStyle Warehouse = new GrowingSpaceStyle(0xF6F2EA, 0xFFFCF5, 0xE2D7C5, 0x4D382A, 0x70604F, 0x82573A);

    internal static readonly Rectangle ContentBounds = new Rectangle(20, 216, 726, 377);
    internal const AnchorStyles ContentAnchor = AnchorStyles.Top | AnchorStyles.Bottom | AnchorStyles.Left | AnchorStyles.Right;

    internal readonly Color Canvas, Surface, Edge, Ink, Muted, Action;

    private GrowingSpaceStyle(int canvas, int surface, int edge, int ink, int muted, int action)
    {
        Canvas = ColorOf(canvas);
        Surface = ColorOf(surface);
        Edge = ColorOf(edge);
        Ink = ColorOf(ink);
        Muted = ColorOf(muted);
        Action = ColorOf(action);
    }

    private static Color ColorOf(int rgb) { return Color.FromArgb(unchecked((int)0xFF000000) | rgb); }

    internal static Image LoadArt(string resource)
    {
        using (var stream = typeof(GrowingSpaceStyle).Assembly.GetManifestResourceStream("DeskPlant.Space." + resource))
        using (var original = Image.FromStream(stream)) return new Bitmap(original);
    }

    internal static void DrawCover(Graphics graphics, Image image, RectangleF bounds)
    {
        float scale = Math.Max(bounds.Width / image.Width, bounds.Height / image.Height);
        float width = bounds.Width / scale, height = bounds.Height / scale;
        graphics.DrawImage(image, bounds, new RectangleF((image.Width - width) / 2, (image.Height - height) / 2,
            width, height), GraphicsUnit.Pixel);
    }

    internal static GraphicsPath Rounded(RectangleF bounds, float radius)
    {
        var path = new GraphicsPath();
        var diameter = Math.Min(radius * 2, Math.Min(bounds.Width, bounds.Height));
        path.AddArc(bounds.Left, bounds.Top, diameter, diameter, 180, 90);
        path.AddArc(bounds.Right - diameter, bounds.Top, diameter, diameter, 270, 90);
        path.AddArc(bounds.Right - diameter, bounds.Bottom - diameter, diameter, diameter, 0, 90);
        path.AddArc(bounds.Left, bounds.Bottom - diameter, diameter, diameter, 90, 90);
        path.CloseFigure();
        return path;
    }

    internal static void FillRounded(Graphics graphics, RectangleF bounds, float radius, Color color)
    {
        using (var outline = Rounded(bounds, radius))
        using (var brush = new SolidBrush(color)) graphics.FillPath(brush, outline);
    }

}

internal sealed class SpaceBanner : Panel
{
    private readonly Image scene;
    internal readonly Label Summary;

    internal SpaceBanner(string title, string resource, GrowingSpaceStyle style, Font heading, Font body)
    {
        scene = GrowingSpaceStyle.LoadArt(resource);
        Bounds = new Rectangle(20, 16, 726, 132);
        Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        BackColor = style.Canvas;
        DoubleBuffered = true;
        var label = GardenWindow.AddLabel(this, new Rectangle(23, 25, 325, 46), title, heading, Color.White);
        label.BackColor = Color.Transparent;
        Summary = GardenWindow.AddLabel(this, new Rectangle(25, 76, 341, 26), "", body, Color.FromArgb(244, 243, 224));
        Summary.BackColor = Color.Transparent;
    }

    protected override void OnPaintBackground(PaintEventArgs e)
    {
        base.OnPaintBackground(e);
        if (ClientSize.Width < 2 || ClientSize.Height < 2) return;
        var graphics = e.Graphics;
        var previous = graphics.Save();
        graphics.SmoothingMode = SmoothingMode.AntiAlias;
        graphics.InterpolationMode = InterpolationMode.HighQualityBicubic;
        var surface = new RectangleF(0, 0, ClientSize.Width, ClientSize.Height);
        using (var outline = GrowingSpaceStyle.Rounded(surface, 13 * graphics.DpiX / 96f))
        {
            // A textured scene is kept in the banner. The title stays legible over the shaded side.
            graphics.SetClip(outline, CombineMode.Intersect);
            GrowingSpaceStyle.DrawCover(graphics, scene, surface);
            var shadeBounds = new RectangleF(0, 0, surface.Width * .64f, surface.Height);
            using (var shade = new LinearGradientBrush(shadeBounds, Color.FromArgb(150, 19, 29, 22), Color.FromArgb(0, 19, 29, 22), 0f))
                graphics.FillRectangle(shade, shadeBounds);
        }
        graphics.Restore(previous);
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing) scene.Dispose();
        base.Dispose(disposing);
    }
}

// Empty shelves use a real button and labels so the guidance also works with the keyboard.
internal sealed class SpaceEmptyState : Panel
{
    private readonly Image still;
    private readonly PictureBox picture;
    private readonly Label heading, detail;
    private readonly Button action;
    internal event Action Open;

    internal SpaceEmptyState(string resource, GrowingSpaceStyle theme, Font title, Font body)
    {
        Bounds = GrowingSpaceStyle.ContentBounds;
        Anchor = GrowingSpaceStyle.ContentAnchor;
        BackColor = Color.FromArgb(252, 248, 239);
        DoubleBuffered = true;
        still = GrowingSpaceStyle.LoadArt(resource + "Still");
        picture = new PictureBox { Bounds = new Rectangle(52, 77, 245, 216), Image = still,
            SizeMode = PictureBoxSizeMode.Zoom, TabStop = false };
        Controls.Add(picture);
        heading = GardenWindow.AddLabel(this, new Rectangle(335, 117, 360, 32), "", title, theme.Ink);
        detail = GardenWindow.AddLabel(this, new Rectangle(336, 155, 335, 54), "", body, theme.Muted);
        action = GardenWindow.MakeButton(this, new Rectangle(337, 227, 132, 34), "", body, theme);
        action.Click += delegate { if (Open != null) Open(); };
        Paint += delegate(object sender, PaintEventArgs e)
        {
            using (var pen = new Pen(theme.Edge)) e.Graphics.DrawRectangle(pen, 0, 0, Width - 1, Height - 1);
        };
        SizeChanged += delegate { Arrange(); };
        HandleCreated += delegate { Arrange(); };
        Arrange();
    }

    private void Arrange()
    {
        float scale = PlotLayout.DpiScale(this);
        int margin = (int)(20 * scale);
        int width = Math.Min((int)(640 * scale), Width - margin * 2);
        int left = (Width - width) / 2;
        int imageWidth = (int)(width * .40f);
        int imageHeight = Math.Min((int)(216 * scale), Height - margin * 2);
        int textLeft = left + imageWidth + margin;
        int textWidth = width - imageWidth - margin;
        int top = Math.Max(0, (Height - (int)(134 * scale)) / 2);
        picture.SetBounds(left, (Height - imageHeight) / 2, imageWidth, Math.Max(1, imageHeight));
        heading.SetBounds(textLeft, top, textWidth, (int)(32 * scale));
        detail.SetBounds(textLeft, top + (int)(34 * scale), textWidth, (int)(54 * scale));
        action.Location = new Point(textLeft, top + (int)(99 * scale));
    }

    internal void SetContent(string title, string description, string button)
    {
        heading.Text = title;
        detail.Text = description;
        action.Text = button;
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing) still.Dispose();
        base.Dispose(disposing);
    }
}

internal sealed class SpaceButton : Button
{
    protected override void OnPaint(PaintEventArgs e)
    {
        var g = e.Graphics;
        var plot = Parent as SpacePlot;
        g.Clear(plot != null ? plot.CaptionColor : Parent == null ? SystemColors.Control : Parent.BackColor);
        if (Width < 3 || Height < 3) return;
        float dpi = g.DpiX / 96f;
        bool hover = Enabled && ClientRectangle.Contains(PointToClient(MousePosition));
        bool pressed = hover && Capture && (MouseButtons & MouseButtons.Left) != 0;
        var fill = BackColor;
        if (pressed) fill = FlatAppearance.MouseDownBackColor.IsEmpty ? ControlPaint.Dark(fill, .08f) : FlatAppearance.MouseDownBackColor;
        else if (hover) fill = FlatAppearance.MouseOverBackColor.IsEmpty ? ControlPaint.Light(fill, .10f) : FlatAppearance.MouseOverBackColor;
        var rect = new RectangleF(.5f * dpi, .5f * dpi, Width - dpi, Height - dpi);
        g.SmoothingMode = SmoothingMode.AntiAlias;
        using (var path = GrowingSpaceStyle.Rounded(rect, 6 * dpi))
        using (var brush = new SolidBrush(fill))
        {
            g.FillPath(brush, path);
            if (FlatAppearance.BorderSize > 0)
                using (var line = new Pen(FlatAppearance.BorderColor, dpi)) g.DrawPath(line, path);
        }
        var flags = TextFormatFlags.HorizontalCenter | TextFormatFlags.VerticalCenter | TextFormatFlags.SingleLine | TextFormatFlags.EndEllipsis;
        if (!ShowKeyboardCues) flags |= TextFormatFlags.HidePrefix;
        TextRenderer.DrawText(g, Text, Font, ClientRectangle, ForeColor, flags);
        if (Focused && ShowFocusCues)
            ControlPaint.DrawFocusRectangle(g, Rectangle.Inflate(ClientRectangle, -(int)(4 * dpi), -(int)(4 * dpi)), ForeColor, fill);
    }
}
