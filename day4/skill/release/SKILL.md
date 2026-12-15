---
name: release
description: Publish the current learner project using the course registry and receiver, then report the actual URL and results. Requires coach-issued connection values and team token.
---

# 发布当前项目 / Release the current project

Read the learner's existing SPEC and actual startup first. Do not add business features. From connection.env.example obtain the variable names, not real credentials. Coach privately supplies FDE_REGISTRY, FDE_RECEIVER, FDE_RELEASE_TOKEN and group1–group5. Keep real values outside Git/screenshots. If any are absent or still example placeholders, ask; never guess another group's token or port.

Check Docker running, Python3, curl and Bash (Git Bash/configured WSL on Windows). Inspect the actual Dockerfile and dependencies: target linux/amd64, bind0.0.0.0, match EXPOSE/listener/container_port; preserve existing required data. Do not COPY credentials into images.

From the learner's actual project directory, run the supplied script by its resolved absolute path:

```bash
bash <course-checkout>/day4/skill/release/release.sh <group> "" <new-tag> <internal-port>
```

It builds, pushes and calls the receiver. Both HTTP failure and JSON ok:false/missing URL fail. Only a receiver response with ok:true and URL allows proceeding; it is not business acceptance. If the script fails, diagnose actual output, make the smallest fix and retry with a new tag. Do not hide failures or invent evidence.

Open the actual returned URL on campus and perform the project's minimum task. Use a coach-supplied domain only after verifying its exact protocol/port reaches the same project. For an unfinished app follow the supplied poster guide to publish an honest static introduction, not a fake completed app.

Report actual version/image, returned URL, task result/gaps and any necessary logs in existing team records. Generate the poster only from confirmed project facts and a verified destination. No host SSH/root for learners. Multi-service compose needs the coach-confirmed route, not this single-container script.
