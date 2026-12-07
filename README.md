# Question Format

A bb plugin that makes agents' questions readable. bb shows the question on a
question card as one plain block of text. This plugin shows it as formatted
markdown instead:

![A question card with the plugin](screenshots/formatted-question.png)

Without the plugin, the same question reads:

![The same card without the plugin](screenshots/without-plugin.png)

- `•` lines become a real bullet list, with blank lines between bullets
  removed.
- A short label at the start of a line (`Rollout:`, `CAMPAIGN.8-1:`) is bold.
- Identifiers (`persistent_sessions`, `INDUSTRY_SEARCH.4-1`,
  `session_store_test.ts`) and file paths (`docs/plans/x.md`) show as code.
  That also keeps math plugins from drawing them as formulas.
- Prose that the agent hard-wrapped at about 90 characters flows as one
  paragraph again. Other line breaks are kept.
- The question itself is shown in bold below the explanation. That is the
  last paragraph when it is short, or the last sentence of a long paragraph
  that ends in `?`. A question repeated at the end of the text shows once.
- The text uses the chat's text size and markdown renderer.

## Install

```sh
bb plugin install git:https://github.com/bottlebrushes/bb-plugin-question-format.git
```

Requires bb 0.49 or later.

## How it works

It is a frontend-only plugin. An app overlay watches for bb's question form
(a `fieldset` whose screen-reader legend holds the prompt), hides bb's plain
prompt block, and renders the formatted copy in a container right after it.
Disabling or removing the plugin removes the container and shows bb's block
again. If a bb update changes the card's markup, the plugin stops matching and
bb's own prompt shows unchanged.

## Develop

```sh
npm install
npm test          # formatting rules
npm run typecheck
npm run build     # bb plugin build
bb plugin install .
```
