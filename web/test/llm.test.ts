import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_OUTPUT_TOKENS, modelOrder, openAiCompatibleClient, shouldFallback, wholeLines } from "@/lib/llm";

describe("modelOrder", () => {
  it("defaults to haiku, then qwen", () => expect(modelOrder(undefined)).toEqual(["claude-haiku-5.5", "qwen3.8-flash"]));
  it("keeps haiku first whatever LLM_MODEL says, except in a live evaluation", () => {
    expect(modelOrder("qwen3.8-flash")).toEqual(["claude-haiku-5.5", "qwen3.8-flash"]);
    vi.stubEnv("SIGMA_LIVE_EVAL", "1"); expect(modelOrder("qwen3.8-flash")).toEqual(["qwen3.8-flash", "claude-haiku-5.5"]); vi.unstubAllEnvs();
  });
  it.each(["claude-opus-4.8", "gpt-5", "glm-5.3-flash", "qwen 3.8 flash", ""])("ignores %j", (m) => expect(modelOrder(m)).toEqual(["claude-haiku-5.5", "qwen3.8-flash"]));
});

describe("shouldFallback", () => {
  it.each([[500, true], [503, true], [404, true], [408, true], [401, false], [402, false], [429, false], [400, false]])("%i -> %s", (s, v) =>
    expect(shouldFallback(s)).toBe(v),
  );
});

describe("openAiCompatibleClient", () => {
  const ok = (content: string) => new Response(JSON.stringify({ choices: [{ finish_reason: "stop", message: { content } }] }), { status: 200 });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  function setup(responses: Array<Response | Error>) {
    vi.stubEnv("LLM_API_KEY", "test-key-not-real");
    vi.stubEnv("LLM_MODEL", "");
    vi.stubEnv("NODE_ENV", "test");
    const models: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        models.push((JSON.parse(String(init.body)) as { model: string }).model);
        const r = responses.shift();
        if (r instanceof Error) throw r;
        return r;
      }),
    );
    vi.spyOn(console, "warn").mockImplementation(() => {});
    return models;
  }

  it("uses haiku when it answers", async () => {
    const models = setup([ok("hi")]);
    expect((await openAiCompatibleClient().chat([{ role: "user", content: "x" }], [])).content).toBe("hi");
    expect(models).toEqual(["claude-haiku-5.5"]);
  });

  it("falls back to qwen when haiku is down", async () => {
    const models = setup([new Response("", { status: 503 }), ok("from qwen")]);
    expect((await openAiCompatibleClient().chat([{ role: "user", content: "x" }], [])).content).toBe("from qwen");
    expect(models).toEqual(["claude-haiku-5.5", "qwen3.8-flash"]);
  });

  const cut = (message: Record<string, unknown>) => new Response(JSON.stringify({ choices: [{ finish_reason: "length", message }] }), { status: 200 });
  it("an answer that hit the limit ends at a whole sentence and leaves a line in the log, in production too", async () => {
    const models = setup([cut({ content: "Funding is positive. The entry rule is n" })]);
    vi.stubEnv("NODE_ENV", "production");
    expect((await openAiCompatibleClient().chat([{ role: "user", content: "x" }], [])).content).toBe("Funding is positive.");
    expect(models).toEqual(["claude-haiku-5.5"]);
    const line = String(vi.mocked(console.warn).mock.calls.at(-1)?.[0]);
    expect(line).toContain(`output limit of ${MAX_OUTPUT_TOKENS}`);
    expect(line).not.toContain("Funding");
  });
  it("half a tool call is never run, and the same long question is not paid twice", async () => {
    const call = (args: string) => ({ content: null, tool_calls: [{ id: "1", type: "function", function: { name: "draft_custom_strategy", arguments: args } }] });
    const models = setup([cut(call('{"markets":["BTC"],"cond')), ok("from qwen")]);
    await expect(openAiCompatibleClient().chat([{ role: "user", content: "x" }], [])).rejects.toThrow("cut short");
    expect(models).toEqual(["claude-haiku-5.5"]);
    for (const message of [{ content: null, tool_calls: [{ id: "1", type: "function", function: { name: "draft_custom_strategy" } }] }, { content: "The return was 12.5% and the win rate was 4" }, { content: "" }]) {
      setup([cut(message), ok("from qwen")]); await expect(openAiCompatibleClient().chat([{ role: "user", content: "x" }], [])).rejects.toThrow("cut short");
    }
    setup([cut(call('{"markets":["BTC"]}'))]);
    expect((await openAiCompatibleClient().chat([{ role: "user", content: "x" }], [])).toolCalls).toHaveLength(1);
  });
  it("whole lines", () => {
    expect(wholeLines("- one\n- two is 54.6")).toBe("- one");
    expect(wholeLines("No end at all")).toBe(""); expect(wholeLines("The return was 12.5% and the win rate was 4")).toBe("");
    expect(wholeLines("Done. All of it.")).toBe("Done. All of it.");
    expect(wholeLines("**It ran.** The return w")).toBe("**It ran.**"); expect(wholeLines("It ran (twice.)")).toBe("It ran (twice.)"); expect(wholeLines("回测完成。收益")).toBe("回测完成。");
  });

  it("falls back on a network error or timeout", async () => {
    const models = setup([new Error("timeout"), ok("from qwen")]);
    expect((await openAiCompatibleClient().chat([{ role: "user", content: "x" }], [])).content).toBe("from qwen");
    expect(models).toEqual(["claude-haiku-5.5", "qwen3.8-flash"]);
  });

  it("does not spend a second call on key, credit or rate errors", async () => {
    for (const status of [401, 402, 429]) {
      const models = setup([new Response("", { status })]);
      await expect(openAiCompatibleClient().chat([{ role: "user", content: "x" }], [])).rejects.toThrow();
      expect(models).toEqual(["claude-haiku-5.5"]);
    }
  });

  it("stops after both models fail, never a third call", async () => {
    const models = setup([new Response("", { status: 500 }), new Response("", { status: 500 })]);
    await expect(openAiCompatibleClient().chat([{ role: "user", content: "x" }], [])).rejects.toThrow("not available");
    expect(models).toHaveLength(2);
  });
});
