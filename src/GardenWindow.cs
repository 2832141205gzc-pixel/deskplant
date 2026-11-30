using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Linq;
using System.Collections.Generic;
using System.Windows.Forms;

internal sealed class GardenWindow : Form
{
    internal const int JournalSection = 4, ShopSection = 5, TestSection = 6;
    private static readonly Size CompactClientSize = new Size(640, 480);
    private static readonly GrowingSpaceStyle Theme = GrowingSpaceStyle.Garden;
    private static readonly Color Green = Color.FromArgb(34, 81, 63);
    private static readonly Color Muted = Color.FromArgb(81, 100, 88);
    private readonly PlantState state;
    private readonly Label count, current, overview, wordmark, titleBadge;
    private readonly SpaceEmptyState empty;
    private readonly Button archive;
    private readonly Panel fieldView, seedView, shelf, seedShelf;
    private readonly Button[] seedFilters = new Button[3];
    private readonly TextBox seedSearch;
    private readonly Label noSeeds;
    private int seedCategory;
    private readonly PlantArtwork artwork;
    private readonly Action<PlantSpecies> uprootGarden;
    private readonly PlantSpecies[] ornamentals = PlantCatalog.All.Where(plant => !plant.IsCrop).ToArray();
    private readonly List<GardenPreview> previews = new List<GardenPreview>();
    private readonly List<Button> displayButtons = new List<Button>();
    private int[] plotted = new int[0];
    private readonly Button[] seeds = new Button[PlantCatalog.All.Length];
    private readonly Panel[] pages;
    private readonly Button[] navigation;
    private int sectionIndex;
    private readonly OrchardPage orchard;
    private readonly OrchardOrdersPage orders;
    private readonly WarehousePage warehouse;
    private readonly RecyclePage recycle;
    private readonly PlantJournalPage journal;
    private readonly PlantTitlesPage titles;
    private readonly PlantAlbumPage album;
    private readonly Panel[] journalViews;
    private readonly Button[] journalTabs = new Button[3];
    private int journalTab;
    private readonly CoinShopPage shop;
    internal event Action DecorationChanged;
    internal event Action DisplayChanged;
#if DESKPLANT_TEST
    private readonly TestToolsPage testTools;
    internal event Action TestChanged;
#endif
    private readonly Timer timer = new Timer { Interval = 5000 };
    private readonly Timer motionTimer = new Timer { Interval = PlantSway.FrameInterval };
    private readonly ContextMenuStrip settingsMenu = new ContextMenuStrip();
    private readonly Font titleFont = new Font("Microsoft YaHei UI", 23, FontStyle.Bold);
    private readonly Font sectionFont = new Font("Microsoft YaHei UI", 13, FontStyle.Bold);
    private readonly Font nameFont = new Font("Microsoft YaHei UI", 10, FontStyle.Bold);
    private readonly Font bodyFont = new Font("Microsoft YaHei UI", 9);
    private readonly Image gardenBed = GrowingSpaceStyle.LoadArt("GardenBed");
    private bool released;

