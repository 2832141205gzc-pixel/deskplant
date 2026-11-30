using System;
using System.Collections.Generic;

internal sealed class PlantReminders
{
    private PlantSpecies warnedDry;
    private readonly HashSet<OrchardPlot> warnedRipe = new HashSet<OrchardPlot>();
    private OrchardPlot warnedDisplayPlot;
    private DateTime nextHarvestAlert;

    internal string Check(PlantState state, DateTime now, out bool openOrchard)
    {
        var reading = state.Read(now);
        var dry = state.WaterReminderEnabled && reading.Species != null && (!reading.Mature || state.IsDisplaying) &&
            reading.Moisture < PlantState.DryMoisture;
        var water = dry && reading.Species != warnedDry;
        warnedDry = dry ? reading.Species : null;

        var ready = new HashSet<OrchardPlot>();
        if (state.HarvestReminderEnabled && !state.AutoHarvestEnabled)
            foreach (var plot in state.Plots)
                if (plot.Read(now).Ripe > 0) ready.Add(plot);
        warnedRipe.IntersectWith(ready);
        openOrchard = ready.Count > warnedRipe.Count && now >= nextHarvestAlert;
        if (openOrchard)
        {
            warnedRipe.UnionWith(ready);
            nextHarvestAlert = now.AddMinutes(2);
        }

        var message = water ? reading.Species.Name + "的水分低于 25%，可以浇水了。" : "";
        if (openOrchard) message += (message.Length > 0 ? "\n" : "") + "果园有 " + ready.Count + " 块地可以采摘。";
        var display = state.DisplayedPlot;
        bool displayReady = state.HarvestReminderEnabled && display != null && display.Read(now).Ripe > 0;
        if (displayReady && display != warnedDisplayPlot)
            message += (message.Length > 0 ? "\n" : "") + "桌面上的" + display.Crop.Name + "有熟果可采摘。";
        warnedDisplayPlot = displayReady ? display : null;
        return message;
    }
}
