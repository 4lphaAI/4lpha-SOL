import { describe, expect, it } from "vitest";
import { answerLanguageLine, detectLanguage, isButtonPayload, languageText } from "@/lib/copilot/language";
import { buildAction, NEXT_STEP_IDS } from "@/lib/copilot/cards";
import { notAdviceLine } from "@/lib/copilot/engine";
import type { ChatMessage } from "@/lib/llm";

const user = (content: string): ChatMessage => ({ role: "user", content });
const bot = (content: string): ChatMessage => ({ role: "assistant", content });

describe("answer language follows the latest typed message", () => {
  it("Vietnamese chat, then an English question: English", () => {
    const msgs = [user("Funding của SOL hiện tại thế nào?"), bot("..."), user("How does Neutral Carry earn money?")];
    expect(languageText(msgs)).toBe("How does Neutral Carry earn money?");
    expect(detectLanguage(languageText(msgs))).toBe("English");
    expect(notAdviceLine(languageText(msgs))).toBe("This is not financial advice.");
    expect(answerLanguageLine(msgs)).toContain("English");
  });

  it("English chat, then a Vietnamese question: Vietnamese", () => {
    const msgs = [user("What is funding on Phoenix?"), bot("..."), user("Grid hoạt động thế nào?")];
    expect(detectLanguage(languageText(msgs))).toBe("Vietnamese");
    expect(notAdviceLine(languageText(msgs))).toBe("Đây không phải lời khuyên tài chính.");
    expect(answerLanguageLine(msgs)).toContain("Vietnamese");
  });

  it("a button click mid-chat does not flip the language", () => {
    const button = buildAction("permissions", "neutral-carry", "SOL").send!.text;
    const msgs = [user("Neutral Carry hoạt động thế nào?"), bot("..."), user(button)];
    expect(languageText(msgs)).toBe("Neutral Carry hoạt động thế nào?");
    expect(detectLanguage(languageText(msgs))).toBe("Vietnamese");
    // A card choice note and survey answers are buttons too.
    const more = [...msgs, user("Set up Grid on SOL\n[Chosen on the agent card: strategy grid, market SOL. Ask only for what is still missing.]"), user("My answers: horizon months.")];
    expect(detectLanguage(languageText(more))).toBe("Vietnamese");
  });

  it("recognizes every follow-up button text and not typed questions", () => {
    for (const id of NEXT_STEP_IDS) expect(isButtonPayload(buildAction(id, "grid", "BTC").send!.text)).toBe(true);
    expect(isButtonPayload("How is SOL doing?")).toBe(false);
    expect(isButtonPayload("Mua SOL bây giờ được không?")).toBe(false);
  });

  it("with only button messages, uses the latest one; unknown scripts get no code line", () => {
    expect(languageText([user("What can the agent do with my funds?")])).toBe("What can the agent do with my funds?");
    expect(detectLanguage("mua sol khong")).toBeNull();
    expect(answerLanguageLine([user("mua sol khong")])).toBe("");
  });
});
