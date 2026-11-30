using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;

internal sealed class OrchardOrder
{
    internal readonly string Id, Name;
    internal readonly KeyValuePair<PlantSpecies, int>[] Items;
    internal readonly int Reward, Bonus;

    private OrchardOrder(string id, string name, string first, int count, string second, int otherCount)
    {
        Id = id;
        Name = name;
        Items = new[] {
            new KeyValuePair<PlantSpecies, int>(PlantCatalog.Find(first), count),
            new KeyValuePair<PlantSpecies, int>(PlantCatalog.Find(second), otherCount)
        };
        Bonus = 10;
        Reward = Items.Sum(item => PlantState.FruitValue(item.Key) * item.Value) + Bonus;
    }

    internal static readonly OrchardOrder[] All = {
        new OrchardOrder("berry-basket", "莓果篮", "strawberry", 6, "blueberry", 4),
        new OrchardOrder("citrus-basket", "果香拼篮", "lemon", 5, "fig", 3)
    };
}

internal sealed class PlantTitle
{
    internal readonly string Id, Collection, Name;
    internal readonly PlantSpecies[] Plants;

    private PlantTitle(string id, string collection, string name, params string[] plants)
    {
        Id = id;
        Collection = collection;
        Name = name;
        Plants = plants.Select(PlantCatalog.Find).ToArray();
    }

    internal static readonly PlantTitle[] All = {
        new PlantTitle("herbs", "窗台香草", "香草园丁", "lavender", "basil", "rosemary"),
        new PlantTitle("evergreen", "桌边常绿", "常绿守护者", "jade", "snake", "aloe")
    };

    internal static PlantTitle Find(string id) { return Array.Find(All, title => title.Id == id); }
}

internal sealed class PlantAlbumEntry
{
    internal readonly string Id;
    internal readonly PlantSpecies Species;
    internal readonly DateTime? PlantedAt, MaturedAt;
    internal string Nickname;
    internal string Reflection = "";
    internal bool PineCard;
    internal bool IsExample { get { return Id == "example"; } }

    internal PlantAlbumEntry(string id, PlantSpecies species, DateTime? planted, DateTime? matured, string name = "")
    {
        Id = id;
        Species = species;
        PlantedAt = planted;
        MaturedAt = matured;
        Nickname = name;
    }

    internal string Title { get { return Nickname.Length == 0 ? Species.Name : Nickname; } }

    public override string ToString()
    {
        if (IsExample) return "示例 · " + Species.Name;
        var label = Nickname.Length == 0 ? Species.Name : Nickname + " · " + Species.Name;
        return label + (MaturedAt.HasValue ? " · " + MaturedAt.Value.ToLocalTime().ToString("yyyy.MM.dd") : " · 旧存档");
    }
}

internal sealed partial class PlantState
{
    private readonly HashSet<string> deliveredOrders = new HashSet<string>(StringComparer.Ordinal);
    private readonly HashSet<PlantTitle> unlockedTitles = new HashSet<PlantTitle>();
    private PlantTitle equippedTitle;
    private bool migratedTitleRewards;
    private readonly List<PlantAlbumEntry> album = new List<PlantAlbumEntry>();
    private string activeAlbumId;
    private DateTime? activePlantedAt;

    internal bool OrderDelivered(OrchardOrder order) { return deliveredOrders.Contains(order.Id); }

    internal bool CanDeliver(OrchardOrder order)
    {
        return !OrderDelivered(order) && Coins <= long.MaxValue - order.Reward &&
               order.Items.All(item => FruitOf(item.Key) >= item.Value);
    }

    internal bool Deliver(OrchardOrder order)
    {
        if (!CanDeliver(order)) return false;
        foreach (var item in order.Items)
        {
            long rest = FruitOf(item.Key) - item.Value;
            if (rest == 0) fruit.Remove(item.Key);
            else fruit[item.Key] = rest;
        }
        Coins += order.Reward;
        deliveredOrders.Add(order.Id);
        if (Save()) return true;
        deliveredOrders.Remove(order.Id);
        Coins -= order.Reward;
        foreach (var item in order.Items) fruit[item.Key] = FruitOf(item.Key) + item.Value;
        return false;
    }

