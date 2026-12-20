using System.Threading.RateLimiting;
using DotNetEnv;
using Scalar.AspNetCore;
using TypingGame.Api.Services;

// Load .env if there is one. Real environment variables win over the file.
Env.NoClobber().TraversePath().Load();

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;

const int MinApiKeyLength = 32;
var apiKey = config["API_KEY"];
if (string.IsNullOrWhiteSpace(apiKey) || apiKey.Length < MinApiKeyLength)
{
    throw new InvalidOperationException(
        $"API_KEY must be set to at least {MinApiKeyLength} characters. See backend/.env.example.");
}

var allowedOrigins = (config["CORS_ALLOWED_ORIGINS"] ?? "")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
var rateLimit = config.GetValue("RATE_LIMIT_PER_MINUTE", 600);

builder.WebHost.ConfigureKestrel(options =>
{
    options.AddServerHeader = false;
    options.Limits.MaxRequestBodySize = 4 * 1024;
});

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks();
builder.Services.AddSingleton<WordService>();

builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy
    .WithOrigins(allowedOrigins)
    .WithMethods("GET", "POST")
    .WithHeaders("Content-Type", ApiKeyMiddleware.HeaderName)));

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
        RateLimitPartition.GetFixedWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = rateLimit,
                Window = TimeSpan.FromMinutes(1),
            }));
});

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseCors();
app.UseRateLimiter();
app.UseWhen(
    context => context.Request.Path.StartsWithSegments("/api"),
    api => api.UseMiddleware<ApiKeyMiddleware>(apiKey));

app.MapControllers();
app.MapHealthChecks("/health");

app.Run();
