# Session 3 · Pre-class preparation

[Session guide](README.en.md) · [中文](课前准备包.md)

> **Bring one real task from your team's project.** Give this file to your AI workbench to identify useful concepts and check whether you can run the project.
>
> FDE Training · Everyone Is an FDE · Product design · Wednesday, 16 December 2026 · Linlin Du
>
> [Public learner repository](https://github.com/XJTLU-AOA-TECH/fde-training-learner) · Session 3 materials are in `day3/`.

## How to use this file

1. Give this file to your existing workbench, such as Codex, Claude Code or DeepSeek Harness. Share only approved project material with it.
2. Have AI ask three questions. **Who uses the product? What do they need to accomplish? Where do they still need your help?** Based on your answers, have it explain one or two concepts from the map below using your project.
3. Try the whole task with one approved sample. Have AI help you check the list below and distinguish what you tried, what went wrong and what remains unverified. Save changes for class.

Allow 20–30 minutes. All references are optional. **The instructor will demonstrate the digital twin in class. You do not need to download or study it in advance.**

## This session

In Session 2, the SPEC described how the product should work. This time, see whether someone else can reach the expected outcome independently.

For example, a peer may submit a request twice because they cannot tell whether the first attempt succeeded. Bring that observation. In class, investigate whether the interface failed to give feedback, the request failed to complete, or something else happened.

The first hour covers finding an obstacle, comparing options and checking results. Spend 40 minutes improving your project and asking a peer to retry the task. Use the final 20 minutes to show the before and after versions and any remaining gaps.

## Concept map

### Look at the design through the user's task

| Concept | Meaning | What to look for in your project |
| --- | --- | --- |
| User experience (UX) | What people experience from start to finish. | Where does a peer hesitate or ask for help without guidance? |
| User interface (UI) | What people can see, read and operate. | What should stand out first? Is the next action easy to find? |
| Visual hierarchy and responsive layout | Grouping, type and spacing show priorities. Content rearranges on smaller screens. | Can a mobile user read the content and reach the main action? |
| States and feedback | Indicate progress, success or failure and what to do next. | Does the user keep their input after a failed submission? |
| Specification (SPEC) and acceptance criteria | The expected behaviour and a way to check it. | Make “clearer” observable, for example “A request ID appears after successful submission.” |
| Minimum viable product (MVP) | In this session, a product ready for someone else to try on one complete real task. | Can a peer independently turn the agreed input into the correct outcome? |

### Trace one action through the architecture

After a successful save, close the page and reopen it. Is the data still there? If sharing matters, can a second authorised account see it?

| Concept | Responsibility | What to check |
| --- | --- | --- |
| Front end and back end | The front end presents information and receives actions. The back end handles business rules and permissions. | Does the interface match the actual outcome? |
| Application programming interface (API) | Defines how programs request a capability, supply inputs and receive a result. | Can a user recover if a request fails? |
| Browser storage, databases and file storage | Data can stay in a browser or be managed centrally. A database can record where an attachment lives and who owns it. | Who has access? What must persist across devices? |
| Product form | A desktop web page, mobile app, chat interface or physical device can provide the entry point. | Where is the user? What limits do their screen, connection or device impose? |

<details>
<summary>Additional concepts to look up as needed</summary>

- **Cache, queues and background work.** Caching may help with slow repeated reads. Long tasks may run in the background with a queue if needed. Make progress and failures visible.
- **Search and retrieval.** Try keyword search first. Consider vector retrieval if matching by meaning matters.
- **Gateways, identity and permissions.** Services may share a request entry point. Each service still needs to check who is acting and what they may do.
- **Scheduling, logs and monitoring.** Run tasks on a schedule, record events and investigate failures.
- **Agents, skills and MCP.** An agent may call tools to pursue a goal. A skill packages reusable steps and rules. MCP is a protocol for connecting AI applications to tools or data sources. Check permissions and decide which actions need human confirmation.

Further reading includes [MDN on client and server](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview) and the [MCP architecture overview](https://modelcontextprotocol.io/docs/learn/architecture).

</details>

## Preparation checklist

- [ ] I can describe the user, task, input and expected result in one sentence.
- [ ] I have the current prototype, startup instructions and any existing SPEC or iteration notes. I can recover the original version.
- [ ] I have an approved, redacted sample. I know what must stay out of model inputs and public presentations.
- [ ] My AI workbench opens, has available usage and can work in an authorised copy.
- [ ] I tried a complete task and can describe a hesitation, misclick or need for help. I have labelled unobserved issues as hypotheses.

**If the prototype does not run yet**, bring your current screens, workflow notes or error details. Explain how far you got. If you have no SPEC, identify the input and expected result. A coach can help you choose a starting point in class.

## Optional UI and UX references

| Question | Resource |
| --- | --- |
| Where do I start with interface design? | [Bilibili · UI design workflow (P2)](https://www.bilibili.com/video/BV1k34y1m7Ly?p=2) |
| How do I group and align content? | [Bilibili · Layout and grids (P5)](https://www.bilibili.com/video/BV1k34y1m7Ly?p=5) |
| How do I handle a crowded phone layout? | [Bilibili · Auto layout and responsive design](https://www.bilibili.com/video/BV15A4y1S7Dv/) |
| How can I check feedback and error recovery? | [Nielsen Norman Group · Ten usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) |
| How should forms label inputs and report errors? | [W3C · Forms tutorial](https://www.w3.org/WAI/tutorials/forms/) |

The first two videos are from the same series. These Chinese-language videos cover design fundamentals. Watch only what helps, without installing the software shown.

### Three optional UI skills

| Goal | Tool | What to look for |
| --- | --- | --- |
| Compare design directions | [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Do layout, colour, type and interactions fit this task? |
| Build the chosen interface | [Anthropic · frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Is the hierarchy clear on both wide and narrow screens? |
| Review an existing page | [Vercel · web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | Look at labels, keyboard focus and error messages. |

All three are optional. To try one, follow its official instructions for your workbench. No new skills, databases, design software or hardware are required before class.

## Submit and share

No pre-class form is due. Keep one record per team during class. Use your existing SPEC, iteration notes or the optional [task card](task-card.md). AI may draft, the team checks, and results follow actual trials. Put approved public work in your team folder under `projects/` in the learner repository.

## Boundaries

Use only authorised material. The owner must confirm redactions before public sharing. Keep credentials, restricted business information and personal data out of public repositories and presentations. Mark untested items as unverified and explain any gaps. Deployment and release are covered in Session 4.