    internal GardenWindow(PlantState state, PlantArtwork artwork, Action archivePlant, Action<PlantSpecies> sowPlant,
                          Action<bool> changeMotion, Action<OrchardPlot> harvest, Action<bool> setAuto,
                          Action<PlantSpecies> uprootGarden, Action<OrchardPlot> uprootPlot, Action<RecycledPlant> restore,
                          CropArtwork cropArt, FruitPileArtwork fruitArt)
    {
        this.state = state;
        this.artwork = artwork;
        this.uprootGarden = uprootGarden;
#if DESKPLANT_TEST
        Text = "我的种植空间 · 测试版";
#else
        Text = "我的种植空间";
#endif
        StartPosition = FormStartPosition.Manual;
        FormBorderStyle = FormBorderStyle.Sizable;
        MinimizeBox = false;
        ShowInTaskbar = false;
        BackColor = Theme.Canvas;
        ClientSize = new Size(766, 664);
        var strip = new Panel { Bounds = new Rectangle(0, 0, 766, 54), BackColor = GrowingSpaceStyle.Navigation,
                                Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right };
        Controls.Add(strip);
        wordmark = AddLabel(strip, new Rectangle(20, 8, 102, 38), "DeskPlant", nameFont, GrowingSpaceStyle.NavigationInk);
        titleBadge = AddLabel(strip, new Rectangle(20, 27, 110, 20), "", bodyFont, GrowingSpaceStyle.NavigationSelection);
        titleBadge.AutoEllipsis = true;
        titleBadge.AccessibleName = "当前佩戴称号";
        var deck = new Panel { Bounds = new Rectangle(0, 54, 766, 610), Anchor = AnchorStyles.Top | AnchorStyles.Bottom | AnchorStyles.Left | AnchorStyles.Right };
        Controls.Add(deck);
#if DESKPLANT_TEST
        var sections = new[] { "花园", "果园", "仓库", "回收站", "图鉴", "商店", "测试工具" };
#else
        var sections = new[] { "花园", "果园", "仓库", "回收站", "图鉴", "商店" };
#endif
        pages = new Panel[sections.Length];
        navigation = new Button[sections.Length];
        for (int i = 0; i < sections.Length; i++)
        {
            var index = i;
            pages[i] = new Panel { Size = new Size(766, 610), Dock = DockStyle.Fill, BackColor = Theme.Canvas, Visible = i == 0 };
            deck.Controls.Add(pages[i]);
            var button = MakeButton(strip, new Rectangle(132 + 88 * i, 10, 82, 34), sections[i], nameFont, Theme);
            button.AccessibleRole = AccessibleRole.PageTab;
            button.Click += delegate { SelectSection(index); };
            navigation[i] = button;
        }
        strip.SizeChanged += delegate { LayoutNavigation(strip); UpdateTitleBadge(); };
        LayoutNavigation(strip);
        UpdateTitleBadge();
        UpdateNavigation();
        orchard = new OrchardPage(state, cropArt, titleFont, sectionFont, bodyFont, nameFont, harvest, setAuto, uprootPlot,
            delegate { SelectSection(0, true); FilterSeeds(2); }, delegate { ShowOrders(true); },
            plot => FinishDisplayTransfer(state.MoveOrchardToDesktop(plot, DateTime.UtcNow)));
        orders = new OrchardOrdersPage(state, fruitArt, titleFont, nameFont, bodyFont, delegate { ShowOrders(false); },
            delegate { SelectSection(ShopSection); shop.SelectStockedCrop(); }, delegate { warehouse.RefreshInventory(); });
        orders.Hide();
        warehouse = new WarehousePage(state, artwork, fruitArt, titleFont, sectionFont, nameFont, bodyFont, section =>
        {
            SelectSection(section);
            if (section == ShopSection) shop.SelectStockedCrop();
        }, delegate { ShowOrders(true); });
        recycle = new RecyclePage(state, artwork, bodyFont, nameFont, restore);
        journal = new PlantJournalPage(state, artwork, titleFont, nameFont, bodyFont);
        titles = new PlantTitlesPage(state, artwork, titleFont, nameFont, bodyFont, UpdateTitleBadge);
        album = new PlantAlbumPage(state, artwork, titleFont, nameFont, bodyFont);
        shop = new CoinShopPage(state, artwork, titleFont, nameFont, bodyFont);
        shop.Changed += delegate
        {
            warehouse.RefreshInventory();
            if (orders.Visible) orders.RefreshOrders();
            if (DecorationChanged != null) DecorationChanged();
        };
        pages[1].Controls.Add(orchard);
        pages[1].Controls.Add(orders);
        pages[2].Controls.Add(warehouse);
        pages[3].Controls.Add(recycle);
        var journalBody = new Panel { Bounds = new Rectangle(0, 48, 766, 562), Anchor = GrowingSpaceStyle.ContentAnchor };
        pages[JournalSection].Controls.Add(journalBody);
        journalViews = new Panel[] { journal, titles, album };
        var journalNames = new[] { "植物图鉴", "图鉴称号", "盆栽相册" };
        for (int i = 0; i < journalViews.Length; i++)
        {
            int index = i;
            journalViews[i].Visible = i == 0;
            journalBody.Controls.Add(journalViews[i]);
            journalTabs[i] = MakeTonalButton(pages[JournalSection], new Rectangle(20 + 103 * i, 8, 95, 33), journalNames[i], bodyFont, Theme);
            journalTabs[i].AccessibleRole = AccessibleRole.PageTab;
            journalTabs[i].Click += delegate { SelectJournalTab(index); };
            SetFilterSelected(journalTabs[i], i == 0, Theme);
        }
        pages[ShopSection].Controls.Add(shop);
#if DESKPLANT_TEST
        testTools = new TestToolsPage(state, bodyFont, nameFont, delegate { if (TestChanged != null) TestChanged(); });
        pages[TestSection].Controls.Add(testTools);
#endif
        fieldView = new Panel { Size = new Size(766, 610), Dock = DockStyle.Fill };
        seedView = new Panel { Size = new Size(766, 610), Dock = DockStyle.Fill, Visible = false };
        pages[0].Controls.Add(fieldView);
        pages[0].Controls.Add(seedView);

        var banner = new SpaceBanner("花园", "Garden", Theme, titleFont, bodyFont);
        fieldView.Controls.Add(banner);
        count = banner.Summary;
        AddLabel(fieldView, new Rectangle(22, 156, 260, 27), "我的花圃", sectionFont, Theme.Ink);
        overview = AddLabel(fieldView, new Rectangle(23, 183, 407, 21), "", bodyFont, Theme.Muted);
        overview.AutoEllipsis = true;
        overview.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        var chooseSeeds = MakeButton(fieldView, new Rectangle(649, 166, 97, 34), "选种", nameFont, Theme);
        chooseSeeds.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        chooseSeeds.Click += delegate { ShowSeeds(true); };
        var settings = MakeTonalButton(fieldView, new Rectangle(562, 166, 78, 34), "设置", bodyFont, Theme);
        settings.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        settings.AccessibleName = "花园设置";
        var dynamicItem = new ToolStripMenuItem("动态效果", null, delegate { changeMotion(true); });
        var staticItem = new ToolStripMenuItem("静态效果", null, delegate { changeMotion(false); });
        settingsMenu.Items.AddRange(new ToolStripItem[] { dynamicItem, staticItem });
        settingsMenu.Opening += delegate
        {
            dynamicItem.Checked = state.MotionEnabled;
            staticItem.Checked = !state.MotionEnabled;
        };
        settings.Click += delegate { settingsMenu.Show(settings, new Point(settings.Width, settings.Height), ToolStripDropDownDirection.BelowLeft); };
        empty = new SpaceEmptyState("Garden", Theme, sectionFont, bodyFont);
        empty.SetContent("花圃里还没有植物", "在桌面养大一株观赏植物，成熟后点「移入花园」，就能在这里看到它。", "浏览观赏植物");
        empty.Open += delegate { ShowSeeds(true); FilterSeeds(1); };
        fieldView.Controls.Add(empty);
        shelf = new SpaceRows("Garden", Theme, PlotLayout.RowPitch, PlotLayout.RowHeight, PlotLayout.ArtworkHeight, "花园地块");
        fieldView.Controls.Add(shelf);
        PlotLayout.ReflowOnResize(shelf, ArrangeGardenPlots);
        archive = MakeButton(fieldView, new Rectangle(448, 166, 105, 34), "移入花园", nameFont, Theme);
        archive.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        archive.Click += delegate { archivePlant(); };

        var seedBanner = new SpaceBanner("选择下一株", "Garden", Theme, titleFont, bodyFont);
        seedView.Controls.Add(seedBanner);
        current = seedBanner.Summary;
        var back = MakeTonalButton(seedView, new Rectangle(631, 166, 115, 34), "返回花园", bodyFont, Theme);
        back.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        back.Click += delegate { ShowSeeds(false); };
        var categories = new[] { "全部", "观赏植物", "果蔬作物" };
        for (int i = 0; i < categories.Length; i++)
        {
            int filter = i;
            seedFilters[i] = MakeTonalButton(seedView, new Rectangle(20 + i * 97, 166, 91, 34), categories[i], bodyFont, Theme);
            seedFilters[i].Click += delegate { FilterSeeds(filter); };
        }
        AddLabel(seedView, new Rectangle(319, 166, 65, 34), "搜索品种", bodyFont, Theme.Ink);
        seedSearch = new TextBox { Bounds = new Rectangle(386, 171, 216, 26), Font = nameFont,
            BackColor = Theme.Surface, ForeColor = Theme.Ink, AccessibleName = "搜索品种名称或学名", MaxLength = 80,
            Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right };
        seedView.Controls.Add(seedSearch);
        seedShelf = new Panel { Bounds = GrowingSpaceStyle.ContentBounds, AutoScroll = true, Anchor = GrowingSpaceStyle.ContentAnchor };
        seedView.Controls.Add(seedShelf);
        noSeeds = AddLabel(seedShelf, new Rectangle(0, 12, 720, 54), "未找到符合条件的品种。", bodyFont, Theme.Muted,
            ContentAlignment.MiddleCenter);
        noSeeds.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
        noSeeds.Visible = false;

        for (int i = 0; i < PlantCatalog.All.Length; i++)
        {
            var species = PlantCatalog.All[i];
            var card = new Panel { Bounds = new Rectangle(236 * (i % 3), 115 * (i / 3), 226, 104), BackColor = Theme.Surface };
            seedShelf.Controls.Add(card);
            var preview = new PictureBox { Bounds = new Rectangle(6, 12, 70, 80), TabStop = false };
            preview.Paint += delegate(object sender, PaintEventArgs e)
            {
                e.Graphics.InterpolationMode = InterpolationMode.HighQualityBicubic;
                artwork.DrawPreview(e.Graphics, species, species.FinalStage, preview.ClientRectangle);
            };
            card.Controls.Add(preview);
            AddLabel(card, new Rectangle(82, 9, 138, 24), species.Name, nameFont, Theme.Ink);
            var stages = species.StageNames.Length + " 个阶段";
            AddLabel(card, new Rectangle(82, 36, 140, 21), species.IsCrop ? stages + " · " + species.FruitCapacity + " 颗/株" :
                stages, bodyFont, Theme.Muted);
            var seed = MakeButton(card, new Rectangle(83, 67, 84, 27), "种下", bodyFont, Theme);
            seed.Click += delegate { sowPlant(species); };
            seed.AccessibleName = "种下" + species.Name;
            seeds[i] = seed;
        }
        seedSearch.TextChanged += delegate { FilterSeeds(seedCategory); };
        PlotLayout.ReflowOnResize(seedShelf, delegate { if (seedView.Visible) FilterSeeds(seedCategory, false); });

        AutoScaleDimensions = new SizeF(96, 96);
        AutoScaleMode = AutoScaleMode.Dpi;
        timer.Tick += delegate { RefreshGarden(); };
        motionTimer.Tick += delegate { RefreshPreviews(); };
        RefreshGarden();
    }

