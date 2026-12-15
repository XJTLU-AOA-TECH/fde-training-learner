# Day4 · Give the project poster template to your AI

[中文](海报填写说明.md) · [Template](poster/project-template.html)

This is a direct adaptation of the existing xipu-press FDE Lab A2 poster. Keep its palette, typography and layout. Fill content rather than redesigning it; no new design tool or Skill installation is required. The unfilled template is not print-ready.

## Demonstration access

The coach supplies campus demonstration URLs and connection values in the course group; each team token is issued privately. Try both an application and a project introduction. Actual QR targets and physical printed scans are separate checks.

## Copyable instruction

> Read day4/poster/project-template.html, my project, its existing SPEC and actual run records. Produce a completed editable HTML using the existing layout, logo and fixed QR area. Confirm project name, users/problem, workflow, actual progress/gaps, team/contributions, cleared screenshots and final URL. Ask about missing facts; invent nothing.
>
> For an application deployed and actually tried by a non-author, label it as a usable application and use the verified service URL with “Scan to try the application”. For unfinished applications, label it “Project progress”, point to the deployed introduction and say “Scan to view the project introduction”; explicitly retain the application's unfinished status.
>
> Generate a real black/white QR with at least four modules of quiet zone and no logo over it. An unverified URL allows only a visibly labelled draft/QR-pending preview, never a final print. No local file paths or placeholders. Retain campus-network instructions.
>
> Fill all fields and keep editable HTML/logo; use relative or embedded images. Export one A2 page from a browser with backgrounds on, browser headers/footers off and original size. Check readability, clipping and QR clearance. Record actual file, URL, verifier and results. After physical printing, another person scans on a phone before batch printing.

## Fields

PROJECT_NAME / ONE_LINE_PURPOSE: short name and purpose. USER_AND_PROBLEM / WORKFLOW: users, real problem and input-to-result steps. ACTUAL_RESULT / LIMITATIONS_AND_NEXT_STEP: actual progress and gaps, not projected achievements. OPTIONAL_SCREENSHOT: cleared real image or remove the area. TEAM_AND_CONTRIBUTIONS: approved names and real roles. STATUS / QR_ACTION: usable app / try app, or progress / view introduction. VERIFIED_URL / QR_BLOCK: tested complete URL and matching real QR image; homepage HTTPS does not prove HTTPS on team ports. VERSION_DATE / RELEASE_STATUS / TAKEAWAY: version, actual status and a concise conclusion.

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
