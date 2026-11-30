using System;
using System.Collections.Generic;
using System.Drawing;
using System.Windows.Forms;

internal static class PlotLayout
{
    internal const int RowPitch = 189, RowHeight = 181, ArtworkHeight = 116;

    internal static float DpiScale(Control control)
    {
        return control.IsHandleCreated ? Math.Max(96, DesktopNative.GetDpiForWindow(control.Handle)) / 96f : 1f;
    }

    internal static int ScrollbarWidth(Control control)
    {
        const int verticalScrollbar = 2;
        return control.IsHandleCreated ? DesktopNative.GetSystemMetricsForDpi(verticalScrollbar,
            Math.Max(96, DesktopNative.GetDpiForWindow(control.Handle))) : SystemInformation.VerticalScrollBarWidth;
    }

    internal static void ReflowOnResize(Control control, Action reflow)
    {
        bool scheduled = false;
        EventHandler schedule = delegate
        {
            if (scheduled || !control.IsHandleCreated || control.IsDisposed) return;
            scheduled = true;
            control.BeginInvoke((MethodInvoker)delegate
            {
                scheduled = false;
                if (!control.IsDisposed) reflow();
            });
        };
        control.SizeChanged += schedule;
        control.HandleCreated += schedule;
    }

    internal static void Arrange<T>(Panel shelf, IReadOnlyList<T> cards, int pitch, int height, int gapWidth = 0,
                                    bool windRows = false, bool resetScroll = false) where T : Control
    {
        float scale = DpiScale(shelf);
        int gap = (int)(gapWidth * scale);
        int scrollbar = ScrollbarWidth(shelf);
        int columns = Math.Max(1, (shelf.Width - scrollbar + gap) / ((int)(225 * scale) + gap));
        int rows = (cards.Count + columns - 1) / columns;
        int totalHeight = rows == 0 ? 0 : (int)(((rows - 1) * pitch + height) * scale);
        int width = Math.Max(1, shelf.Width - (totalHeight > shelf.Height ? scrollbar : 0));
        int scrollY = resetScroll ? 0 : -shelf.AutoScrollPosition.Y;

        shelf.SuspendLayout();
        shelf.AutoScrollPosition = Point.Empty;
        for (int i = 0; i < cards.Count; i++)
        {
            int row = i / columns, column = i % columns;
            // Keep neighboring plots adjacent as the grid wraps.
            if (windRows && row % 2 != 0) column = columns - 1 - column;
            int left = (width + gap) * column / columns;
            int right = (width + gap) * (column + 1) / columns - gap;
            cards[i].SetBounds(left, (int)(row * pitch * scale), right - left, (int)(height * scale));
        }
        shelf.AutoScrollMinSize = new Size(0, totalHeight);
        shelf.ResumeLayout(false);
        shelf.PerformLayout();
        shelf.AutoScrollPosition = new Point(0, scrollY);
        shelf.Invalidate(true);
    }

    internal static Rectangle Bounds(float scale, int x, int y, int width, int height)
    {
        return new Rectangle((int)(x * scale), (int)(y * scale), (int)(width * scale), (int)(height * scale));
    }
}
