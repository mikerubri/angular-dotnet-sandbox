namespace Sandbox.Api.Tests;

public class AppVersionTests
{
    private const string FullCommit = "4b3ff0ffa575b2691072164311b0b4017019b65b";
    private const string ShortCommit = "4b3ff0f";

    [Fact]
    public void FromInformationalVersion_WithCommit_ReturnsTheShortCommit()
    {
        var version = AppVersion.FromInformationalVersion($"1.0.0+{FullCommit}");

        Assert.Equal(ShortCommit, version);
    }

    [Theory]
    [InlineData("1.0.0")]
    [InlineData("1.0.0+")]
    [InlineData(null)]
    public void FromInformationalVersion_WithoutCommit_ReturnsUnknown(string? informationalVersion)
    {
        var version = AppVersion.FromInformationalVersion(informationalVersion);

        Assert.Equal(AppVersion.Unknown, version);
    }

    [Fact]
    public void FromInformationalVersion_CommitShorterThanSevenCharacters_ReturnsUnknown()
    {
        var version = AppVersion.FromInformationalVersion("1.0.0+abc");

        Assert.Equal(AppVersion.Unknown, version);
    }
}