    protected override void OnLoad(EventArgs e)
    {
        base.OnLoad(e);
        SetMinimumSize(PlotLayout.DpiScale(this));
    }

    protected override void WndProc(ref Message message)
    {
        if (message.Msg == DesktopNative.DpiChanged && MinimumSize.Width != 0)
            SetMinimumSize((message.WParam.ToInt32() & 0xFFFF) / 96f);
        base.WndProc(ref message);
    }

    private void SetMinimumSize(float scale)
    {
        MinimumSize = SizeFromClientSize(PlotLayout.Bounds(scale, 0, 0, CompactClientSize.Width, CompactClientSize.Height).Size);
    }

    protected override void OnShown(EventArgs e)
    {
        base.OnShown(e);
        var screen = Screen.FromControl(Owner ?? this).WorkingArea;
        Size = new Size(Math.Min(Width, screen.Width), Math.Min(Height, screen.Height));
        Location = new Point(screen.Left + Math.Max(0, (screen.Width - Width) / 2),
                             screen.Top + Math.Max(0, (screen.Height - Height) / 2));
        timer.Start();
        RefreshGarden();
    }

    protected override bool ProcessCmdKey(ref Message message, Keys keyData)
    {
        if (sectionIndex == JournalSection && journalTab == 0 && (keyData == Keys.PageUp || keyData == Keys.PageDown) && !journal.DirectoryOpen)
        {
            journal.TurnPage(keyData == Keys.PageUp ? -1 : 1);
            return true;
        }
        if (keyData == (Keys.Control | Keys.Tab) || keyData == (Keys.Control | Keys.Shift | Keys.Tab))
        {
            int offset = (keyData & Keys.Shift) == Keys.Shift ? -1 : 1;
            SelectSection((sectionIndex + pages.Length + offset) % pages.Length);
            navigation[sectionIndex].Focus();
            return true;
        }
        if (keyData != Keys.Escape) return base.ProcessCmdKey(ref message, keyData);
        Close();
        return true;
    }

