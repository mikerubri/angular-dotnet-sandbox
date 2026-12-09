using System.Reflection;

public static class AppVersion
{
    public const string Unknown = "unknown";
    private const int ShortCommitLength = 7;

    public static string Current { get; } = FromInformationalVersion(
        typeof(AppVersion).Assembly.GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion);

    public static string FromInformationalVersion(string? informationalVersion)
    {
        var parts = informationalVersion?.Split('+', 2);
        if (parts is not [_, var commit] || commit.Length < ShortCommitLength)
        {
            return Unknown;
        }

        return commit[..ShortCommitLength];
    }
}