    internal bool IsMatureInJournal(PlantSpecies species) { return JournalStage(species) >= species.FinalStage; }
    internal bool IsTitleUnlocked(PlantTitle title) { return unlockedTitles.Contains(title); }

    internal PlantTitle EquippedTitle
    {
        get { return IsTitleUnlocked(equippedTitle) ? equippedTitle : null; }
    }

    internal bool UnlockTitle(PlantTitle title)
    {
        if (title == null || IsTitleUnlocked(title) || !title.Plants.All(IsMatureInJournal)) return false;
        unlockedTitles.Add(title);
        if (Save()) return true;
        unlockedTitles.Remove(title);
        return false;
    }

    internal bool EquipTitle(PlantTitle title)
    {
        if (title != null && !IsTitleUnlocked(title)) return false;
        var previous = equippedTitle;
        if (previous == title) return true;
        equippedTitle = title;
        if (Save()) return true;
        equippedTitle = previous;
        return false;
    }

    private void StartAlbumRecord(DateTime now)
    {
        activeAlbumId = Guid.NewGuid().ToString("N");
        activePlantedAt = now;
    }

    private PlantAlbumEntry MatureAlbumEntry(DateTime now)
    {
        if (Active == null || IsDisplaying || !Read(now).Mature) return null;
        if (activeAlbumId == null)
            return album.Any(entry => entry.Species == Active) ? null : LegacyAlbumEntry(Active);
        if (album.Any(entry => entry.Id == activeAlbumId)) return null;

        long low = measuredAt.Ticks, high = Math.Max(low, now.Ticks);
        // Growth remains monotonic between waterings, so this also finds the maturity time reached offline.
        while (low < high)
        {
            long middle = low + (high - low) / 2;
            if (Read(new DateTime(middle, DateTimeKind.Utc)).Mature) high = middle;
            else low = middle + 1;
        }
        return new PlantAlbumEntry(activeAlbumId, Active, activePlantedAt, new DateTime(low, DateTimeKind.Utc));
    }

    internal IEnumerable<PlantAlbumEntry> AlbumEntries()
    {
        var recorded = new HashSet<PlantSpecies>(album.Select(entry => entry.Species));
        return album.OrderByDescending(entry => entry.MaturedAt).Concat(
            PlantCatalog.All.Where(plant => !recorded.Contains(plant) && IsMatureInJournal(plant))
                .Select(LegacyAlbumEntry));
    }

    private static PlantAlbumEntry LegacyAlbumEntry(PlantSpecies plant)
    {
        return new PlantAlbumEntry("legacy-" + plant.Id, plant, null, null);
    }

    private bool RecoverAlbum(DateTime now)
    {
        var recorded = new HashSet<PlantSpecies>(album.Select(entry => entry.Species));
        var missing = PlantCatalog.All.Where(plant => !recorded.Contains(plant) && IsMatureInJournal(plant) &&
            (plant != Active || activeAlbumId == null)).Select(LegacyAlbumEntry).ToArray();
        var activeEntry = MatureAlbumEntry(now);
        album.AddRange(missing);
        if (activeEntry != null && !album.Any(entry => entry.Id == activeEntry.Id)) album.Add(activeEntry);
        return missing.Length > 0 || activeEntry != null;
    }

    internal bool SaveAlbumCard(PlantAlbumEntry entry, string nickname, string reflection, bool pine)
    {
        if (entry == null) return false;
        nickname = CardText(nickname, 24);
        reflection = CardText(reflection, 60);
        var current = album.Find(item => item.Id == entry.Id);
        if (current == null && (entry.Id != "legacy-" + entry.Species.Id || !IsMatureInJournal(entry.Species))) return false;
        bool added = current == null;
        current = current ?? entry;
        string previous = current.Nickname, previousReflection = current.Reflection;
        bool previousPine = current.PineCard;
        if (previous == nickname && previousReflection == reflection && previousPine == pine) return true;
        if (added) album.Add(current);
        current.Nickname = nickname;
        current.Reflection = reflection;
        current.PineCard = pine;
        if (Save()) return true;
        current.Nickname = previous;
        current.Reflection = previousReflection;
        current.PineCard = previousPine;
        if (added) album.Remove(current);
        return false;
    }

