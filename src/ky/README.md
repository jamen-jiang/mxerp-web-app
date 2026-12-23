# ky 请求层

`src/ky` 是全局唯一的 `ky.create()` 单例和一层薄对象封装，所有 `src/api/**` 直接调用 `Ky`。

## 文件

| 文件          | 作用                                                                 |
| ------------- | -------------------------------------------------------------------- |
| `index.ts`    | `Ky` 薄对象：`get/post/put/delete/upload/download/blob`               |
| `hooks.ts`    | `beforeRequest`（Authorization、loading）/ `afterResponse` / `beforeError` |
| `options.ts`  | `toKyOptions` / `toKyBodyOptions` / `toKyUploadOptions`（内部使用）      |
| `download.ts` | `DownloadTask` 与下载实现                                            |
| `error.ts`    | `RequestError` + 状态码兜底文案                                        |
| `shared.ts`   | Authorization、全局 message                                          |
| `types.ts`    | `KyRequestConfig` / 进度 / 下载结果类型                               |

## 用法

```ts
Ky.get<Base.PagedResultDto<XxxDto>>(url, { params, showLoading: true })
Ky.post<number>(url, data, { showLoading: true })
Ky.put<number>(url, data, { showLoading: true })
Ky.delete<number>(url, data, { showLoading: true })
Ky.upload<AttachmentDto>(url, data, { showLoading: true })

Ky.download(url, data)
Ky.blob(url, data, { showLoading: true })
```

`KyRequestConfig`：`{ params?, headers?, showLoading?, signal? }`。`toKy*Options` 只在 `src/ky` 内部使用，不对外导出。

## 行为

- 后端统一 HTTP 200 + `ApiResult` 信封：`isSuccess === false` 时抛 `RequestError(message)`。
- 401：先 `authStore.resetStore()` 再抛错。
- 非 2xx：优先用信封 `message`，否则按状态码兜底。
- `params`：过滤 `''` / `null` / `undefined`，数组按 `qs` 的 `arrayFormat: 'repeat'` 展开。
- 下载：`200 + JSON/text` 视为失败；`Content-Disposition` 优先 `filename*`；进度走 ky 的 `onDownloadProgress`。
- `showLoading`：`beforeRequest` / `afterResponse` / `beforeError` 共享同一份引用计数 + 全局 loading。
- `retry: 0`、`throwHttpErrors: false`。
