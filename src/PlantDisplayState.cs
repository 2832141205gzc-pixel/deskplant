using System;
using System.Globalization;

internal sealed partial class PlantState
{
    internal const int DisplayCoinMinutes = 30, DisplayCoinLimit = 6;
    internal bool IsDisplaying { get; private set; }
    internal OrchardPlot DisplayedPlot { get; private set; }
    private int displayPlotIndex;
    private double displayCoinProgress;

    internal string TransferCaption
    {
        get { return (IsDisplaying ? "移回" : "移入") + (Active != null && Active.IsCrop ? "果园" : "花园"); }
    }

    internal bool MoveGardenToDesktop(PlantSpecies species, DateTime now)
    {
        if (Active != null || species == null || species.IsCrop) return false;
        int count = CountOf(species);
        if (count == 0) return false;
        return SaveTransfer(delegate
        {
            if (count == 1) garden.Remove(species);
            else garden[species] = count - 1;
            StartDisplay(species, now);
        });
    }

    internal bool MoveOrchardToDesktop(OrchardPlot plot, DateTime now)
    {
        if (Active != null || plot == null) return false;
        int index = orchard.IndexOf(plot);
        if (index < 0) return false;
        return SaveTransfer(delegate
        {
            orchard.RemoveAt(index);
            StartDisplay(plot.Crop, now);
            DisplayedPlot = plot;
            displayPlotIndex = index;
        });
    }

    private void StartDisplay(PlantSpecies species, DateTime now)
    {
        Active = species;
        IsDisplaying = true;
        DisplayedPlot = null;
        displayPlotIndex = 0;
        displayCoinProgress = 0;
        moisture = StartingMoisture;
        growthHours = HoursToMaturity;
        measuredAt = now;
        activeAlbumId = null;
        activePlantedAt = null;
    }

    private bool ReturnDisplayedPlant(DateTime now)
    {
        var species = Active;
        var plot = DisplayedPlot;
        int count = CountOf(species);
        if (plot == null && count == int.MaxValue) return false;
        return SaveTransfer(delegate
        {
            if (plot != null)
            {
                var schedule = plot.Read(now);
                // Scheduled desktop fruit stays on the plant. Orchard auto-harvest resumes from the return.
                if (AutoHarvestEnabled && schedule.Ripe == species.FruitCapacity)
                    orchard.Insert(Math.Min(displayPlotIndex, orchard.Count),
                        new OrchardPlot(species, new FruitSchedule(schedule.Ripe, schedule.NextSlot, now)));
                else
                    orchard.Insert(Math.Min(displayPlotIndex, orchard.Count), plot);
            }
            else
            {
                garden[species] = count + 1;
                Coins += Math.Min(long.MaxValue - Coins, DisplayCoins(now));
            }
            Active = null;
            IsDisplaying = false;
            DisplayedPlot = null;
            displayPlotIndex = 0;
            displayCoinProgress = 0;
        });
    }

    private double DisplayProgress(DateTime now)
    {
        if (!IsDisplaying || DisplayedPlot != null) return 0;
        var wetHours = Math.Min(ElapsedHours(now), Math.Max(0, (moisture - DryMoisture) / MoistureLossPerHour));
        return Math.Min(DisplayCoinLimit, displayCoinProgress + wetHours * (60.0 / DisplayCoinMinutes));
    }

    internal int DisplayCoins(DateTime now) { return (int)DisplayProgress(now); }

    internal int? CollectDisplayCoins(DateTime now)
    {
        var progress = DisplayProgress(now);
        var payout = (int)Math.Min(long.MaxValue - Coins, (long)progress);
        if (payout == 0) return 0;
        var reading = Read(now);
        return SaveDisplayCare(now, reading.Moisture, progress - payout, payout) ? payout : (int?)null;
    }

    private bool SaveDisplayCare(DateTime now, double water, double progress, int payout)
    {
        var oldWater = moisture;
        var oldProgress = displayCoinProgress;
        var oldTime = measuredAt;
        moisture = water;
        displayCoinProgress = progress;
        if (now > measuredAt) measuredAt = now;
        Coins += payout;
        if (Save()) return true;
        moisture = oldWater;
        displayCoinProgress = oldProgress;
        measuredAt = oldTime;
        Coins -= payout;
        return false;
    }

    private bool ReadDisplayField(string key, string value, DateTime now)
    {
        if (key == "display-garden")
        {
            double progress;
            if (Active != null && !Active.IsCrop && TryReadNumber(value, out progress))
            {
                IsDisplaying = true;
                displayCoinProgress = Math.Max(0, Math.Min(DisplayCoinLimit, progress));
                growthHours = HoursToMaturity;
            }
        }
        else if (key == "display-orchard")
        {
            var parts = value.Split(new[] { ',' }, 2);
            int index;
            if (Active != null && Active.IsCrop && parts.Length == 2 &&
                int.TryParse(parts[0], NumberStyles.None, DataCulture, out index) && parts[1].Split(',').Length == 4)
            {
                var plot = ReadPlot(parts[1], now);
                if (plot != null && plot.Crop == Active)
                {
                    IsDisplaying = true;
                    DisplayedPlot = plot;
                    displayPlotIndex = index;
                    growthHours = HoursToMaturity;
                }
            }
        }
        else return false;
        return true;
    }
}
