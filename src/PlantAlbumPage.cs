using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Windows.Forms;

internal sealed class PlantAlbumPage : Panel
{
    private static readonly GrowingSpaceStyle Theme = GrowingSpaceStyle.Garden;
    private readonly PlantState state;
    private readonly PlantArtwork artwork;
    private readonly Panel editor;
    private readonly ComboBox records;
    private readonly TextBox nickname;
    private readonly Label planted, matured, feedback;
    private readonly Button previewButton, export, back;
    private readonly PictureBox card;
    private bool syncing, previewing;

    internal PlantAlbumPage(PlantState state, PlantArtwork artwork, Font title, Font name, Font body)
    {
        this.state = state;
        this.artwork = artwork;
        Size = new Size(766, 558);
        Dock = DockStyle.Fill;
        BackColor = Theme.Canvas;
        ExpansionUi.Heading(this, "盆栽相册", "为养大的植物做一张成长纪念卡。", title, body, Theme);

        editor = new ExpansionPanel(Theme) { Bounds = new Rectangle(20, 92, 252, 270) };
        Controls.Add(editor);
        GardenWindow.AddLabel(editor, new Rectangle(16, 13, 210, 28), "纪念卡内容", name, Theme.Ink);
        GardenWindow.AddLabel(editor, new Rectangle(16, 46, 210, 20), "种植记录", body, Theme.Muted);
        records = new ComboBox { Bounds = new Rectangle(16, 68, 220, 27), DropDownStyle = ComboBoxStyle.DropDownList,
            Font = body, AccessibleName = "种植记录", DropDownWidth = 290 };
        editor.Controls.Add(records);
        records.SelectedIndexChanged += delegate { if (!syncing) ShowRecord(); };
        GardenWindow.AddLabel(editor, new Rectangle(16, 104, 210, 20), "盆栽昵称", body, Theme.Muted);
        nickname = new TextBox { Bounds = new Rectangle(16, 126, 220, 27), Font = body,
            AccessibleName = "盆栽昵称", MaxLength = 48 };
        editor.Controls.Add(nickname);
        nickname.TextChanged += delegate { if (card != null) card.Invalidate(); };
        planted = GardenWindow.AddLabel(editor, new Rectangle(16, 157, 220, 19), "", body, Theme.Muted);
        matured = GardenWindow.AddLabel(editor, new Rectangle(16, 178, 220, 19), "", body, Theme.Muted);
        previewButton = GardenWindow.MakeButton(editor, new Rectangle(16, 203, 121, 33), "预览纪念卡", body, Theme);
        previewButton.Click += delegate { Preview(); };
        export = GardenWindow.MakeButton(editor, new Rectangle(16, 203, 113, 33), "保存 PNG", body, Theme);
        export.Click += delegate { Export(); };
        back = GardenWindow.MakeTonalButton(editor, new Rectangle(137, 203, 99, 33), "返回编辑", body, Theme);
        back.Click += delegate { ShowRecord(); };
        feedback = GardenWindow.AddLabel(editor, new Rectangle(16, 237, 220, 25), "", body, Theme.Muted);
        feedback.AutoEllipsis = true;

        card = new PictureBox { Bounds = new Rectangle(286, 92, 460, 341), TabStop = false, AccessibleName = "成长纪念卡预览" };
        card.Paint += delegate(object sender, PaintEventArgs e)
        {
            var entry = Selected;
            if (entry == null) return;
            var viewport = ExpansionUi.Fit(card.ClientRectangle, 600, 450);
            DrawAlbum(e.Graphics, artwork, entry, nickname.Text.Trim(), viewport);
        };
        Controls.Add(card);
        PlotLayout.ReflowOnResize(this, ArrangeAlbum);
        ShowRecord();
    }

    private PlantAlbumEntry Selected { get { return records.SelectedItem as PlantAlbumEntry; } }

