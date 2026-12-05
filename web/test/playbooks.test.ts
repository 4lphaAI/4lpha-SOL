import { describe, expect, it } from "vitest";
import { resolvePlaybook, PLAYBOOKS } from "@/lib/copilot/playbooks/index";

describe("PLAYBOOKS catalog", () => {
  it("exports all 6 playbooks", () => {
    const names = Object.keys(PLAYBOOKS);
    expect(names).toContain("explain");
    expect(names).toContain("carry_worth_it");
    expect(names).toContain("grid_setup");
    expect(names).toContain("regime_status");
    expect(names).toContain("my_agent");
    expect(names).toContain("deploy_setup");
  });

  it("every playbook has name, instruction, tools and answerShape", () => {
    for (const [key, pb] of Object.entries(PLAYBOOKS)) {
      expect(typeof pb.name).toBe("string");
      expect(pb.name.length).toBeGreaterThan(0);
      expect(typeof pb.instruction).toBe("string");
      expect(pb.instruction.length).toBeGreaterThan(0);
      expect(Array.isArray(pb.tools)).toBe(true);
      expect(pb.tools.length).toBeGreaterThan(0);
      expect(typeof pb.answerShape).toBe("string");
      expect(pb.answerShape.length).toBeGreaterThan(0);
      // name matches the catalog key
      expect(pb.name).toBe(key);
    }
  });

  it("no playbook instruction contains an em dash", () => {
    for (const pb of Object.values(PLAYBOOKS)) {
      expect(pb.instruction).not.toContain("—");
      expect(pb.answerShape).not.toContain("—");
    }
  });
});

describe("resolvePlaybook", () => {
  it("defaults to explain for an unrecognized intent", () => {
    expect(resolvePlaybook("hello there")).toEqual(PLAYBOOKS.explain);
    expect(resolvePlaybook("what is Phoenix?")).toEqual(PLAYBOOKS.explain);
    expect(resolvePlaybook("")).toEqual(PLAYBOOKS.explain);
  });

  it("resolves carry_worth_it for worth-it questions", () => {
    expect(resolvePlaybook("is it worth it?")).toEqual(PLAYBOOKS.carry_worth_it);
    expect(resolvePlaybook("Should I do this?")).toEqual(PLAYBOOKS.carry_worth_it);
    expect(resolvePlaybook("What's the expected APR?")).toEqual(PLAYBOOKS.carry_worth_it);
    expect(resolvePlaybook("How much can I earn with this?")).toEqual(PLAYBOOKS.carry_worth_it);
  });

  it("resolves grid_setup for Grid questions", () => {
    expect(resolvePlaybook("I want to set up a grid")).toEqual(PLAYBOOKS.grid_setup);
    expect(resolvePlaybook("Configure my Grid strategy")).toEqual(PLAYBOOKS.grid_setup);
  });

  it("resolves regime_status for Regime Switch questions", () => {
    expect(resolvePlaybook("What is the current regime?")).toEqual(PLAYBOOKS.regime_status);
    expect(resolvePlaybook("Tell me about regime switch")).toEqual(PLAYBOOKS.regime_status);
  });

  it("resolves my_agent for agent status questions", () => {
    expect(resolvePlaybook("How is my agent doing?")).toEqual(PLAYBOOKS.my_agent);
    expect(resolvePlaybook("Show me my position")).toEqual(PLAYBOOKS.my_agent);
    expect(resolvePlaybook("Is it running?")).toEqual(PLAYBOOKS.my_agent);
  });

  it("resolves deploy_setup for deploy/hire/start intent", () => {
    expect(resolvePlaybook("I want to deploy an agent")).toEqual(PLAYBOOKS.deploy_setup);
    expect(resolvePlaybook("Hire an agent for me")).toEqual(PLAYBOOKS.deploy_setup);
    expect(resolvePlaybook("I want to deposit and start")).toEqual(PLAYBOOKS.deploy_setup);
    expect(resolvePlaybook("Get started with Neutral Carry")).toEqual(PLAYBOOKS.deploy_setup);
  });
});
