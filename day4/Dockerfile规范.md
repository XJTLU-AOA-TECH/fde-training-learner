# 第 4 课 · Dockerfile 与打包规范（一页）

[English](dockerfile-guide.md)

> 发布 Skill 已把本规范 baked 进去，学员不用记；这是给 AI 和验收人的对照单。配套[五行脚手架](demo/Dockerfile.scaffold)。

> 静态网页作品的现成 Dockerfile 见[课前准备包](课前准备包.md)「作品是静态网站时」一节。

## 1 镜像名（命名护栏）
```
$FDE_REGISTRY/fde-<组>:v<N>
```
- 必须 `fde-` 开头（接收端强制）；组＝group1…group5；版本 v1/v2…**只往前递增**，不回滚。

## 2 构建（必须 amd64）
```
docker build --platform linux/amd64 -t $FDE_REGISTRY/fde-<组>:v<N> .
docker push $FDE_REGISTRY/fde-<组>:v<N>
```
- 服务器是 amd64；Apple Silicon Mac 默认 arm64，**忘了 --platform 服务器起不来**。
- 笔记本须配 insecure-registries（$FDE_REGISTRY），否则 push 被拒。

## 3 端口（分清内外）
- **容器内端口**：你自定（如 8000／3000）。三件事缺一不可：① Dockerfile `EXPOSE` 它；② 服务绑 `0.0.0.0`；③ release 时传 `container_port`。
- **对外组端口**：8001–8005，由接收端按组**固定分配**，学员不改。Dockerfile/compose **不要写对外端口**。

## 4 五行模板
`FROM`（能拉到的底子）／`WORKDIR`／`COPY`／`EXPOSE`（容器内口）／`CMD`（启动且绑 0.0.0.0）。

## 5 compose 多服务（带数据库/中间件）
- **只 Web 服务对外**映射组端口（`ports: ["800X:容器口"]`，X 由接收端定）；其余服务（db/redis…）**不写 ports**，靠服务名 DNS 互通。
- 状态持久化用**命名卷**（`volumes: dbdata:/var/lib/...`），**禁宿主路径挂载**（`/host/path:...` 接收端拒绝）。
- **禁 privileged**；资源封顶由接收端加。

## 6 体检清单（验收）
- [ ] FROM 笔记本能拉到；EXPOSE＝监听口；CMD 绑 0.0.0.0
- [ ] 镜像名 fde-<组>:vN；build 带 --platform linux/amd64
- [ ] 容器内端口已声明；对外端口没乱写
- [ ] compose 只 web 对外；命名卷非宿主挂载；无 privileged
- [ ] 外网调用校园网可达（不可达改校内端点或标注）