    internal void RefreshGarden()
    {
        var reading = state.Read(DateTime.UtcNow);
        var counts = ornamentals.Select(state.CountOf).ToArray();
        var total = counts.Sum(amount => (long)amount);
        if (fieldView.Visible && IsHandleCreated && !plotted.SequenceEqual(counts)) BuildGardenPlots(counts);
        var canSow = reading.Species == null;
        for (int i = 0; i < seeds.Length; i++)
        {
            SetActionEnabled(seeds[i], canSow, Theme);
        }
        foreach (var button in displayButtons) SetActionEnabled(button, canSow, Theme);
        empty.Visible = total == 0;
        shelf.Visible = total > 0;
        count.Text = total.ToString("N0") + " 株植物    /    " + counts.Count(amount => amount > 0) + " 个品种";
        archive.Visible = reading.Mature;
        archive.Text = state.TransferCaption;
        overview.Text = canSow ? "桌面空着，可以选种或移入一株成熟植物。" :
            state.IsDisplaying ? "桌面观赏  ·  " + reading.Species.Name :
            "桌面盆栽  ·  " + reading.Species.Name + "  ·  " + reading.StageName + "  " + reading.ProgressText;
        current.Text = canSow ? "花盆已就绪，选一个品种开始种植。" :
            state.IsDisplaying ? "把桌面的观赏植物移回后，可以种下一株。" : "桌面正在养" + reading.Species.Name + "，移栽或铲除后可种下一株。";
        motionTimer.Enabled = fieldView.Visible && state.MotionEnabled && total > 0;
        RefreshPreviews();
        orchard.RefreshPlots();
        if (orders.Visible) orders.RefreshOrders();
        warehouse.RefreshInventory();
        RefreshRecycle();
        if (sectionIndex == JournalSection) RefreshJournalTab();
        if (sectionIndex == ShopSection && shop.Visible) shop.RefreshShop();
#if DESKPLANT_TEST
        testTools.RefreshTools();
#endif
    }

