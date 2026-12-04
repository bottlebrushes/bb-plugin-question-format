// bb-plugin-question-format: formats the question text on bb's question cards.
//
// bb renders an agent's question as one plain-text block. This overlay finds
// that block in the open question cards, hides it, and portals a formatted
// copy right after it: the explanation as chat markdown, the question itself
// in bold below. Everything it adds or hides is undone on unmount.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { definePluginApp, Markdown } from "@get-bb/plugin-sdk/app";
import { questionPromptMarkdown } from "./question-prompt-markdown";

const CONTAINER_ATTRIBUTE = "data-question-format";
const HIDDEN_ATTRIBUTE = "data-question-format-hidden";

/** One question card's prompt: bb's original block and our container after it. */
interface PromptTarget {
  original: HTMLElement;
  container: HTMLElement;
  /** Portal key; two panes can show the same question. */
  id: number;
  prompt: string;
}

const collapseWhitespace = (text: string) => text.replace(/\s+/gu, " ").trim();

/**
 * bb's question form is a fieldset whose screen-reader legend holds the full
 * prompt; the visible prompt block follows it when the card shows the prompt.
 */
function findPromptBlocks(): { original: HTMLElement; prompt: string }[] {
  const found: { original: HTMLElement; prompt: string }[] = [];
  for (const legend of document.querySelectorAll<HTMLLegendElement>("fieldset > legend.sr-only")) {
    const prompt = legend.textContent ?? "";
    const original = legend.nextElementSibling;
    if (!(original instanceof HTMLElement) || original.hasAttribute(CONTAINER_ATTRIBUTE)) continue;
    if (prompt.trim() === "" || collapseWhitespace(original.textContent ?? "") !== collapseWhitespace(prompt)) {
      continue;
    }
    found.push({ original, prompt });
  }
  return found;
}

function restore(target: PromptTarget) {
  target.container.remove();
  target.original.style.removeProperty("display");
  target.original.removeAttribute(HIDDEN_ATTRIBUTE);
}

function QuestionPromptOverlay() {
  const [targets, setTargets] = useState<readonly PromptTarget[]>([]);

  useEffect(() => {
    let current: PromptTarget[] = [];
    let frame = 0;
    let nextId = 0;

    const scan = () => {
      frame = 0;
      const blocks = findPromptBlocks();
      const next: PromptTarget[] = [];
      for (const target of current) {
        const block = blocks.find((candidate) => candidate.original === target.original);
        // Gone with its card, or bb dropped the prompt from a card that stays.
        if (!block || !target.container.isConnected) {
          restore(target);
          continue;
        }
        next.push(block.prompt === target.prompt ? target : { ...target, prompt: block.prompt });
      }
      for (const block of blocks) {
        if (next.some((target) => target.original === block.original)) continue;
        const container = document.createElement("div");
        container.setAttribute(CONTAINER_ATTRIBUTE, "");
        // bb scopes this plugin's CSS to elements under its plugin root.
        container.setAttribute("data-bb-plugin", "question-format");
        block.original.after(container);
        block.original.style.display = "none";
        block.original.setAttribute(HIDDEN_ATTRIBUTE, "");
        next.push({ ...block, container, id: nextId++ });
      }
      const changed =
        next.length !== current.length || next.some((target, index) => target !== current[index]);
      current = next;
      if (changed) setTargets(next);
    };

    const observer = new MutationObserver(() => {
      if (frame === 0) frame = requestAnimationFrame(scan);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    scan();
    return () => {
      observer.disconnect();
      if (frame !== 0) cancelAnimationFrame(frame);
      for (const target of current) restore(target);
    };
  }, []);

  return targets.map((target) =>
    createPortal(<FormattedPrompt prompt={target.prompt} />, target.container, String(target.id)),
  );
}

function FormattedPrompt({ prompt }: { prompt: string }) {
  const { context, ask } = questionPromptMarkdown(prompt);
  // The card's surface hides the chat's muted code chip, so code gets a
  // foreground tint here.
  return (
    <div className="mb-2 flex flex-col gap-3 break-words text-foreground [&_code]:bg-foreground/10">
      {context ? <Markdown content={context} /> : null}
      {ask ? <Markdown content={ask} className="font-semibold" /> : null}
    </div>
  );
}

export default definePluginApp((app) => {
  app.slots.experimental_appOverlay({ id: "question-prompt", component: QuestionPromptOverlay });
});
