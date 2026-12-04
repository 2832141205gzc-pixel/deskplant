# 官网下载统计

统计仅包含 DeskPlant 官网 Windows 软件按钮触发的下载。CNB 直链与备用入口都记录发起次数，备用分段下载还会在完整接收并校验 SHA-256 后记录一次完成。完成数包含在发起数里，不能再加到总次数上。指南 PDF、分享卡、文件直链和浏览器未上报的操作不会计数。

## 部署

登录 Cloudflare 后，从此目录部署 Worker。首次部署会绑定 D1 数据库，统计服务会在首次访问时初始化计数表。

```powershell
pnpm dlx wrangler deploy
```

在 `website/src/config/site.ts` 更新 `downloadStatsUrl`，然后重建并发布官网。直接打开 Worker 根地址查看累计次数。统计从官网启用上报开始，数据库只保存各事件的累计次数。
