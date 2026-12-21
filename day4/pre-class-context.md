# Lesson 4 · Pre-class package

[中文](课前准备包.md) · [Course entry](README.en.md)

23 December 2026, 14:00–16:00 · Chen Zhuang. Learner repository: https://github.com/XJTLU-AOA-TECH/fde-training-learner, day4/.

## Poster preflight (about three minutes)

1. Give your AI the [poster prompts](poster-guide.md) and the [blank xipu-press template](poster/project-template.html). Run prompt 1 before class. Bring the paired Chinese and English copy and one cleared screenshot or three workflow steps. No Skill installation is required.
2. Download the raw [offline fallback](poster/offline.html) and open it locally. Change the title and check that the preview updates. This single HTML file needs no network, Docker or installation.
3. In class, let AI design the poster first. If generation fails or the layout still overflows after one revision, import the copy into the fallback. Add a screenshot or use the automatic diagram. Leave publication and QR verification for class.

## Have at least one working computer per team by Tuesday

Everyone should try installing Docker before class. **Bring at least one computer per team** that passes both `docker run --rm hello-world` and `docker build --platform linux/amd64 -t fde-day4-preflight:local .` from `day4/demo/`. Report the number of working computers in the group chat on Tuesday, 22 December.

If your installation fails, bring your latest project and a cleared sample. Share a tested computer and take turns building, deploying and checking the result on another device. If no computer passes, post your OS, failed step and redacted error on Tuesday. Arrange and test a backup computer with a coach before class.

Give this to your existing Codex/Claude Code/DeepSeek Harness: “Read this package and my existing project/SPEC. Ask about OS, administrator access and startup. Check Docker, Python3, curl and a Bash terminal. Build the course demo locally, then inspect my Dockerfile. Use actual outputs, do not change business features or other teams' services. Record actual blockers and help me report one sentence in the course group. Coach supplies connection values; no credentials in Git/screenshots.” Update your existing checkout with git pull rather than rebuilding it.

Before class: (1) Docker has both Client and Server in docker version; docker run --rm hello-world succeeds, or retain the actual download/network error. (2) From day4/demo run docker build --platform linux/amd64 -t fde-day4-preflight:local . — this is local preparation, not deployment. (3) Have AI identify stack, database/services, internal listening port, external APIs and persistent data from your actual project; confirm in the existing SPEC/iteration note, bring a cleared sample and recoverable version. Incomplete prototypes can bring truthful progress for an introduction.

## If your work is a static website

If your work already opens as an `index.html` with local JS, CSS and images, ask AI to create this `Dockerfile` at the project working-copy root:

```dockerfile
FROM python:3.12-slim
WORKDIR /site
COPY . .
EXPOSE 8000
CMD ["python3", "-m", "http.server", "8000", "--bind", "0.0.0.0"]
```

Build with `docker build --platform linux/amd64 -t $FDE_REGISTRY/fde-<group>:v<N> .`, then follow the [operation sheet](operation-guide.md) to push and release with `container_port=8000`. This is only for a static website. If there is an API, database or its own server command, let AI follow [Dockerfile rules](dockerfile-guide.md) and the real start command. Never copy tokens or restricted data into the image.

Install using official [Mac](https://docs.docker.com/desktop/setup/install/mac-install/) or [Windows](https://docs.docker.com/desktop/setup/install/windows-install/) instructions. Choose Apple Silicon/Intel correctly; Windows follows current WSL2/virtualisation/restart requirements ([Microsoft WSL](https://learn.microsoft.com/en-us/windows/wsl/install)). Lack of admin access is a blocker to report, not a reason to pretend success. The release script needs Bash, Docker, Python3 and curl; use Git Bash or configured WSL on Windows, not unadapted Bash commands in PowerShell.

Coach supplies campus host/registry/receiver/group values, with team tokens privately. Use connection.env.example to set actual values in the AI terminal or an ignored day4/<group>.local.env. Never commit real values. Once supplied, add only the actual course HTTP registry to your Docker tool's insecure-registries configuration, preserve existing settings, restart and verify. Without values, do local checks only.

Docker images package code/runtime/dependencies and become running containers. CPU/configuration/network/data conditions still matter. Dockerfile is a recipe; build makes an image, push uploads, the server pulls/starts. Internal and public ports differ; target linux/amd64. Visitors need only a browser. Optional [short animation](https://www.bilibili.com/video/BV16AW96VEMS); no new design app/skill manager required.

Tuesday: report “Ready: Docker and demo build passed; our project is …”, or OS, failing step and actual error, with sensitive data hidden. No new form or formal pre-class deployment required. In class follow the operation sheet, then use poster-guide.md with the same tested URL; never pre-fill physical/actual-user checks.
