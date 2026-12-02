// src/types/sockjs.d.ts

/**
 * sockjs-client 的 dist 子路径没有官方类型声明，这里手动补。
 *
 * 说明：
 * - @types/sockjs-client 只声明了 'sockjs-client' 主入口
 * - 但 Vite 项目里直接引 'sockjs-client' 会因 global 未定义而报错，
 *   所以推荐引 'sockjs-client/dist/sockjs.min.js'，需要单独声明。
 */
declare module 'sockjs-client/dist/sockjs.min.js' {
  /**
   * SockJS 构造函数签名。
   *
   * @param url       WebSocket 端点
   * @param protocols 可选的子协议
   */
  const SockJS: new (url: string, protocols?: string | string[]) => WebSocket;

  export default SockJS;
}
