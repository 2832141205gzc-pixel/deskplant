using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Linq;
using System.Windows.Forms;

internal sealed class PlantTitlesPage : Panel
{
    private static readonly GrowingSpaceStyle Theme = GrowingSpaceStyle.Garden;
    private readonly PlantState state;
    private readonly Action titleChanged;
    private readonly Panel collection, titleCard;
    private readonly Label collectionName, progress, titleName, titleStatus, hint;
    private readonly Button titleAction;
    private readonly Button[] themes = new Button[PlantTitle.All.Length];
    private readonly PlantCheckpoint[] checkpoints = new PlantCheckpoint[3];
    private int index;
    private bool saveFailed;

    internal PlantTitlesPage(PlantState state, PlantArtwork artwork, Font large, Font name, Font body, Action titleChanged)
    {
        this.state = state;
        this.titleChanged = titleChanged;
        Size = new Size(766, 558);
        Dock = DockStyle.Fill;
        BackColor = Theme.Canvas;
        ExpansionUi.Heading(this, "图鉴称号", "集齐同一组的成熟植物，即可领取称号。", large, body, Theme);

        collection = new ExpansionPanel(Theme) { Bounds = new Rectangle(20, 92, 426, 270), BackColor = Color.FromArgb(250, 243, 224) };
        titleCard = new ExpansionPanel(Theme) { Bounds = new Rectangle(458, 92, 288, 270) };
        Controls.Add(collection);
        Controls.Add(titleCard);
        collectionName = GardenWindow.AddLabel(collection, new Rectangle(16, 14, 175, 32), "", name, Theme.Ink);
        progress = GardenWindow.AddLabel(collection, new Rectangle(198, 14, 210, 32), "", body, Theme.Action, ContentAlignment.MiddleRight);
        progress.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        for (int i = 0; i < checkpoints.Length; i++)
        {
            checkpoints[i] = new PlantCheckpoint(artwork, name, body);
            collection.Controls.Add(checkpoints[i]);
        }
        for (int i = 0; i < themes.Length; i++)
        {
            int target = i;
            themes[i] = GardenWindow.MakeTonalButton(collection, new Rectangle(16 + 142 * i, 220, 135, 34), "", body, Theme);
            themes[i].Click += delegate { index = target; saveFailed = false; RefreshTitles(); };
        }

        titleName = GardenWindow.AddLabel(titleCard, new Rectangle(16, 43, 256, 61), "", large, Theme.Ink, ContentAlignment.MiddleCenter);
        titleName.AutoEllipsis = true;
        titleStatus = GardenWindow.AddLabel(titleCard, new Rectangle(16, 111, 256, 32), "", body, Theme.Action, ContentAlignment.MiddleCenter);
        hint = GardenWindow.AddLabel(titleCard, new Rectangle(16, 164, 256, 34), "", body, Theme.Muted, ContentAlignment.MiddleCenter);
        titleName.Anchor = titleStatus.Anchor = hint.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        titleAction = GardenWindow.MakeButton(titleCard, new Rectangle(16, 220, 256, 34), "", name, Theme);
        titleAction.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        titleAction.Click += delegate { ApplyTitleAction(); };
        PlotLayout.ReflowOnResize(this, Arrange);
        Arrange();
        RefreshTitles();
    }

    private void Arrange()
    {
        float scale = PlotLayout.DpiScale(this);
        int pad = (int)(20 * scale), gap = (int)(12 * scale), top = (int)(92 * scale);
        int width = Width - 2 * pad - gap;
        int left = (int)(width * .58);
        int height = (int)(270 * scale);
        collection.SetBounds(pad, top, left, height);
        titleCard.SetBounds(pad + left + gap, top, width - left, height);
        int inset = (int)(16 * scale), spacing = (int)(8 * scale), cardWidth = (left - 2 * inset - 2 * spacing) / 3;
        for (int i = 0; i < checkpoints.Length; i++)
            checkpoints[i].SetBounds(inset + (cardWidth + spacing) * i, (int)(64 * scale), cardWidth, (int)(140 * scale));
        progress.Width = (int)(112 * scale);
        progress.Left = collection.Width - inset - progress.Width;
    }

    internal void RefreshTitles()
    {
        var title = PlantTitle.All[index];
        var completed = title.Plants.Count(state.IsMatureInJournal);
        collectionName.Text = title.Collection;
        progress.Text = completed + " / " + title.Plants.Length + " 已成熟";
        for (int i = 0; i < checkpoints.Length; i++) checkpoints[i].ShowPlant(title.Plants[i], state.IsMatureInJournal(title.Plants[i]));
        for (int i = 0; i < themes.Length; i++)
        {
            var theme = PlantTitle.All[i];
            themes[i].Text = theme.Collection + " " + theme.Plants.Count(state.IsMatureInJournal) + "/" + theme.Plants.Length;
            GardenWindow.SetFilterSelected(themes[i], i == index, Theme);
        }
        bool unlocked = state.IsTitleUnlocked(title);
        bool worn = state.EquippedTitle == title;
        bool ready = completed == title.Plants.Length;
        titleName.Text = title.Name;
        titleStatus.Text = worn ? "当前佩戴" : unlocked ? "已领取" : ready ? "可领取" : "还差 " + (title.Plants.Length - completed) + " 种成熟植物";
        hint.Text = saveFailed ? "称号未保存，请重试。" : "佩戴后显示在种植空间左上角。";
        titleAction.Text = worn ? "卸下称号" : unlocked ? "佩戴称号" : "领取称号";
        GardenWindow.SetActionEnabled(titleAction, ready || unlocked, Theme);
    }

    private void ApplyTitleAction()
    {
        var title = PlantTitle.All[index];
        bool unlocked = state.IsTitleUnlocked(title);
        bool saved = unlocked ? state.EquipTitle(state.EquippedTitle == title ? null : title) : state.UnlockTitle(title);
        saveFailed = !saved;
        if (saved && unlocked) titleChanged();
        RefreshTitles();
    }

    private sealed class PlantCheckpoint : ExpansionPanel
    {
        private readonly Label title, status;
        private readonly PictureBox plate;
        private PlantSpecies species;
        private bool mature;

        internal PlantCheckpoint(PlantArtwork artwork, Font name, Font body) : base(Theme)
        {
            Size = new Size(108, 140);
            plate = new PictureBox { Bounds = new Rectangle(7, 8, 94, 75), BackColor = Color.FromArgb(233, 234, 215),
                TabStop = false, Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right };
            plate.Paint += delegate(object sender, PaintEventArgs e)
            {
                if (species == null) return;
                e.Graphics.InterpolationMode = InterpolationMode.HighQualityBicubic;
                var image = Rectangle.Inflate(plate.ClientRectangle, -4, -4);
                artwork.DrawPreview(e.Graphics, species, mature ? species.FinalStage : 0, image);
            };
            Controls.Add(plate);
            title = GardenWindow.AddLabel(this, new Rectangle(3, 88, 102, 26), "", name, Theme.Ink, ContentAlignment.MiddleCenter);
            title.AutoEllipsis = true;
            status = GardenWindow.AddLabel(this, new Rectangle(3, 113, 102, 22), "", body, Theme.Muted, ContentAlignment.MiddleCenter);
            title.Anchor = status.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        }

        internal void ShowPlant(PlantSpecies plant, bool done)
        {
            if (species == plant && mature == done) return;
            species = plant;
            mature = done;
            title.Text = species.Name;
            status.Text = mature ? "已成熟" : "待种植";
            status.ForeColor = mature ? Theme.Action : Theme.Muted;
            plate.Invalidate();
        }
    }
}
