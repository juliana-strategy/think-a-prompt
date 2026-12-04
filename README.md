# Question Craft

# PRD: Question Architect

### An app that helps people think of, refine, and sequence questions before using AI

**Version:** 0.1 Draft

**Author:** Juliana Cardona Mejia

**Date:** June 2026

**Status:** Pre-development

-----

## Problem Statement

Most people approach AI tools without thinking about what they actually want to ask. They either write one vague, overloaded prompt and get a mediocre output, or they dump all their questions at once and get a generic wall of text. The real skill is knowing what to ask, in what order, with the right framing. Without a structured process, users waste time on iteration, settle for weak outputs, and never develop the underlying thinking habit.

This problem is especially acute for knowledge workers, students, and PMs who use AI daily but lack a mental model for prompt construction. The cost of not solving it is compounded mediocrity: people assume AI is less capable than it is because their questions are poorly designed.

-----

## Goals

1. Reduce the time between “I have a task” and “I have a high-quality AI output” by guiding users through question construction before they ever open a chat window.

1. Help users generate questions they wouldn’t have thought to ask by surfacing the 10 question-building elements (role, specificity, tone, etc.) as interactive prompts.

1. Teach users to sequence questions logically so they can chain outputs into a coherent workflow.

1. Build question-design intuition over time so users need less scaffolding as they improve.

1. Produce a ready-to-use, copy-pasteable prompt (or prompt sequence) as the output of every session.

-----

## Non-Goals

**Not an AI chat interface.** This app helps you build questions; it does not execute them. Users copy their finished prompt to Claude, ChatGPT, or any other tool. Keeping execution out of scope keeps the app focused on the thinking layer.

**Not a prompt library.** We are not building a repository of saved prompts for others to browse. The output is personal and task-specific, not shareable templates.

**Not a full writing assistant.** The app guides question construction, not the downstream content creation. We don’t edit outputs once generated.

**Not a bias-audit tool (v1).** While the CBS framework includes a 20-bias checklist, integrating that into v1 adds too much cognitive load. Planned for v2.

**Not multi-user / collaborative (v1).** Solo use only. Team features are a future consideration.

-----

## User Stories

### Primary Persona: The Knowledge Worker Who Uses AI Daily

- As a daily AI user, I want to be walked through what I actually need before I start typing, so I stop wasting tokens on vague prompts and bad first drafts.

- As a PM, I want to turn a fuzzy problem statement into a clear sequence of questions, so I can brief AI the way I’d brief a smart contractor.

- As an MBA student, I want to practice good prompt construction the same way I’d practice case frameworks, so I build the skill over time.

### Secondary Persona: The Occasional AI User Who Doesn’t Know Where to Start

- As an occasional user, I want something to help me figure out what I’m even trying to ask, so I don’t stare at a blank prompt box.

- As someone new to AI, I want guided questions that help me fill in the blanks, so I feel confident before I hit send.

### Edge Cases

- As a user with a very complex task, I want the app to help me split one big question into a chain of smaller ones, so I can run them in sequence and build on each output.

- As a user who already has a draft prompt, I want to paste it in and audit it against the framework, so I can catch weak spots before I submit.

-----

## Requirements

### Must-Have (P0)

**Guided question-building flow**

Walk the user through the 10 elements one at a time. Each element gets a plain-language explanation, a guiding question to the user, and an example. Users fill in or skip each element.

- Acceptance criteria: User can move through all 10 elements sequentially; can skip any element; can go back and edit.

**Live prompt preview**

As the user fills in elements, a prompt preview assembles in real time on the right side of the screen (or below on mobile). The user sees exactly what the AI will receive.

- Acceptance criteria: Preview updates immediately on any input change; final prompt is copyable in one click.

**Complexity splitter**

When a task is complex, the app suggests breaking it into a sequence of 2-5 sub-prompts. The user can accept, reorder, or remove suggested sub-prompts.

- Acceptance criteria: User can trigger the split view; can drag to reorder; can delete or add a step; can copy the full sequence.

**Prompt audit mode**

User pastes an existing prompt. The app scores it against the 10 elements (present / missing / weak) and highlights which elements would most improve the output if added.

- Acceptance criteria: Audit runs in under 3 seconds; each element gets a clear status; tapping a status opens a suggestion.

**Copy to clipboard**

One-tap copy of the final prompt or sequence, formatted and ready to paste.

- Acceptance criteria: Works on mobile and desktop; copies clean text with no extraneous formatting.

-----

### Nice-to-Have (P1)

**Question type classifier**

Before the user starts, they select their question type: Factual, Convergent, Divergent, or Evaluative (from the QI framework). The 10-element flow adapts slightly based on type (e.g., Divergent tasks surface the open-ended framing element more prominently).

**Tone and audience quick-select**

