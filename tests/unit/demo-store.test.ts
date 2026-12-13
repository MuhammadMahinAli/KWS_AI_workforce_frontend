import { describe, it, expect, beforeEach } from "vitest";
import { useDemoStore } from "@/stores/demo-store";

describe("DemoStore interactive workflows", () => {
  beforeEach(() => {
    useDemoStore.setState({
      billieAvailable: true,
    });
  });

  it("creates a memory proposal via Billie chat and only saves after explicit approval", () => {
    const store = useDemoStore.getState();
    const initialCount = store.knowledgeEntries.length;
    const thread = store.createThread("Memory Test");
    const task = store.sendDemoBillieMessage(
      thread.id,
      "Remember demo format: remote 20-minute walkthrough",
    );
    expect(task.status).toBe("awaiting_approval");
    expect(task.card.tool).toBe("propose_memory");
    expect(useDemoStore.getState().knowledgeEntries.length).toBe(initialCount);

    const decided = useDemoStore.getState().decideDemoTask(task.id, "approve");
    expect(decided?.status).toBe("completed");
    expect(useDemoStore.getState().knowledgeEntries.length).toBe(
      initialCount + 1,
    );
  });

  it("publishes document knowledge attachment only after explicit approval", () => {
    const store = useDemoStore.getState();
    const initialCount = store.knowledgeEntries.length;
    const thread = store.createThread("Doc Upload Test");
    const task = store.sendDemoBillieMessage(
      thread.id,
      "Teach Billie from this file: Pricing",
      {
        filename: "Pricing.txt",
        format: "txt",
        extractedText: "Starter package RM 499/month.",
      },
    );
    expect(task.card.tool).toBe("propose_knowledge");
    expect(useDemoStore.getState().knowledgeEntries.length).toBe(initialCount);

    useDemoStore.getState().decideDemoTask(task.id, "approve");
    const entries = useDemoStore.getState().knowledgeEntries;
    expect(entries.length).toBe(initialCount + 1);
    expect(entries[0]?.content).toContain("RM 499/month");
  });

  it("adds prospects, launches demo campaign, and manages follow-ups", () => {
    const store = useDemoStore.getState();
    const created = store.addProspect({
      businessName: "Test Clinic KL",
      industry: "Dental Clinic",
      phone: "+60 3-2200 1100",
      location: "Kuala Lumpur",
      authorized: true,
    });
    expect(created.businessName).toBe("Test Clinic KL");

    const camp = store.launchDemoCampaign({
      name: "Test KL Pilot",
      industry: "Dental",
      presetObjective: "Arrange product demonstrations",
      prospectIds: [created.id],
      budgetMyr: 45,
      scheduledLabel: "Pilot 5/5",
      researchOnly: false,
    });
    expect(camp.status).toBe("running");

    const fu = store.createFollowUp({
      attemptId: "call-lumina-01",
      scheduledAtIso: "2026-12-15T10:00:00+08:00",
      agreedTimeLabel: "Tue 10:00 AM",
      channel: "WhatsApp",
      planText: "Share calendar link.",
    });
    expect(fu?.status).toBe("awaiting_approval");
    if (fu) {
      store.decideFollowUp(fu.id, "approve");
      const updated = useDemoStore
        .getState()
        .followUps.find((f) => f.id === fu.id);
      expect(updated?.status).toBe("scheduled");
    }
  });
});
