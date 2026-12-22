#!/usr/bin/env bash
# 发布 Skill 助手（单容器）：build(--platform amd64)→push→调接收端（带 container_port）→回报 URL/日志。
# 用法: bash release.sh <组> <令牌> <版本> [container_port=8000] [registry=FDE_REGISTRY] [receiver=FDE_RECEIVER]
set -euo pipefail
GROUP="${1:?组（group1 至 group5，或 demo 讲师演示）}"; TOKEN="${FDE_RELEASE_TOKEN:-${2:-}}"; VER="${3:?版本}"
CPORT="${4:-8000}"; REG="${5:-${FDE_REGISTRY:-}}"; RCV="${6:-${FDE_RECEIVER:-}}"
[[ "$GROUP" =~ ^(group[1-5]|demo)$ ]] || { echo "组号须为 group1 至 group5，或 demo（讲师演示）" >&2; exit 2; }
[[ -n "$TOKEN" ]] || { echo "请向教练领取本组令牌，用 FDE_RELEASE_TOKEN 或第二个参数提供" >&2; exit 2; }
[[ "$VER" =~ ^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$ ]] || { echo "版本 tag 无效" >&2; exit 2; }
[[ "$CPORT" =~ ^[0-9]+$ ]] && (( CPORT >= 1 && CPORT <= 65535 )) || { echo "容器端口须为 1–65535" >&2; exit 2; }
command -v python3 >/dev/null || { echo "需要 Python 3 解析发布结果，请让 AI 工作台检查环境" >&2; exit 2; }
[[ -n "$REG" && -n "$RCV" ]] || { echo "请按教练连接说明设置 FDE_REGISTRY 与 FDE_RECEIVER，或传入第5/6参数" >&2; exit 2; }
[[ "$REG" != *'<'* && "$RCV" != *'<'* && "$REG" != *'.invalid'* && "$RCV" != *'.invalid'* ]] || { echo "连接参数仍是示例，不能发布" >&2; exit 2; }
command -v docker >/dev/null || { echo "请先安装并启动 Docker" >&2; exit 2; }
command -v curl >/dev/null || { echo "需要 curl；Windows 请用 Git Bash 或已配置 WSL 终端" >&2; exit 2; }
IMAGE="$REG/fde-$GROUP:$VER"
echo "== build (linux/amd64) =="; docker build --platform linux/amd64 -t "$IMAGE" .
echo "== push =="; docker push "$IMAGE"
echo "== release (container_port=$CPORT) =="
PAYLOAD=$(FDE_TOKEN="$TOKEN" python3 -c 'import json,os,sys; print(json.dumps({"token":os.environ["FDE_TOKEN"],"group":sys.argv[1],"image":sys.argv[2],"container_port":int(sys.argv[3])}))' "$GROUP" "$IMAGE" "$CPORT")
RESPONSE=$(curl --noproxy '*' -fsS -X POST "$RCV/release" -H "Content-Type: application/json" --data-binary "$PAYLOAD")
printf '%s' "$RESPONSE" | python3 -c 'import json,sys; d=json.load(sys.stdin); print(json.dumps(d,ensure_ascii=False)); sys.exit(0 if d.get("ok") is True and d.get("url") else 1)'
echo "接收端已接受发布。还须用完整 URL 打开页面并完成项目核心任务，才算可用。"
