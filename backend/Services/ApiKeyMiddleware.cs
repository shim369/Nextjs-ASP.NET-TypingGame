using System.Security.Cryptography;
using System.Text;

namespace TypingGame.Api.Services;

/// <summary>Rejects requests that do not carry the shared secret in the X-Api-Key header.</summary>
public sealed class ApiKeyMiddleware(RequestDelegate next, string apiKey)
{
    public const string HeaderName = "X-Api-Key";

    private readonly byte[] _expectedHash = Hash(apiKey);

    public async Task InvokeAsync(HttpContext context)
    {
        var provided = context.Request.Headers[HeaderName].ToString();

        // Compare fixed-length hashes in constant time so timing reveals nothing about the key.
        if (!CryptographicOperations.FixedTimeEquals(Hash(provided), _expectedHash))
        {
            await Results.Problem(statusCode: StatusCodes.Status401Unauthorized).ExecuteAsync(context);
            return;
        }

        await next(context);
    }

    private static byte[] Hash(string value) => SHA256.HashData(Encoding.UTF8.GetBytes(value));
}
