using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Linq;
using System.Windows.Forms;

internal sealed class WarehousePage : Panel
{
    private static readonly GrowingSpaceStyle Theme = GrowingSpaceStyle.Warehouse;
    private readonly PlantState state;
    private readonly PlantArtwork plantArt;
    private readonly FruitPileArtwork fruitArt;
    private readonly Font nameFont, bodyFont, quantityFont;
    private readonly Label summary;
    private readonly Button fruitTab, plantTab;
    private readonly Panel inventory;
    private readonly SpaceEmptyState empty;
    private readonly List<InventoryTile> tiles = new List<InventoryTile>();
    private bool showPlants, displayedPlants;

    internal WarehousePage(PlantState state, PlantArtwork plantArt, FruitPileArtwork fruitArt, Font title, Font section,
                           Font name, Font body, Action<int> navigate, Action openOrders)
    {
        this.state = state;
        this.plantArt = plantArt;
        this.fruitArt = fruitArt;
        nameFont = name;
        bodyFont = body;
        quantityFont = section;
        Size = new Size(766, 610);
        Dock = DockStyle.Fill;
        BackColor = Theme.Canvas;
        DoubleBuffered = true;
        var banner = new SpaceBanner("仓库", "Warehouse", Theme, title, body);
        Controls.Add(banner);
        summary = banner.Summary;
        fruitTab = GardenWindow.MakeButton(this, new Rectangle(20, 166, 104, 34), "果实库存", name, Theme);
        plantTab = GardenWindow.MakeButton(this, new Rectangle(132, 166, 118, 34), "种出的植物", name, Theme);
        fruitTab.Click += delegate { SelectShelf(false); };
        plantTab.Click += delegate { SelectShelf(true); };
        var market = GardenWindow.MakeButton(this, new Rectangle(598, 166, 148, 34), "出售果实换金币", name, Theme);
        market.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        market.Click += delegate { navigate(GardenWindow.ShopSection); };
        var orders = GardenWindow.MakeTonalButton(this, new Rectangle(478, 166, 112, 34), "果园订单", body, Theme);
        orders.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        orders.Click += delegate { openOrders(); };

        inventory = new SpaceRows("Warehouse", Theme, PlotLayout.RowPitch, PlotLayout.RowHeight, PlotLayout.ArtworkHeight, "仓库库存", true);
        PlotLayout.ReflowOnResize(inventory, ArrangeShelf);
        Controls.Add(inventory);
        empty = new SpaceEmptyState("Warehouse", Theme, section, body);
        empty.Open += delegate { navigate(showPlants ? 0 : 1); };
        Controls.Add(empty);
        SelectShelf(false);
    }

    private void SelectShelf(bool plants)
    {
        showPlants = plants;
        GardenWindow.SetFilterSelected(fruitTab, !plants, Theme);
        GardenWindow.SetFilterSelected(plantTab, plants, Theme);
        if (plants)
            empty.SetContent("还没有收纳的植物", "观赏植物移入花园、果蔬移入果园后，这里会按品种汇总株数。", "查看花园");
        else
            empty.SetContent("果实架还是空的", "在果园采摘熟果后，就可以在这里查看数量，或把果实卖成金币。", "去果园采摘");
        RefreshInventory();
    }

    internal void RefreshInventory()
    {
        if (!Visible || !IsHandleCreated) return;
        var orchardCounts = state.Plots.GroupBy(plot => plot.Crop).ToDictionary(group => group.Key, group => group.LongCount());
        var amounts = new Dictionary<PlantSpecies, long>();
        decimal fruitTotal = 0;
        long plantTotal = 0;
        foreach (var species in PlantCatalog.All)
        {
            long plants;
            if (!orchardCounts.TryGetValue(species, out plants)) plants = 0;
            if (!species.IsCrop) plants = state.CountOf(species);
            long fruits = state.FruitOf(species);
            fruitTotal += fruits;
            plantTotal += plants;
            long amount = showPlants ? plants : fruits;
            if (amount > 0) amounts.Add(species, amount);
        }
        summary.Text = fruitTotal.ToString("N0") + " 个果实    /    " + plantTotal.ToString("N0") + " 株植物";
        var stocked = PlantCatalog.All.Where(amounts.ContainsKey).ToArray();
        if (displayedPlants != showPlants || !tiles.Select(tile => tile.Species).SequenceEqual(stocked))
            BuildShelf(stocked);
        foreach (var tile in tiles) tile.SetQuantity(amounts[tile.Species]);
        inventory.Visible = stocked.Length != 0;
        empty.Visible = stocked.Length == 0;
    }

