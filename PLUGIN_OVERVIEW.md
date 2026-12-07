## What you get

When an agent stops to ask you something, bb shows its question on a card above the composer. Agents often pack a status report into that question: a few `•` bullets, some file names, then the actual ask on the last line. bb prints all of it as one plain paragraph. This plugin renders it as formatted text instead:

- **Bullet lists.** Lines that start with `•` become a list, and blank lines between bullets are removed so the list stays compact.
- **Bold labels.** A short label at the start of a line, such as `Rollout:` or `Tests:`, is bold, so you can scan the list.
- **Code chips.** Identifiers like `persistent_sessions` and file paths like `data/sessions.db` show as code.
- **The question on its own line.** What the agent actually asks shows in bold below the explanation: the last paragraph when it is short, or the last sentence of a long paragraph that ends in `?`. If the same question appears twice at the end of the text, it is shown once.
- **Paragraphs.** Prose the agent hard-wrapped at about 90 characters flows as one paragraph again. Shorter line breaks are kept.

The text uses the same markdown renderer and size as chat messages. Answering works exactly as before: the options, Other, keyboard shortcuts and Submit are bb's own.

## How it works

It is a frontend-only plugin with no server work, settings, network calls or stored data. It finds the question text on open question cards, hides bb's plain block, and shows the formatted copy in its place. Disabling or removing the plugin puts bb's original text back at once.

## Requirements

bb 0.49 or later. The plugin reads the markup of bb's question card. If a bb update changes that markup, the plugin stops matching and bb's own text shows unchanged until the plugin is updated.