Instead of typing tone from scratch, the user picks from a short list: Executive, Peer, Client, Academic, Casual. Pre-fills the tone element.

**Starter templates**

Three pre-built starting points: Job Search / Outreach, Product / Strategy Work, Personal Writing. Tapping one pre-fills relevant elements and gives the user a head start.

**Session history**

The last 10 sessions are saved locally. User can reopen, remix, or re-copy any past prompt.

**Element strength tips**

Next to each element, a small info card shows a before/after example of a weak vs. strong version of that element. Expands on tap.

-----

### Future Considerations (P2)

**Bias audit layer**

After generating a prompt, an optional scan checks it against the 20 cognitive biases from the CBS framework and flags potential blind spots (e.g., confirmation bias in the role framing, recency bias in the context).

**AI-powered meta-prompting**

The app itself uses Claude to suggest stronger phrasings for each element based on the user’s draft. Crosses into “AI inside the app” territory; deferred to keep v1 simple and fast.

**Export to Notion / Google Docs**

One-click export of the full prompt sequence with element labels and notes, as a structured document.

**Team sharing**

Share a prompt template with teammates. They fill in their own context while inheriting the structure.

**Progress tracking**

Track how many prompts the user builds per week and which elements they most frequently skip, to surface personalized coaching tips.

-----

## Success Metrics

### Leading Indicators (Days 1-30 Post-Launch)

|Metric                |Target                                        |Measurement                      |

|----------------------|----------------------------------------------|---------------------------------|

|Prompt completion rate|>60% of sessions produce a copied prompt      |Session events: copy action fired|

|Element fill rate     |Users fill avg. 6+ of 10 elements             |Element completion events        |

|Return sessions       |>40% of users open the app again within 7 days|Session analytics                |

|Audit mode usage      |>25% of sessions use paste-and-audit flow     |Feature flag events              |

|Task to copy time     |Median under 5 minutes                        |Session duration                 |

### Lagging Indicators (30-90 Days)

|Metric                         |Target                                                                      |Measurement                          |

|-------------------------------|----------------------------------------------------------------------------|-------------------------------------|

|Self-reported output quality   |Users rate AI outputs higher after using the app vs. before                 |Optional in-app survey at session end|

|Prompt sophistication over time|Avg. elements filled per session increases over the user’s first 10 sessions|Longitudinal event analysis          |

|App NPS                        |>50                                                                         |Periodic survey                      |

|Organic referral rate          |>20% of new users come from word-of-mouth or share                          |Attribution survey at signup         |

-----

## Open Questions

|Question                                                                                                                                                                           |Owner                |Blocking?                         |

|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------|----------------------------------|

|Should the app have an account/login or run fully locally with no data sent anywhere? This affects trust posture significantly, especially for enterprise users.                   |Product + Engineering|Yes, before architecture decisions|

|What AI model, if any, powers the audit mode scoring? A rules-based heuristic is simpler to ship; an LLM-based scorer is more nuanced but adds latency and cost.                   |Engineering          |Yes                               |

|Is the primary surface mobile-first or desktop-first? Prompt building often happens at a desk, but the use case of “quickly structuring a question before opening AI” feels mobile.|Design               |Yes                               |

|How do we handle the 10-element framework attribution to CBS / Christopher Frank / Paul Magnone / Oded Netzer?                                                                     |Legal / Product      |Before any public launch          |

|Should session history be local-only (localStorage) or synced to a server? Local is faster to ship; synced enables cross-device use.                                               |Engineering          |Before v1 scope lock              |

-----

## Timeline Considerations

**Phase 1 (v1 MVP):** Guided flow + live preview + copy. No account, no history, no AI inside the app. Can be built as a single-page web app in Lovable in days.

**Phase 2:** Audit mode + question type classifier + session history.

**Phase 3:** AI-powered meta-prompting + bias audit layer + export integrations.

No hard deadlines identified. Recommend targeting a v1 demo within 2 weeks given the Lovable-first build approach and the expiring credits context.

-----

## Appendix: Core Framework Reference

The app is built on two frameworks from the CBS AI class (QI / Leadership Intelligence):

**The 10 Elements of a Good Prompt**

Role, Specificity, Precise Language, Complexity Breakdown, Open-Ended Questions, Tone and Style, Dos and Don’ts, Examples, Output Format, Iteration.

**The 5-Part Prompt Anatomy**

Role/Identity + Context + Prompt (task) + Output (format) + Example.

**The QI Question Types**

Factual (5Ws), Convergent (closed-end), Divergent (open-end, includes Cause and Effect), Evaluative (deep synthesis).

These frameworks are the intellectual backbone of the product experience. All UX copy, coaching prompts, and element descriptions should derive from them.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://think-a-prompt.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f1d7e5c0-766a-4ade-b101-0d982ee4a425).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