    internal void RefreshRecycle()
    {
        var now = DateTime.UtcNow;
        int live = state.RecycleBin.Count(entry => !entry.IsExpired(now));
        navigation[3].Text = live == 0 ? "回收站" : "回收站 " + live;
        recycle.RefreshBin();
    }

    internal void SelectSection(int section, bool chooseSeed = false)
    {
        if (section < 0 || section >= pages.Length) return;
        if (sectionIndex != section)
        {
            pages[sectionIndex].Hide();
            sectionIndex = section;
            pages[sectionIndex].Show();
            UpdateNavigation();
        }
        if (section == 0) ShowSeeds(chooseSeed);
        else
        {
            if (section == 1) ShowOrders(false);
            RefreshGarden();
        }
    }

    private void ShowOrders(bool open)
    {
        if (open && sectionIndex != 1) SelectSection(1);
        orchard.Visible = !open;
        orders.Visible = open;
        if (open) orders.RefreshOrders();
    }

    internal void OpenShareCard(PlantSpecies species)
    {
        SelectJournalTab(2);
        album.SelectSpecies(species);
    }

    private void SelectJournalTab(int index)
    {
        journalViews[journalTab].Hide();
        journalTab = index;
        journalViews[journalTab].Show();
        for (int i = 0; i < journalTabs.Length; i++) SetFilterSelected(journalTabs[i], i == journalTab, Theme);
        RefreshJournalTab();
    }

