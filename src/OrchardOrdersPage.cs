using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Linq;
using System.Windows.Forms;

internal sealed class OrchardOrdersPage : Panel
{
    private static readonly GrowingSpaceStyle Theme = GrowingSpaceStyle.Orchard;
    private readonly PlantState state;
    private readonly Label balance, feedback;
    private readonly Panel list;
    private readonly OrderCard[] cards;

    internal OrchardOrdersPage(PlantState state, FruitPileArtwork artwork, Font title, Font name, Font body,
        Action back, Action sell, Action delivered)
    {
        this.state = state;
        Size = new Size(766, 610);
        Dock = DockStyle.Fill;
        BackColor = Theme.Canvas;
        var banner = new SpaceBanner("果园订单", "Orchard", Theme, title, body);
        banner.Height = 110;
        banner.Summary.Text = "订单可随时交付，果实从仓库扣除。";
        Controls.Add(banner);
        balance = GardenWindow.AddLabel(banner, new Rectangle(440, 20, 269, 30), "", name, Theme.Surface, ContentAlignment.MiddleRight);
        balance.BackColor = Color.Transparent;
        balance.Anchor = AnchorStyles.Top | AnchorStyles.Right;

        GardenWindow.AddLabel(this, new Rectangle(20, 137, 129, 35), "果园订单", name, Theme.Ink);
        var backButton = GardenWindow.MakeTonalButton(this, new Rectangle(562, 137, 88, 34), "返回果园", body, Theme);
        var sellButton = GardenWindow.MakeTonalButton(this, new Rectangle(658, 137, 88, 34), "出售果实", body, Theme);
        backButton.Anchor = sellButton.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        backButton.Click += delegate { back(); };
        sellButton.Click += delegate { sell(); };

        list = new Panel { Bounds = new Rectangle(20, 184, 726, 363), AutoScroll = true, Anchor = GrowingSpaceStyle.ContentAnchor };
        Controls.Add(list);
        feedback = GardenWindow.AddLabel(this, new Rectangle(20, 557, 726, 34), "", body, Theme.Ink);
        feedback.Anchor = AnchorStyles.Bottom | AnchorStyles.Left | AnchorStyles.Right;
        feedback.AutoEllipsis = true;
        cards = OrchardOrder.All.Select(order => new OrderCard(order, artwork, name, body, delegate
        {
            var ok = state.Deliver(order);
            feedback.Text = ok ? order.Name + "已交付，获得 " + order.Reward + " 金币。" : "订单未交付，请检查库存后重试。";
            RefreshOrders();
            if (ok) delivered();
        })).ToArray();
        list.Controls.AddRange(cards);
        PlotLayout.ReflowOnResize(list, Arrange);
        Arrange();
    }

    private void Arrange()
    {
        var scale = PlotLayout.DpiScale(list);
        var height = (int)(306 * scale);
        int width = list.Width - (list.Height < height ? PlotLayout.ScrollbarWidth(list) : 0);
        int gap = (int)(16 * scale);
        int oldScroll = -list.AutoScrollPosition.Y;
        list.SuspendLayout();
        list.AutoScrollPosition = Point.Empty;
        int itemWidth = (width - gap) / 2;
        cards[0].SetBounds(0, 0, itemWidth, height);
        cards[1].SetBounds(itemWidth + gap, 0, width - itemWidth - gap, height);
        list.AutoScrollMinSize = new Size(0, height);
        list.ResumeLayout(false);
        list.PerformLayout();
        list.AutoScrollPosition = new Point(0, oldScroll);
    }

    internal void RefreshOrders()
    {
        ExpansionUi.SetBalance(balance, state.Coins);
        foreach (var card in cards) card.RefreshOrder(state);
    }

    private sealed class OrderCard : ExpansionPanel
    {
        private readonly OrchardOrder order;
        private readonly Label status;
        private readonly Label[] stock;
        private readonly Button deliver;

        internal OrderCard(OrchardOrder order, FruitPileArtwork artwork, Font name, Font body, Action submit) : base(Theme)
        {
            this.order = order;
            Size = new Size(355, 306);
            GardenWindow.AddLabel(this, new Rectangle(16, 15, 175, 31), order.Name, name, Theme.Ink);
            status = GardenWindow.AddLabel(this, new Rectangle(239, 15, 99, 31), "", body, Theme.Action, ContentAlignment.MiddleRight);
            status.Anchor = AnchorStyles.Top | AnchorStyles.Right;
            GardenWindow.AddLabel(this, new Rectangle(16, 50, 194, 23), string.Join("和", order.Items.Select(entry => entry.Key.Name)), body, Theme.Muted);
            stock = new Label[order.Items.Length];
            for (int i = 0; i < order.Items.Length; i++)
            {
                var entry = order.Items[i];
                int y = 85 + 59 * i;
                var icon = new PictureBox { Bounds = new Rectangle(16, y, 42, 42), BackColor = Theme.Canvas, TabStop = false };
                icon.Paint += delegate(object sender, PaintEventArgs e)
                {
                    e.Graphics.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    artwork.DrawSingle(e.Graphics, entry.Key, icon.ClientRectangle, false);
                };
                Controls.Add(icon);
                GardenWindow.AddLabel(this, new Rectangle(68, y, 105, 22), entry.Key.Name, name, Theme.Ink);
                stock[i] = GardenWindow.AddLabel(this, new Rectangle(68, y + 21, 141, 20), "", body, Theme.Muted);
                stock[i].AutoEllipsis = true;
                var need = GardenWindow.AddLabel(this, new Rectangle(229, y + 9, 109, 21), "需要 " + entry.Value + " 个", body,
                    Theme.Ink, ContentAlignment.MiddleRight);
                need.Anchor = AnchorStyles.Top | AnchorStyles.Right;
            }

            var divider = new Panel { Bounds = new Rectangle(16, 201, 323, 1), BackColor = Theme.Edge,
                Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right };
            Controls.Add(divider);
            GardenWindow.AddLabel(this, new Rectangle(16, 210, 118, 33), order.Reward + " 金币", name, Theme.Ink);
            var bonus = GardenWindow.AddLabel(this, new Rectangle(152, 213, 186, 26), "比直接出售多 " + order.Bonus + " 金币", body, Theme.Muted,
                ContentAlignment.MiddleRight);
            bonus.Anchor = AnchorStyles.Top | AnchorStyles.Right;
            deliver = GardenWindow.MakeButton(this, new Rectangle(16, 255, 323, 34), "交付订单", name, Theme);
            deliver.Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right;
            deliver.AccessibleName = "交付" + order.Name;
            deliver.Click += delegate { submit(); };
        }

        internal void RefreshOrder(PlantState state)
        {
            bool done = state.OrderDelivered(order), available = state.CanDeliver(order);
            bool stocked = order.Items.All(item => state.FruitOf(item.Key) >= item.Value);
            status.Text = done ? "已交付" : available ? "可交付" : stocked ? "余额已达上限" : "待收齐";
            deliver.Text = done ? "已入账 " + order.Reward + " 金币" : available ? "交付订单" : stocked ? "余额已达上限" : "库存不足";
            GardenWindow.SetActionEnabled(deliver, available, Theme);
            for (int i = 0; i < stock.Length; i++)
                stock[i].Text = "仓库有 " + state.FruitOf(order.Items[i].Key).ToString("N0") + " 个";
        }
    }
}
