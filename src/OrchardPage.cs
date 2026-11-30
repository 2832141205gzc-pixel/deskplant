using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Linq;
using System.Windows.Forms;

internal sealed class OrchardPage : Panel
{
    private static readonly GrowingSpaceStyle Theme = GrowingSpaceStyle.Orchard;
    private readonly PlantState state;
    private readonly CropArtwork artwork;
    private readonly Action<OrchardPlot> harvest, uproot, moveToDesktop;
    private readonly Font bodyFont, nameFont;
    private readonly Label summary, feedback;
    private readonly SpaceEmptyState empty;
    private readonly CheckBox automatic;
    private readonly Button pickAll;
    private readonly Panel plots;
    private readonly List<PlotTile> tiles = new List<PlotTile>();
    private readonly Timer timer = new Timer { Interval = 1000 };
    private readonly Timer animation = new Timer { Interval = 32 };
    private OrchardPlot[] plotted = new OrchardPlot[0];
    private bool syncingAuto;
    private DateTime feedbackUntil;

    internal OrchardPage(PlantState state, CropArtwork artwork, Font title, Font section, Font body, Font name, Action<OrchardPlot> harvest,
                         Action<bool> setAuto, Action<OrchardPlot> uproot, Action browseCrops, Action openOrders,
                         Action<OrchardPlot> moveToDesktop)
    {
        this.state = state;
        this.artwork = artwork;
        this.harvest = harvest;
        this.uproot = uproot;
        this.moveToDesktop = moveToDesktop;
        bodyFont = body;
        nameFont = name;
        Size = new Size(766, 610);
        Dock = DockStyle.Fill;
        BackColor = Theme.Canvas;
        var banner = new SpaceBanner("果园", "Orchard", Theme, title, body);
        Controls.Add(banner);
        summary = banner.Summary;
        GardenWindow.AddLabel(this, new Rectangle(22, 156, 260, 27), "种植地块", section, Theme.Ink);
        feedback = GardenWindow.AddLabel(this, new Rectangle(23, 183, 320, 21), "", body, Theme.Muted);
        feedback.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        feedback.AutoEllipsis = true;
        var orders = GardenWindow.MakeTonalButton(this, new Rectangle(356, 166, 114, 34), "果园订单", body, Theme);
        orders.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        orders.Click += delegate { openOrders(); };
        automatic = new CheckBox { Bounds = new Rectangle(478, 166, 133, 34), Text = "长满自动采摘", Font = body, ForeColor = Theme.Ink };
        automatic.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        Controls.Add(automatic);
        automatic.CheckedChanged += delegate { if (!syncingAuto) setAuto(automatic.Checked); };
        pickAll = GardenWindow.MakeButton(this, new Rectangle(619, 166, 127, 34), "全部采摘", name, Theme);
        pickAll.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        pickAll.Click += delegate { harvest(null); };
        empty = new SpaceEmptyState("Orchard", Theme, section, body);
        empty.SetContent("果园里还没有作物", "先在桌面种一株果蔬。结果后点「移入果园」，就可以在这里采摘。", "浏览果蔬种子");
        empty.Open += browseCrops;
        Controls.Add(empty);
        plots = new SpaceRows("Orchard", Theme, PlotLayout.RowPitch, PlotLayout.RowHeight, PlotLayout.ArtworkHeight, "果园地块");
        PlotLayout.ReflowOnResize(plots, ArrangePlots);
        Controls.Add(plots);
        timer.Tick += delegate { RefreshPlots(); };
        animation.Tick += delegate
        {
            if (!Visible) { animation.Stop(); return; }
            var playing = false;
            foreach (var tile in tiles) if (tile.RefreshAnimation()) playing = true;
            if (!playing) animation.Stop();
        };
        VisibleChanged += delegate
        {
            timer.Enabled = Visible;
            if (Visible) RefreshPlots();
            else
            {
                animation.Stop();
                foreach (var tile in tiles) tile.ResetAnimation();
            }
        };
    }

