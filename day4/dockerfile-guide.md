# Lesson 4 · Dockerfile and packaging rules

[中文](Dockerfile规范.md) · [Scaffold](demo/Dockerfile.scaffold)

Images use $FDE_REGISTRY/fde-<group>:<new-tag>, with group1–group5, targeting linux/amd64. The real registry comes from the coach, not this public repository. Configure only the issued HTTP registry in the Docker tool before pushing.

For a static website, the ready-to-use Dockerfile is in the [pre-class package](pre-class-context.md), section "If your work is a static website".

Internal port is the application's actual listener: bind0.0.0.0, declare it in EXPOSE and pass the same container_port. EXPOSE documents the port; it does not itself publish it. External8001–8005 are allocated by the receiver/coach, not freely selected. In compose only web exposes the allocated group port; databases use service-name networking. Persistent state uses named volumes, not arbitrary host mounts; no privileged mode. The single-container release script does not automatically handle all compose systems.

AI checks base-image availability, required dependencies, correct COPY scope (exclude credentials), startup command, matching port and target CPU architecture. Use a new version when updating and verify actual task results.
