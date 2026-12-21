# Day4 · Give the project poster template to your AI

[中文](海报填写说明.md) · [Template](poster/project-template.html)

Use the blank xipu-press template to design a bilingual poster. Try AI layout first and use the offline tool if needed.

## Demonstration access

The coach supplies campus demonstration URLs and connection values in the course group; each team token is issued privately. Try both an application and a project introduction. Actual QR targets and physical printed scans are separate checks.

## Three prompts for the same project conversation

Give Codex, Claude Code or DeepSeek Harness this guide, the [blank template](poster/project-template.html) and the adjacent logo. Use the FDE Lab theme if xipu-press is installed. The template includes the styles, so installation is optional. Work in a copy.

### 1. Prepare before class

> Read the README, SPEC, run records and cleared images. In one sentence, identify who did what and when. Draft the problem, steps, verified outcome, limitations, next step, contributions, takeaway and version date. Pair Chinese and English throughout, matching facts, numbers and status. Ask only for missing facts. Select one redacted result screenshot and write a bilingual caption. Without a screenshot, describe input, action and output in three short bilingual phrases and identify unfinished steps. Keep this copy for my review and reuse.

### 2. Let AI design the poster

> Use the xipu-press FDE Lab theme and day4/poster/project-template.html. Create index.html in a new folder with fde-lab-logo.png and local images. Choose the focal point, column widths, card order and visual balance. Show the main task with a large screenshot or an inline SVG workflow diagram. Pair Chinese and English in titles, text, captions, diagram labels, credits, status and QR instructions. Keep the portrait A2 page, fonts, palette, top stripes and triangle, original logo and separate QR area. Keep text editable. Never invent results or interfaces. Preserve the original template.

### 3. Verify and deliver

> Use “扫码体验应用 / Try the app” only after a peer independently completes the core task. For unfinished apps, publish the project introduction as described below and use “扫码查看进展 / View progress”. Encode only the verified full URL in black and white with a four-module quiet zone. State network requirements. Leave an unverified destination as a labelled draft. Check both languages, placeholders, clipping and overlaps. Export editable HTML and one A2 PDF page. Decode the QR if possible. If export fails, give me the local HTML and printing steps. Report only checks actually performed.

## Fallback within the ten-minute activity

If the first draft fails or still overflows after one revision, open the [offline tool](poster/offline.html). Copy its prompt into the same AI session and add “Reuse our approved bilingual text and return poster.json with the exact fields and length limits.” Import that file or paste JSON. Shorten flagged fields or enter them manually. Add a PNG/JPEG screenshot or use the automatic bilingual diagram.

Verify the URL before ticking the box. Save an editable copy. In Chrome or Edge print to PDF at A2 portrait, 100%, no margins, backgrounds on and headers/footers off. Check for one page and a complete footer. Keep the editor local. Publish only the project or its introduction. Have a peer check the destination on a second device and scan again after printing.

## Fields

Use two lines per text placeholder, Chinese then English. Show dates, URLs and QR codes once.

PROJECT_NAME / ONE_LINE_PURPOSE: short name and purpose. USER_AND_PROBLEM / WORKFLOW: users, real problem and input-to-result steps. ACTUAL_RESULT / LIMITATIONS_AND_NEXT_STEP: actual progress and gaps, not projected achievements. OPTIONAL_SCREENSHOT: cleared screenshot or workflow diagram with bilingual caption. TEAM_AND_CONTRIBUTIONS: approved names and real roles. STATUS / QR_ACTION: usable app / try app, or progress / view introduction. VERIFIED_URL / QR_BLOCK: tested complete URL and matching real QR image; homepage HTTPS does not prove HTTPS on team ports. VERSION_DATE / RELEASE_STATUS / TAKEAWAY: version, actual status and a concise conclusion.

## Unfinished applications: host the same HTML as the introduction

Fill the template first without QR, put it and logo/images in a static directory and use the existing release route. Coaches check the assigned port before deployment; do not overwrite another team. Open it from another campus device, generate the QR from that actual URL, then update the same page. The template has a mobile layout.

Only if a static container is needed, let AI create this Dockerfile in the project's work copy:

```dockerfile
FROM python:3.12-slim
WORKDIR /site
COPY . .
EXPOSE 8000
CMD ["python", "-m", "http.server", "8000", "--bind", "0.0.0.0"]
```

Include completed index.html and images only, not credentials/restricted materials. Pass container_port=8000 through the existing [release Skill](skill/release/SKILL.md). This remains an introduction, not a deployed business application. If no server destination works, retain the draft and blocker rather than a dead QR.

## Timing

Produce the print-ready file and check the digital destination during class. Physical printing may follow class; organiser/printer capacity determines copies. Any scaled print must be scanned at its final size again. Screen display does not prove physical printing.