    internal void RefreshPlots()
    {
        if (Visible && !plotted.SequenceEqual(state.Plots)) BuildPlots();
        var now = DateTime.UtcNow;
        long ripe = state.Plots.Sum(plot => (long)plot.Read(now).Ripe);
        summary.Text = state.Plots.Count.ToString("N0") + " 块地    /    " + ripe.ToString("N0") + " 颗熟果可采";
        syncingAuto = true;
        automatic.Checked = state.AutoHarvestEnabled;
        syncingAuto = false;
        GardenWindow.SetActionEnabled(pickAll, ripe > 0, Theme);
        empty.Visible = state.Plots.Count == 0;
        plots.Visible = state.Plots.Count != 0;
        if (feedbackUntil <= now)
            feedback.Text = state.Plots.Count == 0 ? "成熟的果蔬可从桌面移入。" :
                state.Active == null ? "桌面空着，可以选一株作物移到桌面。" :
                ripe > 0 ? "采摘后，熟果会存入仓库。" : "果实生长中，可在地块查看成熟倒计时。";
        foreach (var tile in tiles) tile.RefreshStatus(now, state.Active == null);
    }

    internal void ShowHarvest(List<HarvestPick> picks)
    {
        if (picks.Count == 0) return;
        RefreshPlots();
        var totals = picks.GroupBy(pick => pick.Plot.Crop).Select(group => group.Key.Name + " +" + group.Sum(item => item.Quantity));
        feedback.Text = "已入库  ·  " + string.Join("  /  ", totals);
        feedbackUntil = DateTime.UtcNow.AddSeconds(5);
        if (Visible && state.MotionEnabled)
        {
            var picked = picks.ToDictionary(pick => pick.Plot);
            foreach (var tile in tiles)
            {
                HarvestPick harvest;
                if (picked.TryGetValue(tile.Plot, out harvest)) tile.Play(harvest.Picked);
            }
            animation.Start();
        }
    }

    private void BuildPlots()
    {
        plotted = state.Plots.ToArray();
        plots.SuspendLayout();
        var scroll = plots.AutoScrollPosition;
        plots.AutoScrollPosition = Point.Empty;
        while (plots.Controls.Count != 0) plots.Controls[0].Dispose();
        tiles.Clear();
        float scale = PlotLayout.DpiScale(this);
        var position = 0;
        foreach (var group in plotted.GroupBy(plot => plot.Crop).OrderBy(group => Array.IndexOf(PlantCatalog.All, group.Key)))
        {
            var plants = group.ToArray();
            for (int i = 0; i < plants.Length; i++)
            {
                var tile = new PlotTile(plants[i], position + 1, artwork, bodyFont, nameFont, scale, harvest, uproot, moveToDesktop);
                plots.Controls.Add(tile);
                tiles.Add(tile);
                position++;
            }
        }
        ArrangePlots();
        plots.ResumeLayout();
        plots.AutoScrollPosition = new Point(0, -scroll.Y);
    }