    internal void RefreshAlbum()
    {
        var entries = state.AlbumEntries().ToArray();
        var previous = records.Items.Cast<PlantAlbumEntry>().ToArray();
        if (entries.Select(entry => entry.Id).SequenceEqual(previous.Select(entry => entry.Id))) return;
        var id = Selected == null ? null : Selected.Id;
        var selectedIndex = Array.FindIndex(entries, entry => entry.Id == id);
        syncing = true;
        records.Items.Clear();
        records.Items.AddRange(entries.Cast<object>().ToArray());
        records.SelectedIndex = entries.Length == 0 ? -1 : Math.Max(0, selectedIndex);
        syncing = false;
        ShowRecord();
    }

    private void ArrangeAlbum()
    {
        float scale = PlotLayout.DpiScale(this);
        int x = editor.Right + (int)(14 * scale), top = (int)(92 * scale);
        card.SetBounds(x, top, Math.Max(1, Width - x - (int)(20 * scale)),
            Math.Max(1, Math.Min((int)(392 * scale), Height - top - (int)(12 * scale))));
        card.Invalidate();
    }

    private void ShowRecord()
    {
        var entry = Selected;
        nickname.Text = entry == null ? "" : entry.Nickname;
        planted.Text = entry == null ? "" : DateLabel("播种", entry.PlantedAt);
        matured.Text = entry == null ? "" : DateLabel("成熟", entry.MaturedAt);
        feedback.Text = entry == null ? "养到成熟后，这里会出现种植记录。" : "";
        SetPreview(false);
        card.Invalidate();
    }

    private void SetPreview(bool value)
    {
        previewing = value;
        records.Enabled = !previewing;
        nickname.Enabled = Selected != null && !previewing;
        previewButton.Visible = !previewing;
        back.Visible = export.Visible = previewing;
        GardenWindow.SetActionEnabled(previewButton, Selected != null, Theme);
    }

    private void Preview()
    {
        var entry = Selected;
        if (entry == null) return;
        if (!state.RenameAlbum(entry, nickname.Text)) { feedback.Text = "昵称未保存，请重试。"; return; }
        int index = records.SelectedIndex;
        syncing = true;
        records.Items[index] = entry;
        records.SelectedIndex = index;
        syncing = false;
        nickname.Text = entry.Nickname;
        SetPreview(true);
        feedback.Text = "PNG · 1200 × 900";
    }

    private void Export()
    {
        var entry = Selected;
        if (entry == null || !previewing) return;
        using (var dialog = new SaveFileDialog { Title = "保存成长纪念卡", Filter = "PNG 图片 (*.png)|*.png",
            DefaultExt = "png", AddExtension = true, FileName = SafeFilename(entry.Title + "-成长纪念卡") + ".png" })
        {
            if (dialog.ShowDialog(FindForm()) != DialogResult.OK) return;
            try
            {
                SaveCard(dialog.FileName, artwork, entry);
                feedback.Text = "纪念卡已保存。";
            }
            catch (IOException) { feedback.Text = "图片未保存，请选择可写入的位置。"; }
            catch (UnauthorizedAccessException) { feedback.Text = "图片未保存，请选择可写入的位置。"; }
            catch (System.Runtime.InteropServices.ExternalException) { feedback.Text = "图片未保存，请重试。"; }
        }
    }

    private static string SafeFilename(string title)
    {
        var invalid = Path.GetInvalidFileNameChars();
        return new string(title.Select(ch => invalid.Contains(ch) ? '_' : ch).ToArray());
    }