    private void RefreshJournalTab()
    {
        if (journalTab == 0) journal.RefreshJournal();
        else
        {
            state.RecordGrowth(DateTime.UtcNow);
            if (journalTab == 1) titles.RefreshTitles();
            else album.RefreshAlbum();
        }
    }

    private void UpdateTitleBadge()
    {
        var title = state.EquippedTitle;
        float scale = wordmark.Parent.Height / 54f;
        wordmark.Bounds = title == null ? PlotLayout.Bounds(scale, 20, 8, 102, 38) : PlotLayout.Bounds(scale, 20, 5, 102, 24);
        titleBadge.Bounds = PlotLayout.Bounds(scale, 20, 28, 110, 20);
        titleBadge.Text = title == null ? "" : title.Name;
        titleBadge.Visible = title != null;
    }

    private void UpdateNavigation()
    {
        for (int i = 0; i < navigation.Length; i++)
        {
            var button = navigation[i];
            bool selected = i == sectionIndex;
            button.BackColor = selected ? GrowingSpaceStyle.NavigationSelection : GrowingSpaceStyle.Navigation;
            button.ForeColor = selected ? GrowingSpaceStyle.Navigation : GrowingSpaceStyle.NavigationInk;
            button.FlatAppearance.MouseOverBackColor = selected ? GrowingSpaceStyle.NavigationSelection : Color.FromArgb(49, 75, 59);
            button.FlatAppearance.MouseDownBackColor = GrowingSpaceStyle.NavigationSelection;
            button.AccessibleDescription = selected ? "当前页面" : null;
        }
    }

    private void LayoutNavigation(Panel strip)
    {
        float scale = strip.Height / 54f;
        int start = (int)(132 * scale);
        int available = Math.Min((int)(88 * navigation.Length * scale), strip.Width - start - (int)(16 * scale));
        for (int i = 0; i < navigation.Length; i++)
        {
            int left = start + i * available / navigation.Length;
            int right = start + (i + 1) * available / navigation.Length - (int)(6 * scale);
            navigation[i].SetBounds(left, (int)(10 * scale), Math.Max(1, right - left), (int)(34 * scale));
        }
    }

    private void ShowSeeds(bool open)
    {
        fieldView.Visible = !open;
        seedView.Visible = open;
        if (open)
        {
            seedSearch.Text = "";
            FilterSeeds(0);
        }
        RefreshGarden();
    }

    private void FilterSeeds(int filter, bool resetScroll = true)
    {
        seedCategory = filter;
        var query = seedSearch.Text.Trim();
        var matches = PlantCatalog.All.Select(plant =>
            (filter == 0 || (filter == 2) == plant.IsCrop) && PlantCatalog.Matches(plant, query)).ToArray();
        seedShelf.SuspendLayout();
        var cards = new List<Control>();
        for (int i = 0; i < seeds.Length; i++)
        {
            var card = seeds[i].Parent;
            card.Visible = matches[i];
            if (matches[i]) cards.Add(card);
        }
        for (int i = 0; i < seedFilters.Length; i++) SetFilterSelected(seedFilters[i], i == filter, Theme);
        noSeeds.Visible = cards.Count == 0;
        PlotLayout.Arrange(seedShelf, cards, 115, 104, 10, resetScroll: resetScroll);
        seedShelf.ResumeLayout();
    }