    private void ArrangePlots()
    {
        PlotLayout.Arrange(plots, tiles, PlotLayout.RowPitch, PlotLayout.RowHeight, windRows: true);
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing) { timer.Dispose(); animation.Dispose(); }
        base.Dispose(disposing);
    }

    private sealed class PlotTile : SpacePlot
    {
        private readonly CropArtwork artwork;
        private readonly PictureBox illustration;
        private readonly Label status;
        private readonly Button pick, move;
        private readonly Stopwatch effect = new Stopwatch();
        private FruitSchedule current, picked;
        internal readonly OrchardPlot Plot;

        internal PlotTile(OrchardPlot plot, int number, CropArtwork artwork, Font font, Font name, float dpi,
                          Action<OrchardPlot> harvest, Action<OrchardPlot> uproot, Action<OrchardPlot> moveToDesktop)
            : base(Theme)
        {
            Plot = plot;
            this.artwork = artwork;
            Size = PlotLayout.Bounds(dpi, 0, 0, 236, PlotLayout.RowHeight).Size;
            var title = GardenWindow.AddLabel(this, PlotLayout.Bounds(dpi, 13, 119, 113, 24), plot.Crop.Name, name, Theme.Ink);
            title.BackColor = Color.Transparent;
            title.AutoEllipsis = true;
            var remove = GardenWindow.MakeQuietButton(this, PlotLayout.Bounds(dpi, 174, 118, 49, 23), "铲除", font, Theme);
            remove.Anchor = AnchorStyles.Top | AnchorStyles.Right;
            remove.AccessibleName = "铲除" + plot.Crop.Name + "第" + number + "块地";
            remove.Click += delegate { uproot(plot); };
            illustration = new PictureBox { Bounds = PlotLayout.Bounds(dpi, 10, 3, 205, 111), TabStop = false,
                BackColor = Color.Transparent, Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right };
            illustration.Paint += PaintCrop;
            Controls.Add(illustration);
            move = GardenWindow.MakeTonalButton(this, PlotLayout.Bounds(dpi, 141, 8, 82, 26), "移到桌面", font, Theme);
            move.Anchor = AnchorStyles.Top | AnchorStyles.Right;
            move.AccessibleName = "移到桌面：" + plot.Crop.Name + "第" + number + "块地";
            move.Click += delegate { moveToDesktop(plot); };
            move.BringToFront();
            status = GardenWindow.AddLabel(this, PlotLayout.Bounds(dpi, 13, 142, 131, 35), "", font, Theme.Muted);
            status.BackColor = Color.Transparent;
            pick = GardenWindow.MakeButton(this, PlotLayout.Bounds(dpi, 152, 144, 70, 28), "采摘", font, Theme);
            pick.Anchor = AnchorStyles.Top | AnchorStyles.Right;
            pick.AccessibleName = "采摘" + plot.Crop.Name + "第" + number + "块地";
            pick.Click += delegate { harvest(plot); };
        }

        internal void RefreshStatus(DateTime now, bool desktopEmpty)
        {
            var reading = Plot.Read(now);
            if (reading.Ripe != current.Ripe || reading.NextSlot != current.NextSlot)
            {
                illustration.Invalidate();
                Invalidate();
            }
            current = reading;
            GardenWindow.SetActionEnabled(pick, current.Ripe > 0, Theme);
            GardenWindow.SetActionEnabled(move, desktopEmpty, Theme);
            status.ForeColor = current.Ripe > 0 ? Color.FromArgb(117, 76, 37) : Theme.Muted;
            var capacity = Plot.Crop.FruitCapacity;
            status.Text = current.Ripe == capacity ? "已长满 · " + capacity + "/" + capacity :
                "熟果 " + current.Ripe + "/" + capacity + "\n下一颗 " +
                TimeSpan.FromSeconds(Math.Ceiling((current.NextAt - now).TotalSeconds)).ToString(@"hh\:mm\:ss");
        }

        internal void Play(FruitSchedule harvest) { picked = harvest; effect.Restart(); illustration.Invalidate(); }

        protected override void OnPaint(PaintEventArgs e)
        {
            base.OnPaint(e);
            float scale = e.Graphics.DpiX / 96f;
            int capacity = Plot.Crop.FruitCapacity;
            e.Graphics.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
            using (var ripe = new SolidBrush(Color.FromArgb(167, 101, 32)))
            using (var unripe = new Pen(Color.FromArgb(157, 149, 124), scale))
                for (int i = 0; i < capacity; i++)
                {
                    var dot = new RectangleF(ClientSize.Width + (-68 + (i - capacity) * 8) * scale,
                        129 * scale, 5 * scale, 5 * scale);
                    if (i < current.Ripe) e.Graphics.FillEllipse(ripe, dot);
                    else e.Graphics.DrawEllipse(unripe, dot);
                }
        }

        internal void ResetAnimation() { effect.Reset(); illustration.Invalidate(); }
        internal bool RefreshAnimation()
        {
            if (!effect.IsRunning) return false;
            if (effect.ElapsedMilliseconds >= 780) effect.Reset();
            illustration.Invalidate();
            return effect.IsRunning;
        }

        private void PaintCrop(object sender, PaintEventArgs e)
        {
            double progress = effect.IsRunning ? Math.Min(1, effect.ElapsedMilliseconds / 780.0) : -1;
            artwork.DrawPlot(e.Graphics, Plot.Crop, illustration.ClientRectangle, current, picked, progress);
        }
    }
}
