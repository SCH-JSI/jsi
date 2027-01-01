# Paper Trails

A browser-based, single-player simulation of the fictional Office of Community Programmes in Canberra. You coordinate a small change budget. Staff retain responsibility for decisions. Every day the work carries on, with or without you.

[Play on the JSI Shelf](https://sch-jsi.github.io/jsi/projects/paper-trails/)

## First afternoon

Start with community grants or use the game menu to switch to consultation or storm relief. Visit a colleague or select a room. Book two projects and advance a day with N. Space runs or pauses the office when a button does not have focus. The work tray explains delays and lets you reorder projects. A new office replaces the current autosave. Use Save to export a snapshot before changing offices.

Try a second reader for a week, then open Record → Compare. Check what happened to access and waiting times as well as handling errors. Or trace ten files, consult the community and bring the two leads together. Can they put the problem on a single map? A hearing on day 15 is optional. Play can continue indefinitely.

## Running locally

Open index.html in a modern browser or serve the repository as static files. To build a single offline file with no Shelf navigation, run `node build.cjs Paper-Trails.html` from this directory. The web and offline versions keep separate local saves. JSON snapshots include hidden simulation state and can be transferred between them.

Run `node test.cjs` to check ordering, commitments, relationships, review capacity, redress, save and replay, and 6,600 mixed-action days. Run `node compare.cjs` for six intervention strategies across the same 120 starts, each for 35 days. These simulations include missed cases in their diagnostics. Players only see confirmed cases in Record.

## Design choices

The office is a cross-section you can visit. A room is a way to find people, problems and possible work. A day is the unit of institutional change. Rendering and the clock never draw from the model's random stream.

I considered [Phaser scenes](https://docs.phaser.io/phaser/concepts/scenes) for an explorable office with a camera. A small fixed set of rooms fits a native [Canvas animation loop](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Basic_animations) and ordinary accessible HTML controls. That keeps the game portable, even from a local file. The simulation borrows the staged activation idea from [agent models such as Mesa](https://mesa.readthedocs.io/v3.5.2/tutorials/2_agent_activation.html). Explicit phases make the precedence of remediation over research inspectable.

Simulation, audio and saves run on the device. There is no game server, analytics service or AI API. The Shelf and source links navigate to other pages. This is a learning model with invented parameters and fictional actors. It offers no forecasts, legal advice or certification of compliance.

## What the model represents

Each day the model handles corrections, takes new cases, allocates limited review time, schedules projects, allows informal contact, processes cases and records discoveries. Capacity, demand and thresholds are fictional. There is no exchange rate between harms. A live pilot handles at most six files a day for four days. People retain the decision. A confirmed incident stops assisted use and initiates correction. Supplier changes invalidate old evidence. Controls consume time and can intercept mistakes. Consultation may raise the number of known incidents by uncovering previously missed ones.

The default five review slots cover corrections, checks and inquiries. Additional panels add four checks per day. Reserving time for inquiry changes priority. A shared map preserves knowledge when staff rotate. Changing intake reduces rework while consuming time for calls, facilitation or named handovers. Staff contacts are a simplified network. Outside actors appear through questions, complaints, reviews and changes in demand. Incident accounts illustrate outcomes of aggregate flows, without simulating individual lifetime case histories.

The model uses a seeded daily sequence of draws. The comparison office uses the same starting conditions and external draws with no player projects. Divergence follows from changing workloads, contacts and exposure. The comparison runs on demand for up to 2,000 days. It cannot identify a uniquely correct decision or reproduce radical uncertainty. Imported older saves may reflect earlier model settings.

## Conceptual and public sources

Knight and Gigerenzer inform the distinction between estimation and judgement. March informs competition between exploration and routine delivery. Star informs the shared map, Schön the revision of practice and Heifetz the conflict over which problems deserve priority. Snowden and Sarasvathy inform limited experiments. Weick and Sutcliffe inform attention to near misses. Taleb and decision-making under deep uncertainty inform exit costs and stress testing.

The reference library in sources.js distinguishes legislation, policy, guidance, inquiry material, audits and responses. It includes the [Commonwealth Risk Management Policy](https://www.finance.gov.au/about-us/publications/commonwealth-risk-management-policy) and [RMG 211](https://www.finance.gov.au/governance-and-risk/risk-and-insurance/rmg-211-implementing-commonwealth-risk-management-policy). The broad risk concept includes uncertainty and opportunity. The game's distinctions are ways to explore different responses within that framing. Check current instruments and scope before using any material in practice.

## Files and credits

- world.js defines people, settings and projects. model.js owns transitions and serialisable state.
- art.js draws the original pixel artwork. game.js contains controls, panels, local storage and original synthesised office effects. cover.png is a screenshot of the game.
- All staff, cases and institutional correspondence are fictional. Public sources are linked with original editorial annotations. No third-party artwork, recordings or fonts are bundled.
