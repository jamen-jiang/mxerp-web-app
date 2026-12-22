# ky 版请求层（可行性验证）

本目录是 **alova → ky** 的独立实现，**没有被任何业务代码引用**，不影响现有构建。

## 目录

| 文件           | 作用                                                       |
| -------------- | ---------------------------------------------------------- |
| `index.ts`     | 单例：baseURL / 20 分钟超时 / qs 参数序列化（与 alova 版一致） |
| `request.ts`   | `Request` 类：Get / Post / Put / Delete / Upload / Download / Blob |
| `download.ts`  | `DownloadTask`：对齐下载弹窗用到的 `then/catch/abort/onDownload` |
| `error.ts`     | `RequestError` + 状态码兜底文案                             |
| `shared.ts`    | Authorization、全局 message                                |
| `types.ts`     | 配置 / 进度 / 下载结果类型                                  |

## 与 alova 版本的行为对齐

- 后端统一 HTTP 200 + `ApiResult` 信封：`isSuccess === false` 时抛 `RequestError(message)`。
- 401：先 `authStore.resetStore()` 再抛错。
- 非 2xx：优先用信封 `message`，否则按状态码兜底（原文案照搬）。
- `params`：过滤 `''` / `null` / `undefined`，数组 `qs` `arrayFormat: 'repeat'`。
- `Upload`：`toFormData` + fetch 自动生成 multipart boundary（不再手写 `Content-Type`）。
- 下载：`200 + JSON/text` 视为失败；`Content-Disposition` 优先 `filename*`；`onDownload` 用 ky 的 `onDownloadProgress`。
- `showLoading`：与 alova 版相同的引用计数 + 全局 loading。
- `retry: 0`：ky 默认会重试幂等请求，这里显式关闭，与现有 axios 行为一致。

## 与 alova 版本的差异（接入时要处理）

1. 错误类型从 `AxiosError` 变成 `RequestError`：`src/plugins/app.ts` 的 `isAxiosError` 判断、`download-view.vue` 的 catch 类型要改。
2. 下载任务不再是 alova `Method`：弹窗 `openDialog` 参数改成 `DownloadTask`，事件字段是 `{ loaded, total }`（total 可能为 0，需要按不确定进度处理）。
3. 上传进度不可用（浏览器 fetch 限制；当前项目没有上传进度条，无影响）。
4. token 刷新：alova 版本来就是注释掉的，这里同样没实现（401 直接 resetStore）。

## 接入步骤（确认可行后再做）

1. 把 `src/api/**` 的 `import Alova from '@/alova'` 换成 `import Ky from '@/ky'`（方法同名，可批量替换）。
2. 下载弹窗 `download-view.vue` 的 `openDialog(method)` 改为 `openDialog(task)`；`onDownload` 事件字段改为 `{ loaded, total }`；关闭时 `task.abort()`。
3. 下载弹窗已由 `Request.Download()` 直接调用 `refStore.downloadViewRef?.openDialog(task)`，无需额外注册。
4. `src/plugins/app.ts`：`isAxiosError(err)` → `isRequestError(err)`；`unhandledrejection` 同理。
5. 删除 `alova` / `@alova/adapter-axios` / `axios` 依赖，删除 `src/alova`。
6. 手测：登录 401、导出下载（成功 / 后端返回 JSON 失败 / 大文件进度）、上传、params 空值与数组、并发 loading。

## 依赖

需要 `ky@2.3.0`。本次验证只在本地 `node_modules` 装了 ky，**没有写入 `package.json` / `pnpm-lock.yaml`**（`pnpm add` 会顺带重新解析 lockfile，产生 900+ 行无关 diff，先回滚了）。确认采用后执行 `pnpm add ky@2.3.0 --store-dir E:/Node/pnpm-store`。
