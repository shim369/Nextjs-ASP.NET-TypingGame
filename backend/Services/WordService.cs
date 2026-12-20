namespace TypingGame.Api.Services;

/// <summary>Supplies the words used in the game. Holds no per-player state.</summary>
public sealed class WordService
{
    private static readonly string[] Words =
    [
        "apple", "apricot", "avocado", "banana", "blueberry", "cherry", "coconut", "cranberry",
        "date", "dragonfruit", "elderberry", "fig", "grape", "grapefruit", "guava", "honeydew",
        "kiwi", "kumquat", "lemon", "lime", "lychee", "mango", "melon", "nectarine",
        "olive", "orange", "papaya", "peach", "pear", "persimmon", "pineapple", "plum",
        "pomegranate", "quince", "raspberry", "strawberry", "tangerine", "watermelon",
    ];

    private static readonly HashSet<string> WordSet = new(Words, StringComparer.OrdinalIgnoreCase);

    /// <summary>Picks a random word that differs from <paramref name="previous"/>.</summary>
    public string GetRandomWord(string? previous = null)
    {
        string word;
        do
        {
            word = Random.Shared.GetItems(Words, 1)[0];
        } while (string.Equals(word, previous, StringComparison.OrdinalIgnoreCase));

        return word;
    }

    public bool Contains(string word) => WordSet.Contains(word);
}