    private void BuildShelf(PlantSpecies[] stocked)
    {
        var scrollY = displayedPlants == showPlants ? -inventory.AutoScrollPosition.Y : 0;
        displayedPlants = showPlants;
        inventory.SuspendLayout();
        inventory.AutoScrollPosition = Point.Empty;
        foreach (var tile in tiles) tile.Dispose();
        tiles.Clear();
        float dpi = PlotLayout.DpiScale(this);
        for (int i = 0; i < stocked.Length; i++)
        {
            var tile = new InventoryTile(stocked[i], showPlants, plantArt, fruitArt, quantityFont, nameFont, bodyFont, dpi);
            inventory.Controls.Add(tile);
            tiles.Add(tile);
        }
        ArrangeShelf();
        inventory.ResumeLayout();
        inventory.AutoScrollPosition = new Point(0, scrollY);
    }

    private void ArrangeShelf()
    {
        PlotLayout.Arrange(inventory, tiles, PlotLayout.RowPitch, PlotLayout.RowHeight);
    }

    private sealed class InventoryTile : SpacePlot
    {
        internal readonly PlantSpecies Species;
        private readonly bool plant;
        private readonly PlantArtwork plantArt;
        private readonly FruitPileArtwork fruitArt;
        private readonly Font large, body;
        private readonly Label amountLabel, noteLabel;
        private readonly PictureBox illustration;
        private readonly float scale;
        private long amount;

        internal InventoryTile(PlantSpecies species, bool plant, PlantArtwork plantArt, FruitPileArtwork fruitArt,
                               Font large, Font name, Font body, float scale) : base(Theme)
        {
            Species = species;
            this.plant = plant;
            this.plantArt = plantArt;
            this.fruitArt = fruitArt;
            this.large = large;
            this.body = body;
            this.scale = scale;
            Size = PlotLayout.Bounds(scale, 0, 0, 236, PlotLayout.RowHeight).Size;
            illustration = new PictureBox { Bounds = PlotLayout.Bounds(scale, 14, 4, 201, 104),
                BackColor = Color.Transparent, Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right, TabStop = false };
            illustration.Paint += PaintIllustration;
            Controls.Add(illustration);
            GardenWindow.AddLabel(this, PlotLayout.Bounds(scale, 15, 119, 112, 24), species.Name, name, Theme.Ink).BackColor = Color.Transparent;
            string note = plant ? (species.IsCrop ? "果园地块" : "花园花圃") : "每个 " + PlantState.FruitValue(species) + " 金币";
            noteLabel = GardenWindow.AddLabel(this, PlotLayout.Bounds(scale, 15, 146, 100, 24), note, body, Theme.Muted);
            noteLabel.BackColor = Color.Transparent;
            amountLabel = GardenWindow.AddLabel(this, PlotLayout.Bounds(scale, 120, 119, 106, 24), "", large, Theme.Action, ContentAlignment.MiddleRight);
            amountLabel.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
            amountLabel.BackColor = Color.Transparent;
        }

        internal void SetQuantity(long quantity)
        {
            if (amount == quantity) return;
            amount = quantity;
            string text = amount.ToString("N0") + (plant ? " 株" : " 个");
            bool longCount = text.Length > 10;
            amountLabel.Font = longCount ? body : large;
            var amountBounds = PlotLayout.Bounds(scale, longCount ? 15 : 120, longCount ? 146 : 119, 0, 24);
            amountBounds.Width = ClientSize.Width - amountBounds.Left - (int)(14 * scale);
            amountLabel.Bounds = amountBounds;
            amountLabel.TextAlign = longCount ? ContentAlignment.MiddleLeft : ContentAlignment.MiddleRight;
            amountLabel.Text = text;
            noteLabel.Location = PlotLayout.Bounds(scale, longCount ? 116 : 15, longCount ? 119 : 146, 0, 0).Location;
            noteLabel.TextAlign = longCount ? ContentAlignment.MiddleRight : ContentAlignment.MiddleLeft;
            illustration.Invalidate();
        }

        private void PaintIllustration(object sender, PaintEventArgs e)
        {
            var g = e.Graphics;
            float scale = g.DpiX / 96f;
            g.ScaleTransform(scale, scale);
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            float width = illustration.ClientSize.Width / scale;
            using (var shadow = new SolidBrush(Color.FromArgb(65, 53, 32, 16)))
                g.FillEllipse(shadow, width * .28f, 91, width * .44f, 9);
            if (plant) plantArt.DrawPreview(g, Species, Species.FinalStage, new RectangleF(12, 3, width - 24, 95));
            else fruitArt.Draw(g, Species, amount, new RectangleF(9, 6, width - 18, 97));
        }
    }
}