    private void BuildGardenPlots(int[] counts)
    {
        int scrollY = -shelf.AutoScrollPosition.Y;
        shelf.SuspendLayout();
        shelf.AutoScrollPosition = Point.Empty;
        while (shelf.Controls.Count != 0) shelf.Controls[0].Dispose();
        previews.Clear();
        displayButtons.Clear();
        plotted = counts;
        var scale = PlotLayout.DpiScale(this);
        for (int group = 0; group < ornamentals.Length; group++)
        {
            var species = ornamentals[group];
            for (int i = 0; i < counts[group]; i++)
            {
                var card = new SpacePlot(Theme) { Size = PlotLayout.Bounds(scale, 0, 0, 236, PlotLayout.RowHeight).Size };
                shelf.Controls.Add(card);
                AddLabel(card, PlotLayout.Bounds(scale, 13, 121, 151, 26), species.Name, nameFont, Theme.Ink).BackColor = Color.Transparent;
                var latin = AddLabel(card, PlotLayout.Bounds(scale, 13, 147, 123, 22), species.ScientificName, bodyFont, Theme.Muted);
                latin.BackColor = Color.Transparent;
                latin.AutoEllipsis = true;
                latin.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
                var remove = MakeQuietButton(card, PlotLayout.Bounds(scale, 171, 123, 51, 25), "铲除", bodyFont, Theme);
                remove.Anchor = AnchorStyles.Top | AnchorStyles.Right;
                remove.AccessibleName = "铲除一株" + species.Name;
                remove.Click += delegate { uprootGarden(species); };
                var move = MakeTonalButton(card, PlotLayout.Bounds(scale, 140, 147, 82, 26), "移到桌面", bodyFont, Theme);
                move.Anchor = AnchorStyles.Top | AnchorStyles.Right;
                move.AccessibleName = "移到桌面：" + species.Name;
                move.Click += delegate { FinishDisplayTransfer(state.MoveGardenToDesktop(species, DateTime.UtcNow)); };
                displayButtons.Add(move);
                var preview = new GardenPreview(state, artwork, species, gardenBed) {
                    Bounds = new Rectangle(0, (int)(8 * scale), card.Width, (int)(105 * scale)),
                    BackColor = Color.Transparent, Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right
                };
                card.Controls.Add(preview);
                previews.Add(preview);
            }
        }
        ArrangeGardenPlots();
        shelf.ResumeLayout();
        shelf.AutoScrollPosition = new Point(0, scrollY);
    }