    internal static void SaveCard(string path, PlantArtwork artwork, PlantAlbumEntry entry)
    {
        var temporary = Path.Combine(Path.GetDirectoryName(Path.GetFullPath(path)), ".deskplant-" + Guid.NewGuid().ToString("N") + ".tmp");
        try
        {
            using (var bitmap = new Bitmap(1200, 900, PixelFormat.Format32bppArgb))
            {
                using (var graphics = Graphics.FromImage(bitmap))
                    DrawAlbum(graphics, artwork, entry, entry.Nickname, new RectangleF(0, 0, 1200, 900));
                using (var stream = new FileStream(temporary, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                    bitmap.Save(stream, ImageFormat.Png);
            }
            if (File.Exists(path)) File.Replace(temporary, path, null);
            else File.Move(temporary, path);
        }
        finally
        {
            if (File.Exists(temporary)) File.Delete(temporary);
        }
    }

    private static string DateLabel(string label, DateTime? date)
    {
        return label + "  " + (date.HasValue ? date.Value.ToLocalTime().ToString("yyyy.MM.dd HH:mm") : "旧存档无日期");
    }

    private static void DrawAlbum(Graphics g, PlantArtwork artwork, PlantAlbumEntry entry, string nickname, RectangleF viewport)
    {
        if (viewport.Width < 1 || viewport.Height < 1) return;
        var saved = g.Save();
        g.TranslateTransform(viewport.X, viewport.Y);
        g.ScaleTransform(viewport.Width / 600f, viewport.Height / 450f);
        g.SmoothingMode = SmoothingMode.AntiAlias;
        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
        g.TextRenderingHint = System.Drawing.Text.TextRenderingHint.AntiAliasGridFit;
        var paper = Color.FromArgb(251, 244, 222);
        var green = Color.FromArgb(43, 71, 50);
        using (var muted = new SolidBrush(Color.FromArgb(82, 103, 78)))
        using (var ink = new SolidBrush(green))
        using (var border = new Pen(Color.FromArgb(224, 206, 164)))
        using (var heading = new Font("Microsoft YaHei UI", 37, FontStyle.Bold, GraphicsUnit.Pixel))
        using (var body = new Font("Microsoft YaHei UI", 17, FontStyle.Regular, GraphicsUnit.Pixel))
        using (var caption = new Font("Microsoft YaHei UI", 15, FontStyle.Bold, GraphicsUnit.Pixel))
        using (var clip = new StringFormat { Trimming = StringTrimming.EllipsisCharacter, FormatFlags = StringFormatFlags.NoWrap })
        using (var centered = new StringFormat(clip) { Alignment = StringAlignment.Center })
        {
            GrowingSpaceStyle.FillRounded(g, new RectangleF(0, 0, 600, 450), 11, paper);
            using (var inside = GrowingSpaceStyle.Rounded(new RectangleF(14, 14, 572, 422), 8)) g.DrawPath(border, inside);
            g.DrawString("盆栽成长纪念", caption, muted, new RectangleF(38, 31, 522, 31), clip);
            g.DrawString(string.IsNullOrWhiteSpace(nickname) ? entry.Species.Name : nickname, heading, ink,
                new RectangleF(38, 59, 520, 62), clip);
            g.DrawString(entry.Species.Name + " · " + entry.Species.ScientificName, body, muted,
                new RectangleF(38, 126, 520, 26), clip);
            g.DrawLine(border, 38, 155, 562, 155);
            int count = entry.Species.StageNames.Length;
            float spacing = 16, width = (524f - spacing * (count - 1)) / count;
            for (int i = 0; i < count; i++)
            {
                float x = 38 + i * (width + spacing);
                var bounds = new RectangleF(x, 172, width, 185);
                GrowingSpaceStyle.FillRounded(g, bounds, 8, Color.FromArgb(244, 236, 210));
                using (var path = GrowingSpaceStyle.Rounded(bounds, 8)) g.DrawPath(border, path);
                artwork.DrawPreview(g, entry.Species, i, new RectangleF(x + 12, 182, width - 24, 140));
                g.DrawString(entry.Species.StageNames[i], caption, ink, new RectangleF(x + 3, 328, width - 6, 24), centered);
            }
            g.DrawString(DateLabel("播种", entry.PlantedAt), caption, muted, new RectangleF(38, 386, 255, 32), clip);
            g.DrawString(DateLabel("成熟", entry.MaturedAt), caption, muted, new RectangleF(326, 386, 239, 32), clip);
        }
        g.Restore(saved);
    }
}
