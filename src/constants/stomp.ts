/**
 * STOMP 端点与目的地常量。
 *
 * 约定：
 * - Route      → WebSocket 端点，与 Spring registerStompEndpoints 对应
 * - Notify     → 服务端推送的通知
 * - TaskDone   → 服务端推送的任务结果
 * - TaskSubmit → 客户端发送任务的入口
 */
export const stomp = {
  Notification: {
    /** STOMP 端点路径 */
    Route: 'ws',

    /** 服务端推送通知给指定用户 */
    Notify: '/user/queue/notification.notify',

    /** 服务端推送任务完成结果 */
    TaskDone: '/user/queue/notification.taskDone',

    /** 客户端提交任务 */
    TaskSubmit: '/app/notification.taskSubmit',
  },
} as const;
