using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using TypingGame.Api.Controllers;
using TypingGame.Api.Services;
using Xunit;

namespace TypingGame.Api.Tests;

public sealed class GameApiTests : IDisposable
{
    private const string ApiKey = "test-key-test-key-test-key-test-key";

    private readonly WebApplicationFactory<Program> _factory = CreateFactory();

    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    private static WebApplicationFactory<Program> CreateFactory(string apiKey = ApiKey, int rateLimit = 1000) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseSetting("API_KEY", apiKey);
            builder.UseSetting("RATE_LIMIT_PER_MINUTE", rateLimit.ToString());
        });

    private static HttpClient CreateClient(WebApplicationFactory<Program> factory, string? key = ApiKey)
    {
        var client = factory.CreateClient();
        if (key is not null)
        {
            client.DefaultRequestHeaders.Add(ApiKeyMiddleware.HeaderName, key);
        }
        return client;
    }

    public void Dispose() => _factory.Dispose();

    [Theory]
    [InlineData(null)]
    [InlineData("wrong-key")]
    public async Task Rejects_missing_or_wrong_key(string? key)
    {
        var response = await CreateClient(_factory, key).GetAsync("/api/game/getword", Ct);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task GetWord_never_repeats_the_previous_word()
    {
        var client = CreateClient(_factory);
        var previous = "";
        for (var i = 0; i < 200; i++)
        {
            var body = await client.GetFromJsonAsync<WordResponse>($"/api/game/getword?previous={previous}", Ct);
            Assert.False(string.IsNullOrEmpty(body!.Word));
            Assert.NotEqual(previous, body.Word);
            previous = body.Word;
        }
    }

    [Theory]
    [InlineData("apple", true)]
    [InlineData("APPLE", true)]
    [InlineData("car", false)]
    public async Task CheckWord_reports_membership(string word, bool expected)
    {
        var response = await CreateClient(_factory)
            .PostAsJsonAsync("/api/game/checkword", new { typedWord = word }, Ct);
        response.EnsureSuccessStatusCode();
        var body = await response.Content.ReadFromJsonAsync<CheckWordResponse>(Ct);
        Assert.Equal(expected, body!.IsCorrect);
    }

    [Fact]
    public async Task CheckWord_rejects_invalid_input()
    {
        var client = CreateClient(_factory);
        foreach (var word in new[] { "", new string('a', 51) })
        {
            var response = await client.PostAsJsonAsync("/api/game/checkword", new { typedWord = word }, Ct);
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }
    }

    [Fact]
    public async Task Rate_limit_returns_429()
    {
        using var factory = CreateFactory(rateLimit: 2);
        var client = CreateClient(factory);
        await client.GetAsync("/api/game/getword", Ct);
        await client.GetAsync("/api/game/getword", Ct);
        var response = await client.GetAsync("/api/game/getword", Ct);
        Assert.Equal(HttpStatusCode.TooManyRequests, response.StatusCode);
    }

    [Fact]
    public async Task Health_needs_no_key()
    {
        var response = await CreateClient(_factory, key: null).GetAsync("/health", Ct);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public void Startup_fails_with_a_weak_key()
    {
        using var factory = CreateFactory(apiKey: "short");
        Assert.ThrowsAny<Exception>(() => factory.CreateClient());
    }
}
