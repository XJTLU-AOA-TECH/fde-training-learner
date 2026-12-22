# Lesson 4 · Lab and troubleshooting

[中文](实验指导.md) · [Operation sheet](operation-guide.md)

## Start in your own project

Give your AI workspace the existing SPEC and the [operation sheet](operation-guide.md). Start with this request.

> Follow step 1. Read the course release instructions and script without running them. Identify the files to be packaged, the listening port and the destinations of the image and team token. Do not read or display the token. Wait for my confirmation.

1. **Check the plan.** Compare the team, registry and receiver with the coach’s card. Keep secrets and restricted files out of the build. A static site needs an index.html. Ask the coach before deploying multiple services or persistent data.
2. **Release once.** Follow [step 2 of the operation sheet](operation-guide.md) in your project directory. Enter your token privately. The supplied script builds, pushes and requests startup in one run.
3. **Verify.** Check for HTTP success, `ok:true` and a complete URL. On campus, have a peer use a different device to complete the task. Record the version, URL and outcome.
4. **Make the poster.** Follow the [poster guide](poster-guide.md). If only an introduction is ready, label it as progress. Without a working URL, keep a draft without a QR code.

## Troubleshooting

If a sample opens locally but fails on campus, check the first browser error and whether the feature requires a secure context. Test the real URL with cleared data and consult the coach. Keep browser protections on.

Use the existing path: build linux/amd64 locally, push to the coach-supplied registry, receiver authenticates/starts and returns URL/logs. Learners do not SSH or install the server receiver.

Missing Docker/Client-only: check running daemon and terminal context; report admin restrictions. HTTP/HTTPS push mismatch: verify the specific course HTTP registry setting and restart, preserving other settings. Manifest/exec-format failures: build linux/amd64 locally with network access. Missing/example connection parameters: obtain real group, registry, receiver and private token. HTTP200 plus ok:false is failure. Started-but-inaccessible: check internal listening port,0.0.0.0,container_port,campus network and allocated external port together; do not switch into another group's port. API/database failures follow the real project's dependencies/configuration/data conditions, not just HTTP200. Wrong QR: regenerate from the tested complete URL, then scan the actual final-size print.

For multi-service compose, coach must confirm mapping/resources/named volumes; the simple script is single-container, not an arbitrary-system deployer. Reproduce, read logs, make limited fixes, update with a new tag without expanding business features. An accessible introduction is not a released app. Unresolved installation/network/service issues remain real blockers for coach-supported scope.
