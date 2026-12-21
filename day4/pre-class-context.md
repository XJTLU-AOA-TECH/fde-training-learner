# Lesson 4 · Pre-class package

[中文](课前准备包.md) · [Course entry](README.en.md)

23 December 2026, 14:00–16:00 · Chen Zhuang. Learner repository: https://github.com/XJTLU-AOA-TECH/fde-training-learner, day4/.


## Concept map (definitions first; videos beside the term)

This lesson turns your earlier work into something others can open at a campus URL. The main line is: **build a Dockerfile into an image → push it to the registry → the server pulls it and runs a container → you get a URL.**

### Packaging and publishing

- **Docker**: a tool that packs a program together with its runtime environment into an image and runs images as containers. A project that runs on your laptop may fail on another machine with a different runtime or dependency; the image carries that environment along. ▶ Bilibili, "What is Docker" (3-min animation, Chinese): <https://www.bilibili.com/video/BV16AW96VEMS>; Huawei Cloud, "Docker in ten minutes" (Chinese): <https://bbs.huaweicloud.com/blogs/503736>.
- **Image**: the packed "software box" — code, runtime and dependencies, read-only; it is a template, not a running program. ▶ Aliyun developer article, "Images, containers and registries in five minutes" (Chinese): <https://developer.aliyun.com/article/1702777>.
- **Container**: one running instance of an image, with its own process, ports and files. One image can start several containers.
- **Dockerfile**: the packing list — which base to start from (FROM), what to copy in (COPY), what to install (RUN), which port the service uses (EXPOSE), how to start it (CMD).
- **build**: the step that turns the project into an image from the Dockerfile. In `docker build -t fde-<group>:vN .`, `.` means "use the current directory as material".
- **Registry / tag**: a registry stores images; a tag is a version name such as v1, v2. Our naming is `$FDE_REGISTRY/fde-<group>:vN`; rebuild with a new version and only move forward.
- **push / pull**: push sends your image to the registry; pull fetches it back. Here your laptop pushes; the server-side receiver pulls.
- **receiver**: a small service installed by the coach. It receives a release request, checks the team token, pulls the image, starts the container and returns a URL. No SSH or root for learners.
- **release**: not "the code is written", but "the image is running on the server and someone can open a URL". Success needs `ok:true` and a `url` from the script — then open the URL and finish the group's minimum task.

### After it runs

- **Ports and port mapping**: a service listens on a port inside the container (8000 for the demo; check your own project). The server exposes a separate public port, fixed by group: group1→8001 … group5→8005. The number in the URL is the public port, not the container port.
- **0.0.0.0**: the service must listen on 0.0.0.0 (all network interfaces). Binding only 127.0.0.1 accepts local connections only and cannot be reached from outside.
- **linux/amd64**: the server's CPU architecture; Apple Silicon Macs build arm64 by default. Build with `--platform linux/amd64` or the container may not start.
- **volume**: files created inside a container disappear when the container is removed. Put data that must survive a restart (databases, uploads) in a named volume. Host path mounts are not allowed in this course.
- **environment variables / tokens**: settings and keys supplied at run time. `FDE_REGISTRY`, `FDE_RECEIVER`, `FDE_RELEASE_TOKEN` and the group are given privately by the coach; keep them in your terminal or a `.local.env`, never in images or Git.
- **logs**: what the process recorded. When a service cannot start or open, read `docker logs` and the receiver's error before guessing.
- **update**: change → new tag → build → push → release again. Only forward; no rollback in this lesson.
- **compose / multi-service**: if your app needs a database or cache, Compose describes multiple containers (service names act as internal DNS). The default path is one container; ask a coach before multi-service; only the web service gets a public port.

### Two easy misreads

- **HTTP 200 is not success**: the receiver must return `ok:true` and a `url`; then the page must actually open and the minimum task must work. `ok:false` or no `url` is failure even if the script exits normally.
- **HTTP limits some browser features**: APIs such as `crypto.subtle` work only in a secure context (`https://` or `localhost`). The 146 group ports are HTTP: a page may open while JS cannot read its data (group 4 hit this on 17 Dec). Report it as failed.

### Want more? (all optional)

- Bilibili, "What is Docker" (3 min): <https://www.bilibili.com/video/BV16AW96VEMS>
- Bilibili, "40-minute Docker practice": <https://www.bilibili.com/video/BV1THKyzBER6>
- Huawei Cloud, "Docker in ten minutes": <https://bbs.huaweicloud.com/blogs/503736>
- GitHub, Docker — From Beginner to Practice (Chinese open book): <https://github.com/yeasy/docker_practice>

> All optional. Before class, only the poster preflight and Docker/demo checks are needed. Real deployment happens in class after the coach gives connection values privately. No new design app or skill manager is needed.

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