    private void FinishDisplayTransfer(bool saved)
    {
        if (!saved)
        {
            MessageBox.Show(this, state.Active != null ? "请先腾出桌面盆位。" : "植物未移到桌面，请重试。",
                "移到桌面", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }
        if (DisplayChanged != null) DisplayChanged();
        else RefreshGarden();
    }

    private void ArrangeGardenPlots()
    {
        PlotLayout.Arrange(shelf, previews.Select(preview => preview.Parent).ToArray(),
            PlotLayout.RowPitch, PlotLayout.RowHeight, windRows: true);
    }

    internal void ShowHarvest(List<HarvestPick> picks)
    {
        orchard.ShowHarvest(picks);
        warehouse.RefreshInventory();
        if (sectionIndex == ShopSection && shop.Visible) shop.RefreshShop();
    }

    private void RefreshPreviews()
    {
        var viewport = shelf.ClientRectangle;
        foreach (var preview in previews)
            if (preview.Visible && viewport.IntersectsWith(preview.Parent.Bounds)) preview.Invalidate();
    }

    internal static Label AddLabel(Control parent, Rectangle bounds, string text, Font font, Color color,
        ContentAlignment alignment = ContentAlignment.MiddleLeft)
    {
        var label = new Label { Bounds = bounds, Text = text, Font = font, ForeColor = color, TextAlign = alignment };
        parent.Controls.Add(label);
        return label;
    }

    internal static Button MakeButton(Control parent, Rectangle bounds, string text, Font font, GrowingSpaceStyle theme = null)
    {
        Button button = theme == null ? new Button() : new SpaceButton();
        button.Bounds = bounds;
        button.Text = text;
        button.Font = font;
        button.BackColor = theme == null ? Green : theme.Action;
        button.ForeColor = Color.White;
        button.FlatStyle = FlatStyle.Flat;
        button.Cursor = Cursors.Hand;
        button.UseVisualStyleBackColor = false;
        button.FlatAppearance.BorderSize = 0;
        parent.Controls.Add(button);
        return button;
    }

    internal static void SetFilterSelected(Button button, bool selected, GrowingSpaceStyle theme)
    {
        button.BackColor = selected ? theme.Ink : theme.Surface;
        button.ForeColor = selected ? Color.White : theme.Muted;
        button.FlatAppearance.BorderSize = selected ? 0 : 1;
        button.FlatAppearance.BorderColor = theme.Edge;
        button.AccessibleDescription = selected ? "当前分类" : null;
    }

    internal static Button MakeTonalButton(Control parent, Rectangle bounds, string text, Font font, GrowingSpaceStyle theme)
    {
        var button = MakeButton(parent, bounds, text, font, theme);
        button.BackColor = theme.Edge;
        button.ForeColor = theme.Ink;
        return button;
    }

    internal static Button MakeQuietButton(Control parent, Rectangle bounds, string text, Font font, GrowingSpaceStyle theme)
    {
        var button = MakeButton(parent, bounds, text, font, theme);
        button.BackColor = theme.Surface;
        button.ForeColor = theme.Muted;
        button.FlatAppearance.MouseOverBackColor = Color.FromArgb(245, 228, 216);
        return button;
    }

    internal static void SetActionEnabled(Button button, bool enabled, GrowingSpaceStyle theme = null)
    {
        button.Enabled = enabled;
        var action = theme == null ? Green : theme.Action;
        var inactive = theme == null ? Color.FromArgb(229, 235, 225) : theme.Edge;
        button.BackColor = enabled ? action : inactive;
        button.ForeColor = enabled ? Color.White : (theme == null ? Muted : theme.Muted);
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (!disposing || released) return;
        released = true;
        timer.Dispose();
        motionTimer.Dispose();
        settingsMenu.Dispose();
        gardenBed.Dispose();
        titleFont.Dispose();
        sectionFont.Dispose();
        nameFont.Dispose();
        bodyFont.Dispose();
    }

    private sealed class GardenPreview : Control
    {
        private readonly PlantState state;
        private readonly PlantArtwork artwork;
        private readonly PlantSpecies species;
        private readonly Image bed;

        internal GardenPreview(PlantState state, PlantArtwork artwork, PlantSpecies species, Image bed)
        {
            this.state = state;
            this.artwork = artwork;
            this.species = species;
            this.bed = bed;
            SetStyle(ControlStyles.SupportsTransparentBackColor, true);
            DoubleBuffered = true;
            TabStop = false;
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            base.OnPaint(e);
            if (ClientSize.Width <= 16 || ClientSize.Height <= 4) return;
            e.Graphics.InterpolationMode = InterpolationMode.HighQualityBicubic;
            e.Graphics.PixelOffsetMode = PixelOffsetMode.HighQuality;
            e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
            var soil = new RectangleF(ClientSize.Width * .13f, ClientSize.Height * .63f, ClientSize.Width * .74f, ClientSize.Height * .34f);
            e.Graphics.DrawImage(bed, soil);
            var area = new RectangleF(ClientSize.Width * .16f, 0, ClientSize.Width * .68f, soil.Top + soil.Height * .36f);
            artwork.DrawInGround(e.Graphics, species, area, state.MotionEnabled);
        }
    }
}
