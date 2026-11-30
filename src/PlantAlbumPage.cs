using System;
using System.Collections.Generic;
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
    private readonly Panel bodyPanel, editor;
    private readonly ComboBox records, style;
    private readonly TextBox nickname, reflection;
    private readonly Label feedback;
    private readonly Button saveEdits;
    private readonly PictureBox card;
    private readonly PlantAlbumEntry example = new PlantAlbumEntry("example", PlantCatalog.Jade, null, null, "窗边的小树") {
        Reflection = "开电脑时，先看看它今天又长出了哪片新叶。"
    };
    private readonly Dictionary<string, PlantAlbumEntry> drafts = new Dictionary<string, PlantAlbumEntry>();
    private PlantAlbumEntry draft;
    private bool syncing;

    internal PlantAlbumPage(PlantState state, PlantArtwork artwork, Font title, Font name, Font body)
    {
        this.state = state;
        this.artwork = artwork;
        Size = new Size(766, 558);
        Dock = DockStyle.Fill;
        BackColor = Theme.Canvas;
        ExpansionUi.Heading(this, "盆栽分享卡", "从相册选一盆养大的植物，写下感想，把它存成一张图片。", title, body, Theme);

        bodyPanel = new Panel { Bounds = new Rectangle(0, 86, 766, 472), Anchor = GrowingSpaceStyle.ContentAnchor, AutoScroll = true };
        Controls.Add(bodyPanel);
        editor = new ExpansionPanel(Theme) { Bounds = new Rectangle(20, 4, 252, 360) };
        bodyPanel.Controls.Add(editor);
        GardenWindow.AddLabel(editor, new Rectangle(16, 10, 220, 23), "分享卡内容", name, Theme.Ink);
        GardenWindow.AddLabel(editor, new Rectangle(16, 38, 220, 20), "选择盆栽", body, Theme.Muted);
        records = new ComboBox { Bounds = new Rectangle(16, 60, 220, 25), DropDownStyle = ComboBoxStyle.DropDownList,
            Font = body, AccessibleName = "选择盆栽", DropDownWidth = 320 };
        editor.Controls.Add(records);
        GardenWindow.AddLabel(editor, new Rectangle(16, 92, 220, 19), "盆栽昵称", body, Theme.Muted);
        nickname = new TextBox { Bounds = new Rectangle(16, 113, 220, 25), Font = body, AccessibleName = "盆栽昵称", MaxLength = 24 };
        editor.Controls.Add(nickname);
        GardenWindow.AddLabel(editor, new Rectangle(16, 144, 220, 19), "一句种植感想", body, Theme.Muted);
        reflection = new TextBox { Bounds = new Rectangle(16, 166, 220, 44), Multiline = true, Font = body,
            AccessibleName = "一句种植感想", MaxLength = 60, ScrollBars = ScrollBars.Vertical };
        editor.Controls.Add(reflection);
        GardenWindow.AddLabel(editor, new Rectangle(16, 218, 220, 20), "卡片样式", body, Theme.Muted);
        style = new ComboBox { Bounds = new Rectangle(16, 240, 220, 25), DropDownStyle = ComboBoxStyle.DropDownList,
            Font = body, AccessibleName = "卡片样式" };
        style.Items.AddRange(new object[] { "奶油纸", "深松绿" });
        editor.Controls.Add(style);
        saveEdits = GardenWindow.MakeTonalButton(editor, new Rectangle(16, 278, 96, 34), "保存到相册", body, Theme);
        saveEdits.Click += delegate {
            feedback.Text = SaveEdits() ? "分享卡内容已保存到相册。" : "相册未保存，请重试。";
        };
        var export = GardenWindow.MakeButton(editor, new Rectangle(120, 278, 116, 34), "保存 PNG", name, Theme);
        export.Click += delegate { Export(); };
        feedback = GardenWindow.AddLabel(editor, new Rectangle(16, 315, 220, 39), "", body, Theme.Muted);

        card = new PictureBox { Bounds = new Rectangle(286, 4, 460, 345), TabStop = false, AccessibleName = "分享卡实时预览" };
        card.Paint += delegate(object sender, PaintEventArgs e) {
            if (draft != null) DrawAlbum(e.Graphics, artwork, draft, ExpansionUi.Fit(card.ClientRectangle, 600, 450));
        };
        bodyPanel.Controls.Add(card);
        records.SelectedIndexChanged += delegate { if (!syncing) ShowRecord(); };
        nickname.TextChanged += UpdateDraft;
        reflection.TextChanged += UpdateDraft;
        style.SelectedIndexChanged += UpdateDraft;
        PlotLayout.ReflowOnResize(bodyPanel, ArrangeAlbum);
        RefreshAlbum();
    }

    private PlantAlbumEntry Selected { get { return records.SelectedItem as PlantAlbumEntry; } }

    internal void RefreshAlbum()
    {
        var entries = state.AlbumEntries().Concat(new[] { example }).ToArray();
        if (entries.Select(e => e.Id).SequenceEqual(records.Items.Cast<PlantAlbumEntry>().Select(e => e.Id))) return;
        string id = Selected == null ? null : Selected.Id;
        syncing = true;
        records.Items.Clear();
        records.Items.AddRange(entries);
        records.SelectedIndex = Math.Max(0, Array.FindIndex(entries, entry => entry.Id == id));
        syncing = false;
        ShowRecord();
    }

    internal void SelectSpecies(PlantSpecies species)
    {
        if (species == null || (Selected != null && Selected.Species == species && !Selected.IsExample)) return;
        var entry = records.Items.Cast<PlantAlbumEntry>().FirstOrDefault(e => !e.IsExample && e.Species == species);
        if (entry != null) records.SelectedItem = entry;
    }

    private void ArrangeAlbum()
    {
        float scale = PlotLayout.DpiScale(this);
        int gutter = (int)(16 * scale);
        int left = editor.Right + gutter;
        int width = Math.Max(1, bodyPanel.ClientSize.Width - left - gutter);
        int height = Math.Min((int)(width * .75f), Math.Max((int)(205 * scale), bodyPanel.ClientSize.Height - gutter));
        card.SetBounds(left, editor.Top, width, height);
        card.Invalidate();
    }

    private void ShowRecord()
    {
        var entry = Selected;
        if (entry == null) return;
        if (!drafts.TryGetValue(entry.Id, out draft))
        {
            draft = new PlantAlbumEntry(entry.Id, entry.Species, entry.PlantedAt, entry.MaturedAt, entry.Nickname) {
                Reflection = entry.Reflection, PineCard = entry.PineCard
            };
            drafts.Add(entry.Id, draft);
        }
        syncing = true;
        nickname.Text = draft.Nickname;
        reflection.Text = draft.Reflection;
        style.SelectedIndex = draft.PineCard ? 1 : 0;
        syncing = false;
        GardenWindow.SetActionEnabled(saveEdits, !entry.IsExample, Theme);
        feedback.Text = entry.IsExample ? "示例卡可以直接编辑和导出。" : "实时预览 · 1200 × 900 PNG";
        card.Invalidate();
    }

    private void UpdateDraft(object sender, EventArgs e)
    {
        if (syncing || draft == null) return;
        draft.Nickname = PlantState.CardText(nickname.Text, 24);
        draft.Reflection = PlantState.CardText(reflection.Text, 60);
        draft.PineCard = style.SelectedIndex == 1;
        feedback.Text = "实时预览 · 1200 × 900 PNG";
        card.Invalidate();
    }

    private bool SaveEdits()
    {
        var entry = Selected;
        if (entry == null || entry.IsExample) return false;
        if (!state.SaveAlbumCard(entry, draft.Nickname, draft.Reflection, draft.PineCard)) return false;
        int index = records.SelectedIndex;
        syncing = true;
        records.Items[index] = entry;
        records.SelectedIndex = index;
        syncing = false;
        return true;
    }

    private void Export()
    {
        if (draft == null) return;
        using (var dialog = new SaveFileDialog { Title = "保存盆栽分享卡", Filter = "PNG 图片 (*.png)|*.png",
            DefaultExt = "png", AddExtension = true, FileName = "DeskPlant-" + SafeFilename(draft.Title) + ".png" })
        {
            if (dialog.ShowDialog(FindForm()) != DialogResult.OK) return;
            try
            {
                SaveCard(dialog.FileName, artwork, draft);
                feedback.Text = draft.IsExample || SaveEdits() ? "分享卡 PNG 已保存。" : "PNG 已导出，相册未保存。";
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
                    DrawAlbum(graphics, artwork, entry, new RectangleF(0, 0, 1200, 900));
                using (var stream = new FileStream(temporary, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                    bitmap.Save(stream, ImageFormat.Png);
            }
            if (File.Exists(path)) File.Replace(temporary, path, null);
            else File.Move(temporary, path);
        }
        finally { if (File.Exists(temporary)) File.Delete(temporary); }
    }

    private static void DrawAlbum(Graphics g, PlantArtwork artwork, PlantAlbumEntry entry, RectangleF viewport)
    {
        if (viewport.Width < 1 || viewport.Height < 1) return;
        var saved = g.Save();
        g.TranslateTransform(viewport.X, viewport.Y);
        g.ScaleTransform(viewport.Width / 600f, viewport.Height / 450f);
        g.SmoothingMode = SmoothingMode.AntiAlias;
        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
        g.TextRenderingHint = System.Drawing.Text.TextRenderingHint.AntiAliasGridFit;
        bool pine = entry.PineCard;
        var paper = ColorTranslator.FromHtml(pine ? "#1D3D32" : "#FAF3E2");
        var panel = ColorTranslator.FromHtml(pine ? "#365646" : "#EDE7D3");
        using (var background = new SolidBrush(paper))
        using (var ink = new SolidBrush(ColorTranslator.FromHtml(pine ? "#FFF2D9" : "#253F31")))
        using (var muted = new SolidBrush(ColorTranslator.FromHtml(pine ? "#D5DACA" : "#536450")))
        using (var accent = new SolidBrush(ColorTranslator.FromHtml(pine ? "#EAC498" : "#995A3C")))
        using (var border = new Pen(ColorTranslator.FromHtml(pine ? "#66806C" : "#C5BCA1")))
        using (var brand = new Font("Georgia", 19, FontStyle.Bold, GraphicsUnit.Pixel))
        using (var body = new Font("Microsoft YaHei UI", 14, FontStyle.Regular, GraphicsUnit.Pixel))
        using (var caption = new Font("Microsoft YaHei UI", 12, FontStyle.Regular, GraphicsUnit.Pixel))
        using (var centered = new StringFormat { Alignment = StringAlignment.Center })
        using (var right = new StringFormat { Alignment = StringAlignment.Far })
        {
            g.FillRectangle(background, 0, 0, 600, 450);
            g.DrawString("DeskPlant", brand, ink, 26, 16);
            g.DrawString("盆 栽 手 记", caption, muted, new RectangleF(380, 22, 194, 20), right);
            g.DrawLine(border, 27, 46, 573, 46);
            float size = 31;
            using (var measure = new Font("Microsoft YaHei UI", size, FontStyle.Bold, GraphicsUnit.Pixel))
                size = Math.Min(size, size * 539f / Math.Max(1, g.MeasureString(entry.Title, measure).Width));
            using (var heading = new Font("Microsoft YaHei UI", Math.Max(12, size), FontStyle.Bold, GraphicsUnit.Pixel))
                g.DrawString(entry.Title, heading, ink, 25, 55);
            g.DrawString(entry.Species.Name + "  ·  " + entry.Species.ScientificName, caption, accent, 28, 99);
            int count = entry.Species.StageNames.Length;
            float gap = 8, width = (546 - gap * (count - 1)) / count;
            for (int i = 0; i < count; i++)
            {
                float x = 27 + i * (width + gap);
                GrowingSpaceStyle.FillRounded(g, new RectangleF(x, 128, width, 173), 8, panel);
                artwork.DrawPreview(g, entry.Species, i, new RectangleF(x + 7, 137, width - 14, 132));
                g.DrawString(entry.Species.StageNames[i], caption, ink, new RectangleF(x + 2, 277, width - 4, 21), centered);
            }
            g.DrawString(entry.Reflection, body, ink, new RectangleF(27, 320, 546, 72));
            g.DrawLine(border, 27, 397, 573, 397);
            if (entry.IsExample) g.DrawString("玉树 · 示例盆栽", caption, muted, 27, 411);
            else
            {
                g.DrawString(DateLabel("播种", entry.PlantedAt), caption, muted, 27, 411);
                g.DrawString(DateLabel("成熟", entry.MaturedAt), caption, muted, new RectangleF(284, 411, 289, 24), right);
            }
        }
        g.Restore(saved);
    }

    private static string DateLabel(string label, DateTime? date)
    {
        return label + "  " + (date.HasValue ? date.Value.ToLocalTime().ToString("yyyy.MM.dd HH:mm") : "旧存档无日期");
    }
}
