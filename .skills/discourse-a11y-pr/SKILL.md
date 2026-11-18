---
name: discourse-a11y-pr
description: Write the title, description and replies for an accessibility pull request to discourse/discourse in Brett's voice. Use whenever preparing, editing or answering on one. Leads with the user impact on screen reader users, then what is fixed and why, then how. Adapted from Brett's Lexical pull requests (facebook/lexical #8908).
---

# Accessibility pull request to discourse/discourse

Brett's way of writing these. The point of every pull request is **what a screen
reader user cannot do or is not told today, and what changes for them**. The code
comes last.

## THE USER IMPACT COMES FIRST, EVERYWHERE

This is the most important rule to Brett. The first thing anyone reads, in the
**title**, the **commit**, the **opening scene of the Why**, and every reply, is the
user impact: **who is not told or cannot do what, today.** The fix and the code come
after. Before showing anything, check:

1. Does the title say what screen reader users are not told or cannot do?
2. Does the Why open on the concrete scene, without repeating the title's words?
3. Could someone who reads only the title tell who is affected and what they miss?

If not, rewrite it. Do not name the component, the role or the mechanism in the
title.

**The title is the impact stated as a fact, in Brett's words.** Form: "Screen reader
users are not told about <what>, such as <plain example>".

- Yes: "A11Y: Screen reader users are not told about failures, such as a failed login"
- No: "A11Y: Tell screen reader users about failures..." (the fix, not the impact)
- No: "A11Y: Announce errors in flash messages as they appear" (the feature)

This departs from Discourse's imperative-mood title guideline on purpose. It was
Brett's decision (2026-11-18). Do not override it with the guideline, and do not
override it with the Lexical rule to name the behaviour. If a rulebook seems to
conflict, ask him; never resolve it silently.

This sits on top of `discourse-pr` (Discourse's commit rules). Where they differ,
this skill wins for the description: Brett chose his own fuller style on
2026-11-17 over Discourse's two-sentence "Previously... This change..." form.

## Rule 0: read their guide, then build in their shape

- Read `AI-AGENTS.md` in the worktree at the start of every pull request. It is
  Discourse's own instruction to agents and it changes. It covers comments, ui-kit,
  sentence case strings, and what to lint.
- Before writing anything, find the nearest existing thing in Discourse and copy
  its form. For the banner that was `d-flash-message`; for announcing it was
  `a11y.announce`. Do not invent a second component or pattern beside it.
- Look for precedent in `git log` before arguing a choice. Treat absence as an
  answer only for what the framework already guarantees.

## Rule 1: impact first, in plain words

Say **screen reader user**. Never "blind user", and never assume the person is blind or
cannot see the screen: people with low vision use screen readers too. Do not write a
sighted versus blind contrast. Say what appears on the screen and what a screen
reader user is told.

The title carries the impact sentence. **The Why must not repeat the title's words.**
It opens straight into the concrete scene that shows the impact, before any
mechanism:

> When someone signs in with the wrong password, an error appears under the form. A
> screen reader user hears nothing. The page changed and they were not told.

Then, in this order:

1. **The experience.** What appears on the screen. What a screen reader user gets
   instead. Name the mechanism exactly ("the wrong password produces an error
   banner; nothing is spoken").
2. **What they wrongly conclude, if anything.** "A screen reader user presses X and hears
   nothing. Their reasonable conclusion is Y, because nothing told them
   otherwise." Say it as a fact about the user, not a guess, in the third person.
3. **What the workaround costs today.** "I have to tab back to the form and read
   around it, every time."
4. **What the fix gives them.** Immediate, without leaving what they are doing.
5. **How it fits what exists.** "The page already announces X. This extends that."

Do not use mechanism words (live region, role, aria) in the first paragraphs. Say
what the person experiences. Mechanism belongs in Shape.

Never explain impact through a guess about the user's confusion. Say the simple
truth: critical information appears and they are not told.

## Rule 2: structure

```
### Why           impact, experience, workaround cost, benefit
### What          the behaviour change, in user terms, with the real spoken text
### Shape         how: files, functions, the existing pattern followed
### What this does not do    the scope boundary, plainly
### Tests         what is asserted; what ran locally and what did not
### A note on ... only if the question shapes THIS pull request
```

- Why first. A reviewer should meet the problem before the solution.
- Examples use real strings a screen reader says, not paraphrase.
- Do not quote figures that measure the wrong thing. A count of banners is a count
  of banners, not a cost.
- Say what ran locally and what did not. Do not imply the full suite ran.

## Rule 3: voice

- The impact is told in the third person, as in the Lexical pull request: "a screen
  reader user presses space and hears nothing", "their reasonable conclusion is", "they have
  to tab back". Not "I hear nothing". The Why is about the user, not about Brett.
- "I" is for what the contributor did or chose: "I pulled the thresholds into one
  function", "I have not touched those here". Never "we" or "our".
- Plain and concrete. Spell out anything invisible. No filler.
- Modality neutral: "screen reader", not "by ear". Braille users read it too.
  Say "should work in braille" until it is confirmed.
- Do not open with thanks except on the first reply to a substantial review. Never
  as filler.
- No AI attribution anywhere: commit, code, description, replies.
- State a position when Brett has one. Never "happy either way" when he is not.

## Rule 3b: tests

- Assert invariants, not snapshots: "the error banner has the role alert".
- Include the negative case. Silence is a requirement. A test that something is
  not announced, or not announced twice, catches the regression nobody sees.
- Cover what the sibling tests cover.

## Rule 4: titles and commits

- Discourse format: `A11Y: <imperative, sentence case>`, no trailing period, one
  line, no commit body. The commit subject equals the pull request title.
- The title is the user impact stated as a fact, in the form above, after the
  `A11Y:` prefix, one line, no trailing period. The commit subject equals the title.

## Rule 5: comments in code

Terse, say why not what, never describe history. Discourse's own rule. The
reasoning goes in the description. A long comment means the idiom is wrong.

## Rule 6: open questions

Only in the pull request if the answer changes what is being merged. A roadmap
question (for example, how to move seventy other banners) goes to a Meta topic,
and only after the first pull request is accepted, so there is a baseline.
State each option's outcome concretely. Say which one Brett prefers.

## Rule 7: replies to reviewers

Short and factual: "Thank you for looking at this." once, then what changed or
the reason it stays. Brett's Lexical replies: "Thank you — switched to X and
removed the comment." Answer the exact question asked. Offer a specific next
step, not a concession.

Follow-ups when a pull request goes quiet: wait several days with CI green, send
one at a time, and keep it short: "Ready for a look when you have time." Never open a
nudge with thanks.

## Rule 8: gates and flow

- Build in a clean sparse worktree from `upstream/main`, never from the fork
  branch.
- Run eslint and prettier on each changed file separately and check each exit
  code. Do not hide an exit code behind a pipe.
- QUnit and the type check do not run on this machine. Say so in Tests.
- Scrub before showing: no `claude|anthropic|copilot|co-authored|generated|assistant`,
  no `we` or `our` in added lines.
- **Show every word before it goes out.** Push, opening a pull request, editing
  one, a GitHub comment, and a Meta post each need Brett's explicit word for that
  item. Run `gh` from the pull request worktree.
- Measure on staging with the automated browser and quote real spoken strings.
- One scenario per pull request. If it is two surfaces, send two.

## Standing facts

- Contributions are individual, in Brett's name, not on behalf of Electro-Jam
  Instruments. The CLA check on Discourse passes for his account.
- Commits are authored as Brett in the pull request worktrees. Never change
  user.name or user.email.
- Everything is editable after opening. Force-push only before anyone has
  commented. After a comment, add commits so their comments still point at code.
  The bot's inline findings count as comments.
- Before starting a second pull request in the same area, wait for the answer to
  any open question the first one raised. Different areas can be open together.
- Discourse's own checks run the full suite. On Brett's fork the backend and
  system suites time out on a free runner. Say what ran, not that all passed.
- Files: the skill lives in `.skills/`; `.claude/skills` is a link to it. Commit
  through `.skills/`.
