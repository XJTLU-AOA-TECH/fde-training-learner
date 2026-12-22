# Lesson 4 · Release → poster → peer check

[中文](操作单.md) · [Entry](README.en.md) · [Troubleshooting](lab-guide.md)

Continue your own project/SPEC and AI conversation. The course folder is reference material. Use about 45 min to release, then 30 min for poster/digital scan (~10) and presentations (~20), then 5 min buffer; keep existing notes instead of duplicate forms.

1. Choose one publisher and a peer task. In the original project, give the agent this sheet and the SPEC. Ask it to read the course day4/skill/release/SKILL.md and release.sh without running them. Ask which directory and files it will package, which port the app uses, and where the image and team token go. Do not read or display the token. Compare the plan with your coach’s card. Exclude credentials and restricted files. Check group1–group5, the actual internal port (8000 for the demo/static introduction), and the assigned external port (8001–8005).
2. Read skill/release/SKILL.md. AI checks Dockerfile base/dependencies/start/port/0.0.0.0, external calls and persistent data. For complex multi-service projects, confirm the supported route with the coach instead of pretending single-container release covers it. After confirming the plan, ask the agent to prepare the Dockerfile, exclusions and one command with a fresh tag. Check only whether the variables are set. Supply the token privately, never in chat, Git, command arguments or on screen.

For static sites, prepare a clean directory with `index.html` and cleared assets only. Never package the whole course repository.

**Manual fallback.** Ask the agent to fill in the script path and a fresh tag below. Run the whole block from your project build directory in Bash (on Mac, enter `bash` first; on Windows use Git Bash or configured WSL). Enter your team values when prompted. Type the token privately at the last prompt. It stays hidden. Skip this if the agent already published.

```bash
(
  set -e
  read -rp 'Group: ' FDE_GROUP
  read -rp 'Registry: ' FDE_REGISTRY
  read -rp 'Receiver: ' FDE_RECEIVER
  read -rp 'Internal port: ' FDE_CONTAINER_PORT
  read -rsp 'Team token: ' FDE_RELEASE_TOKEN
  echo
  export FDE_REGISTRY FDE_RECEIVER FDE_RELEASE_TOKEN
  bash "<course-checkout>/day4/skill/release/release.sh" "$FDE_GROUP" "" "<new-tag>" "$FDE_CONTAINER_PORT"
)
```

This builds amd64, pushes and asks the receiver to start. Inspect HTTP and JSON ok/url; on failure diagnose, limit fixes and use a new tag. AI/exit-code success is not task acceptance. No credentials in Git/screenshots.
3. Open the returned complete URL and perform the existing SPEC's task. Before using a supplied domain, verify it reaches the same project with the correct protocol/port; homepage HTTPS does not establish port HTTPS. Record URL/version/results. If no usable app exists, publish an honest introduction using the same poster template and guide. Failed hosting retains a draft/blocker, never a dead QR.
4. Ask AI to draft purpose/users/workflow/actual outcomes/team from project evidence, confirm facts, then follow the [three prompts](poster-guide.md) to adapt the xipu-press layout in Chinese and English. Export editable HTML and a single A2 PDF with a verified QR. Use the [offline tool](poster/offline.html) if needed. App QR means try the app; introduction QR means view progress. Unverified/placeholder/local-file destinations are not final print outputs.
5. Give a non-author the task and QR without coaching. Apps must complete the minimum task; introductions truthfully show progress/gaps. Digital files are made in class, physical printing may follow and requires a final-size phone scan. Add version/URL, app-or-intro status, actual peer result/gaps, poster location and physical-scan status to existing records. Submit only cleared material in projects/group-0X; restricted data/code/credentials stay authorised.