    internal static string CardText(string text, int limit)
    {
        text = (text ?? "").Replace("\r", " ").Replace("\n", " ").Trim();
        var elements = StringInfo.ParseCombiningCharacters(text);
        return elements.Length <= limit ? text : text.Substring(0, elements[limit]);
    }

    private static DateTime? ReadAlbumDate(string text)
    {
        long ticks;
        return long.TryParse(text, NumberStyles.None, DataCulture, out ticks) && ticks > 0 && ticks <= DateTime.MaxValue.Ticks
            ? new DateTime(ticks, DateTimeKind.Utc) : (DateTime?)null;
    }

    private static string WriteAlbumDate(DateTime? date) { return (date.HasValue ? date.Value.Ticks : 0).ToString(DataCulture); }

    private bool ReadExpansionField(string key, string value)
    {
        if (key == "delivered-orders")
            foreach (var order in OrchardOrder.All.Where(order => value.Split(',').Contains(order.Id))) deliveredOrders.Add(order.Id);
        else if (key == "unlocked-titles" || key == "claimed-rewards")
        {
            foreach (var id in value.Split(','))
            {
                var title = PlantTitle.Find(id);
                if (title != null) unlockedTitles.Add(title);
            }
            migratedTitleRewards |= key == "claimed-rewards";
        }
        else if (key == "equipped-title") equippedTitle = PlantTitle.Find(value);
        else if (key == "active-album")
        {
            var parts = value.Split(',');
            Guid id;
            if (parts.Length == 2 && Guid.TryParseExact(parts[0], "N", out id))
            {
                activeAlbumId = id.ToString("N");
                activePlantedAt = ReadAlbumDate(parts[1]);
            }
        }
        else if (key == "album")
        {
            var parts = value.Split(',');
            if (parts.Length != 5 || album.Any(entry => entry.Id == parts[0])) return true;
            var species = PlantCatalog.Find(parts[1]);
            var planted = ReadAlbumDate(parts[2]);
            var matured = ReadAlbumDate(parts[3]);
            Guid id;
            if (species == null || (parts[0] != "legacy-" + species.Id && !Guid.TryParseExact(parts[0], "N", out id))) return true;
            try
            {
                var nickname = CardText(Encoding.UTF8.GetString(Convert.FromBase64String(parts[4])), 24);
                album.Add(new PlantAlbumEntry(parts[0], species, planted, matured, nickname));
            }
            catch (FormatException) { }
        }
        else if (key == "album-card")
        {
            var parts = value.Split(',');
            if (parts.Length != 3) return true;
            var entry = album.Find(item => item.Id == parts[0]);
            if (entry == null) return true;
            try
            {
                entry.Reflection = CardText(Encoding.UTF8.GetString(Convert.FromBase64String(parts[2])), 60);
                entry.PineCard = parts[1] == "pine";
            }
            catch (FormatException) { }
        }
        else return false;
        return true;
    }

    private void AddExpansionFields(List<string> fields)
    {
        if (deliveredOrders.Count > 0) fields.Add("delivered-orders=" + string.Join(",", deliveredOrders));
        if (unlockedTitles.Count > 0) fields.Add("unlocked-titles=" + string.Join(",", PlantTitle.All.Where(IsTitleUnlocked).Select(title => title.Id)));
        if (EquippedTitle != null) fields.Add("equipped-title=" + EquippedTitle.Id);
        if (Active != null && activeAlbumId != null) fields.Add("active-album=" + activeAlbumId + "," + WriteAlbumDate(activePlantedAt));
        foreach (var entry in album)
        {
            fields.Add("album=" + string.Join(",", entry.Id, entry.Species.Id, WriteAlbumDate(entry.PlantedAt),
                WriteAlbumDate(entry.MaturedAt), Convert.ToBase64String(Encoding.UTF8.GetBytes(entry.Nickname))));
            if (entry.PineCard || entry.Reflection.Length != 0)
                fields.Add("album-card=" + string.Join(",", entry.Id, entry.PineCard ? "pine" : "cream",
                    Convert.ToBase64String(Encoding.UTF8.GetBytes(entry.Reflection))));
        }
    }
}
