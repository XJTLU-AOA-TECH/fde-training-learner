# Lesson 4 · Release → poster → peer check

[中文](操作单.md) · [Entry](README.en.md) · [Troubleshooting](lab-guide.md)

Continue your own project/SPEC and AI conversation. The course folder is reference material. Use about45min to release, then30min for poster/digital scan (~10) and presentations (~20), then5min buffer; keep existing notes instead of duplicate forms.

1. Ask AI to inspect the real project, environment, coach-issued group/token, startup and internal port, without adding business features. Confirm the minimum task a peer should perform. Group is group1–group5. Internal port matches the app (course demo/Python static intro=8000); external8001–8005 are allocated by coach.
2. Read skill/release/SKILL.md. AI checks Dockerfile base/dependencies/start/port/0.0.0.0, external calls and persistent data. For complex multi-service projects, confirm the supported route with the coach instead of pretending single-container release covers it. With FDE_REGISTRY, FDE_RECEIVER and FDE_RELEASE_TOKEN set privately, from the actual project directory run:

```bash
bash <course-checkout>/day4/skill/release/release.sh <group> "" <new-tag> <internal-port>
```

This builds amd64, pushes and asks the receiver to start. Inspect HTTP and JSON ok/url; on failure diagnose, limit fixes and use a new tag. AI/exit-code success is not task acceptance. No credentials in Git/screenshots.
3. Open the returned complete URL and perform the existing SPEC's task. Before using a supplied domain, verify it reaches the same project with the correct protocol/port; homepage HTTPS does not establish port HTTPS. Record URL/version/results. If no usable app exists, publish an honest introduction using the same poster template and guide. Failed hosting retains a draft/blocker, never a dead QR.
4. Ask AI to draft purpose/users/workflow/actual outcomes/team from project evidence, confirm facts, then follow the [three prompts](poster-guide.md) to adapt the xipu-press layout in Chinese and English. Export editable HTML and a single A2 PDF with a verified QR. Use the [offline tool](poster/offline.html) if needed. App QR means try the app; introduction QR means view progress. Unverified/placeholder/local-file destinations are not final print outputs.
5. Give a non-author the task and QR without coaching. Apps must complete the minimum task; introductions truthfully show progress/gaps. Digital files are made in class, physical printing may follow and requires a final-size phone scan. Add version/URL, app-or-intro status, actual peer result/gaps, poster location and physical-scan status to existing records. Submit only cleared material in projects/group-0X; restricted data/code/credentials stay authorised.
