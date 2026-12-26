# TauriTavern 2.4 适配版

本分支基于 VisualNoval main。安装包包含完整的 VN 扩展运行文件。请只启用一份 VN，避免重复注入。此分支关闭扩展自动更新，避免被上游版本覆盖。

1. 完全退出 TauriTavern。将原 VisualNoval 文件夹移到 extensions 目录以外备份。保留用户数据，不清除本地存储。
2. 将压缩包中的 VisualNoval 文件夹放进 %APPDATA%\com.tauritavern.client\data\default-user\extensions。确认 VisualNoval 下直接有 manifest.json。
3. 重开酒馆，在扩展设置中找到 Visual Novel。取消「在正文中显示 VN 启动器」会恢复正文，悬浮按钮单独控制。重新打开后会沿用之前的隐藏正文偏好。
4. 在 VN 语音设置选择 Fish Audio。检查 API Key、角色音色 ID 和模型。新配置默认 s3-pro-free，老配置保留之前的选择。收费模型会消耗 API 余额。
5. 「从 Fish Audio 官网刷新模型」通过 TauriTavern 请求 docs.fish.audio 的 TTS 接口文档并缓存模型枚举。刷新不带 API Key，失败保留原列表。语音请求使用 api.fish.audio。首次使用分别允许这两个来源。无需本地 8765 代理。
6. 建议先用一小句试听，再打开电台。若出现 HTTP 错误，请记录状态码并隐藏密钥。回退时退出酒馆，移出本版并放回备份。

模型来源 https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech.md

## 开发

在仓库根目录依次执行以下命令。安装包只使用 extension/index.js、extension/style.css 和 manifest.json。旧正则包和 loader 不在本次发布范围内。

    node app/scripts/build-radio-v3.js
    node app/scripts/build-extension.js
    node app/tests/tauritavern.cjs

模型更新依赖官方 Markdown 中的 OpenAPI 枚举结构。若官网变更格式，需要同步更新解析器。
