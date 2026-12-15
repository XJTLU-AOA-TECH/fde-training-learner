# Lesson 4 · Lab and troubleshooting

[中文](实验指导.md) · Start from the operation sheet. No need to copy commands manually.

Use the existing path: build linux/amd64 locally, push to the coach-supplied registry, receiver authenticates/starts and returns URL/logs. Learners do not SSH or install the server receiver.

Missing Docker/Client-only: check running daemon and terminal context; report admin restrictions. HTTP/HTTPS push mismatch: verify the specific course HTTP registry setting and restart, preserving other settings. Manifest/exec-format failures: build linux/amd64 locally with network access. Missing/example connection parameters: obtain real group, registry, receiver and private token. HTTP200 plus ok:false is failure. Started-but-inaccessible: check internal listening port,0.0.0.0,container_port,campus network and allocated external port together; do not switch into another group's port. API/database failures follow the real project's dependencies/configuration/data conditions, not just HTTP200. Wrong QR: regenerate from the tested complete URL, then scan the actual final-size print.

For multi-service compose, coach must confirm mapping/resources/named volumes; the simple script is single-container, not an arbitrary-system deployer. Reproduce, read logs, make limited fixes, update with a new tag without expanding business features. An accessible introduction is not a released app. Unresolved installation/network/service issues remain real blockers for coach-supported scope.
