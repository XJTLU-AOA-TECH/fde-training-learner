# Lesson 4 · Pre-class package

[中文](课前准备包.md) · [Course entry](README.en.md)

23 December 2026, 14:00–16:00 · Chen Zhuang. Learner repository: https://github.com/XJTLU-AOA-TECH/fde-training-learner, day4/.


## Concept map (this lesson)

This lesson turns your previous work into something others can open at a campus URL:

**build on your laptop → push to an image registry → the server pulls and runs a container → you get a URL.**

You do not need to memorise this. Skim it, then come back when a term appears.

| Concept | What it is | How it is used here |
| --- | --- | --- |
| **Image** | A read-only template holding code, runtime and dependencies. | Built from your Dockerfile; named `fde-<group>:vN`. |
| **Container** | A running instance of an image, with its own process, ports and persistent data. | What actually runs on the server and what visitors reach. |
| **Dockerfile** | The recipe for an image: `FROM`, `WORKDIR`, `COPY`, `RUN`, `EXPOSE`, `CMD`. | Have AI inspect your project's Dockerfile; do not change business features to suit it. |
| **build** | `docker build -t name:tag .` builds an image from the Dockerfile and the current directory (build context). | `docker build --platform linux/amd64 -t ... .` |
| **registry / tag** | A registry stores images; a tag is one version name (e.g. `v1`, `v2`). | Use `$FDE_REGISTRY/fde-<group>:vN`; rebuild with a new version. |
| **push / pull** | Push uploads a local image to the registry; pull downloads it. | You push from your laptop; the server-side receiver pulls and starts it. |
| **receiver** | A coach-installed service: checks the team token → `docker pull` → `docker run` → returns `{"ok":true,"url":...}`. | Called by `release.sh` in the release Skill; learners do not use SSH or root. |
| **container port / public port** | The port your process listens on inside the container / the port published on the server. | Listen on `0.0.0.0:<container-port>` (8000 for demo/static); public ports are fixed: group1→8001 … group5→8005. |
| **0.0.0.0** | Binds to all interfaces; `127.0.0.1` is loopback only. | Bind `0.0.0.0`, or the port mapping cannot reach your service. |
| **linux/amd64** | The server architecture; Apple Silicon builds arm64 by default. | Add `--platform linux/amd64`, or the server may fail with `exec format error`. |
| **volume / persistence** | A container's writable layer disappears with it; a volume stores data outside. | Use named volumes (e.g. `dbdata:/var/lib/...`); host path mounts are not allowed in this course. |
| **env vars / tokens** | Runtime configuration given later; never baked into an image or committed. | `FDE_REGISTRY`, `FDE_RECEIVER`, `FDE_RELEASE_TOKEN`, group; supplied privately by coaches; keep in your terminal or a `.local.env`. |
| **logs** | Records of what the process did: evidence of health or failure. | `docker logs` / logs returned by the receiver; read the real error before changing code. |
| **update** | Move forward: edit → new tag → build / push / release again. | Publish again as `v2`; no rollback in this lesson. |
| **compose / multi-service** | Describes multiple containers; service names act as internal DNS. | Single container is the default path; ask a coach first for multi-service. Only the web service gets public ports. |

### Two traps

- **HTTP 200 is not success.** The receiver must return `ok:true` and a `url`; then open the actual URL and complete your group's minimum task. `ok:false` or a missing `url` means failure.
- **HTTPS and browser APIs.** APIs such as `crypto.subtle` work only in a secure context (`https://` or `localhost`). The 146 group ports are HTTP: a page may open while its JavaScript fails to read data — group 4 hit this in the 17 Dec live check. Mark it failed; do not treat HTTP 200 as success.
- Group ports are reachable only on the campus network; visitors need only a browser, not Docker.

### Optional reading

[Docker in 3 minutes (Bilibili, Chinese)](https://www.bilibili.com/video/BV16AW96VEMS) · [What is a container?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/) · [What is an image?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-an-image/) · [Dockerfile reference](https://docs.docker.com/reference/dockerfile/) · [Building best practices](https://docs.docker.com/build/building/best-practices/) · [Publishing ports](https://docs.docker.com/engine/network/port-publishing/) · [Volumes](https://docs.docker.com/engine/storage/volumes/) · [Compose](https://docs.docker.com/compose/) · [docker/awesome-compose](https://github.com/docker/awesome-compose) · [awesome-docker](https://github.com/veggiemonk/awesome-docker) · [Docker Learn](https://docs.docker.com/learn/)

> Videos and GitHub repositories are optional. Before class, finish only the poster preflight and Docker/demo checks. Real deployment happens in class, when connection values and team tokens are supplied privately.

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

Tuesday: report “Ready: Docker and demo build passed; our project is …”, or OS, failing step and actual error, with sensitive data hidden. No new form or formal pre-class deployment required. In class follow the operation sheet, then use poster-guide.md with the same tested URL; never pre-fill physical/actual-user checks.
