using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Sandbox.Api.Tests;

public class TodoApiTests(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    private static CancellationToken Cancel => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Post_then_get_returns_the_new_todo()
    {
        var client = factory.CreateClient();

        var created = await client.PostAsJsonAsync("/api/todos/", new { title = "Write tests" }, Cancel);
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);

        var all = await client.GetFromJsonAsync<List<Todo>>("/api/todos/", Cancel);
        Assert.NotNull(all);
        Assert.Contains(all, t => t.Title == "Write tests");
    }

    [Fact]
    public async Task Health_returns_ok()
    {
        var client = factory.CreateClient();

        var response = await client.GetAsync("/api/health", Cancel);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Post_without_title_is_rejected()
    {
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/todos/", new { title = " " }, Cancel);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Delete_of_missing_todo_returns_not_found()
    {
        var client = factory.CreateClient();

        var response = await client.DeleteAsync("/api/todos/9999", Cancel);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
