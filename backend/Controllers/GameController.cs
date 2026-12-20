using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using TypingGame.Api.Services;

namespace TypingGame.Api.Controllers;

[ApiController]
[Route("api/game")]
public sealed class GameController(WordService words) : ControllerBase
{
    /// <summary>Returns a random word. Pass the last word as <paramref name="previous"/> to avoid a repeat.</summary>
    [HttpGet("getword")]
    public ActionResult<WordResponse> GetWord([FromQuery, StringLength(50)] string? previous) =>
        new WordResponse(words.GetRandomWord(previous));

    /// <summary>Checks whether the typed word is in the word list.</summary>
    [HttpPost("checkword")]
    public ActionResult<CheckWordResponse> CheckWord(CheckWordRequest request) =>
        new CheckWordResponse(words.Contains(request.TypedWord));
}

public sealed record WordResponse(string Word);

public sealed record CheckWordRequest([Required, StringLength(50)] string TypedWord);

public sealed record CheckWordResponse(bool IsCorrect);
