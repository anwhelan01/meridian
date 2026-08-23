import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const draftWithGrok = createServerFn({ method: "POST" })
  .validator(
    z.object({
      kind: z.enum(["research", "ic"]),
      snapshot: z.any(),
    }),
  )
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) {
      return { ok: false as const, error: "AI is not available in this environment" };
    }

    const noteType = data.snapshot?.noteType as string | undefined;
    const kind =
      data.kind === "ic"
        ? "an investment-committee memorandum"
        : noteType === "earnings"
          ? "a post-earnings research update"
          : "a bulge-bracket equity research note";

    const system =
      data.kind === "ic"
        ? "You are a partner at a middle-market PE firm writing for investment committee. Dry, numbered, no hype, no emoji. Use ONLY the figures in the snapshot. If a number is missing, write n.a. Never invent financials. 450-700 words. Sections: Situation, Entry, Hold-period plan, Returns, Risks, Recommendation (PROCEED / PROCEED WITH CONDITIONS / PASS)."
        : noteType === "earnings"
          ? "You are a senior equity research analyst writing a post-print note. Dry institutional English, no hype, no emoji, no exclamation marks. Use ONLY the figures in the snapshot (including lastPrint). Never invent financials. 350-550 words. Structure: Headline (ticker — print vs street), Takeaway, Guide, What changes in the model, Rating. Ratings: Overweight / Equal-weight / Underweight."
          : "You are a senior equity research analyst. Dry institutional English, no hype, no emoji, no exclamation marks. Use ONLY the figures in the snapshot. Never invent financials. 450-700 words. Structure: Headline (ticker — rating), Thesis, Valuation, Risks (numbered), Catalysts, Rating. Ratings: Overweight / Equal-weight / Underweight.";

    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 1400,
        temperature: 0.4,
        messages: [
          { role: "system", content: system },
          {
            role: "user",
            content: `Write ${kind} from this desk snapshot (JSON). End with a one-line disclaimer that figures are illustrative and not investment advice.\n\n${JSON.stringify(data.snapshot)}`,
          },
        ],
      }),
    });

    if (!res.ok) {
      return { ok: false as const, error: `xAI API error ${res.status}` };
    }
    const body = (await res.json()) as {
      choices: { message: { content: string } }[];
    };
    const text = body.choices[0]?.message.content?.trim() ?? "";
    if (!text) return { ok: false as const, error: "Empty model response" };
    return { ok: true as const, text };
  });
