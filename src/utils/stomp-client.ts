import SockJS from 'sockjs-client/dist/sockjs.min.js';
import { Client, type IMessage, type StompSubscription, type IFrame } from '@stomp/stompjs';

/**
 * STOMP 客户端配置项接口
 */
export interface StompClientOptions {
  /** STOMP 端点地址（对应服务端 registerStompEndpoints 的路径） */
  url: string;
  /** 动态获取 Token 的工厂函数 */
  accessToken?: () => string | Promise<string>;
  /** 是否启用 SockJS 降级（服务端 withSockJS() 时开启，默认 true） */
  useSockJS?: boolean;
  /**
   * 自动重连间隔数组（毫秒）
   * 示例：[1000, 3000, 5000] 表示依次 1s、3s、5s 后重连
   * 注意：STOMP.js 原生只支持固定重连间隔，这里取数组首个值
   * 不传则默认 [5000]
   */
  retryDelays?: number[];
  /** 客户端发送心跳间隔（毫秒），默认 10000 */
  heartbeatOutgoing?: number;
  /** 期望服务端心跳间隔（毫秒），默认 10000 */
  heartbeatIncoming?: number;
  /** 是否打印 STOMP 调试日志，默认 false */
  debug?: boolean;
  /** Token 失效时的回调，参数为服务端错误码 */
  onTokenExpired?: (reason: string) => void;
}

/**
 * 事件处理器类型（泛型支持）
 */
export type StompEventHandler<T = unknown> = (body: T, raw: IMessage) => void;

/** Token 失效错误码，服务端 AuthChannelInterceptor 里定义 */
const TOKEN_ERROR_CODES = ['TOKEN_EXPIRED', 'TOKEN_INVALID', 'TOKEN_REVOKED'];

/**
 * STOMP 连接状态。
 *
 * 对齐 SignalR 的 HubConnectionState，便于业务层判断。
 */
export enum StompConnectionState {
  /** 未启动 */
  Disconnected = 'Disconnected',
  /** 正在连接 */
  Connecting = 'Connecting',
  /** 已连接 */
  Connected = 'Connected',
  /** 正在重连 */
  Reconnecting = 'Reconnecting',
}

/**
 * Spring WebSocket + STOMP 客户端封装。
 *
 * API 语义对齐 SignalRClient：
 * - start / stop / reconnect 对应 SignalR 的同名方法
 * - on / off 对应订阅 / 取消订阅
 * - send 对应向服务端发送消息
 * - getState / destroy 与 SignalR 保持一致
 */
export default class StompClient {
  /** STOMP 原生连接实例 */
  private connection: Client | null = null;

  /** 事件监听器缓存（destination -> handlers），用于重连后恢复 */
  private readonly eventHandlers = new Map<string, StompEventHandler[]>();

  /** 已激活的订阅（destination -> subscription） */
  private readonly subscriptions = new Map<string, StompSubscription>();

  /** 当前连接状态 */
  private state: StompConnectionState = StompConnectionState.Disconnected;

  /** 是否已经建立过至少一次连接（用于区分首次连接和重连） */
  private hasConnectedOnce = false;

  /** 归一化后的配置 */
  private readonly options: {
    url: string;
    accessToken?: () => string | Promise<string>;
    useSockJS: boolean;
    retryDelays: number[];
    heartbeatOutgoing: number;
    heartbeatIncoming: number;
    debug: boolean;
    onTokenExpired?: (reason: string) => void;
  };

  /** 默认配置（显式声明类型，避免 as const 造成 readonly 不兼容） */
  private static readonly DEFAULT_OPTIONS: {
    useSockJS: boolean;
    retryDelays: number[];
    heartbeatOutgoing: number;
    heartbeatIncoming: number;
    debug: boolean;
  } = {
    useSockJS: true,
    retryDelays: [5000],
    heartbeatOutgoing: 10000,
    heartbeatIncoming: 10000,
    debug: false,
  };

  constructor(options: StompClientOptions) {
    // 合并配置（默认 + 用户配置）
    const finalOptions = {
      ...StompClient.DEFAULT_OPTIONS,
      ...options,
    };

    if (!finalOptions.url) {
      throw new Error('[StompClient] STOMP 端点地址(url)不能为空');
    }

    this.options = finalOptions;

    // 初始化连接（不启动，等调用 start()）
    this.initConnection();
  }

  /**
   * 初始化 STOMP 连接实例。
   */
  private initConnection(): void {
    const { options } = this;

    this.connection = new Client({
      // 使用 SockJS 作为传输层，对应服务端 .withSockJS()
      webSocketFactory: options.useSockJS ? () => new SockJS(options.url) as unknown as WebSocket : undefined,
      ...(options.useSockJS ? {} : { brokerURL: options.url }),

      // 关闭/打开调试日志
      debug: options.debug ? (...args: unknown[]) => console.log('[STOMP]', ...args) : () => {},

      // CONNECT 帧 headers（初始为空，真正连接前在 beforeConnect 里填充）
      connectHeaders: {},

      // 重连间隔，取 retryDelays 首个值
      reconnectDelay: options.retryDelays[0] ?? 5000,

      // 心跳配置
      heartbeatIncoming: options.heartbeatIncoming,
      heartbeatOutgoing: options.heartbeatOutgoing,

      // ========== 连接事件 ==========
      onConnect: () => {
        this.state = StompConnectionState.Connected;
        console.log(`[StompClient] 连接已启动: ${options.url}`);

        // 重连后恢复所有订阅
        this.rebindAllHandlers();

        if (this.hasConnectedOnce) {
          console.log('[StompClient] 重连成功，已恢复订阅');
        } else {
          this.hasConnectedOnce = true;
        }
      },

      onDisconnect: () => {
        this.state = StompConnectionState.Disconnected;
        console.log('[StompClient] 连接正常关闭');
      },

      onStompError: (frame: IFrame) => {
        const msg = frame.headers['message'] ?? '';
        console.error('[StompClient] STOMP 错误:', msg);

        // Token 失效，通知业务层处理（通常是刷新后重连）
        if (TOKEN_ERROR_CODES.includes(msg)) {
          void this.connection?.deactivate();
          this.options.onTokenExpired?.(msg);
        }
      },

      onWebSocketClose: () => {
        if (this.state === StompConnectionState.Connected) {
          this.state = StompConnectionState.Reconnecting;
          console.warn('[StompClient] 正在进行重连...');
        }
      },

      onWebSocketError: event => {
        console.error('[StompClient] 底层连接异常关闭:', event);
      },

      // 每次连接（含重连）前动态获取最新 Token
      beforeConnect: async () => {
        if (!this.connection) return;
        const token = await this.resolveToken();
        this.connection.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {};
      },
    });
  }

  /**
   * 解析 Token。支持同步和异步工厂函数。
   */
  private async resolveToken(): Promise<string | null> {
    if (!this.options.accessToken) return null;
    try {
      return await this.options.accessToken();
    } catch (e) {
      console.error('[StompClient] 获取 Token 失败:', e);
      return null;
    }
  }

  /**
   * 重连后重新绑定所有事件监听器。
   */
  private rebindAllHandlers(): void {
    if (!this.connection) return;

    // 清空旧订阅（STOMP.js 重连后旧 subscription 已失效）
    this.subscriptions.clear();

    this.eventHandlers.forEach((handlers, destination) => {
      const sub = this.connection!.subscribe(destination, (message: IMessage) => {
        handlers.forEach(handler => handler(this.parseBody(message), message));
      });
      this.subscriptions.set(destination, sub);
    });

    console.log(`[StompClient] 已恢复 ${this.eventHandlers.size} 个订阅`);
  }

  // ===================== 公开 API =====================

  /**
   * 启动连接。
   */
  public async start(): Promise<void> {
    if (!this.connection) throw new Error('STOMP 连接未初始化');
    if (this.state === StompConnectionState.Connecting || this.state === StompConnectionState.Connected) {
      return;
    }

    this.state = StompConnectionState.Connecting;
    console.log('开始连接 STOMP...');
    try {
      this.connection.activate();
      // STOMP.js 的 activate 是同步的，连接结果通过 onConnect 回调通知
    } catch (error) {
      console.error('[StompClient] 启动连接失败:', error);
      this.state = StompConnectionState.Disconnected;
    }
  }

  /**
   * 停止连接。
   */
  public async stop(): Promise<void> {
    if (!this.connection) return;
    if (this.state === StompConnectionState.Disconnected) return;

    try {
      await this.connection.deactivate();
      this.eventHandlers.clear();
      this.subscriptions.clear();
      this.state = StompConnectionState.Disconnected;
      console.log('[StompClient] 连接已停止');
    } catch (error) {
      console.error('[StompClient] 停止连接失败:', error);
    }
  }

  /**
   * 手动触发重连（业务层主动调用）。
   *
   * @returns 重连结果
   */
  public async reconnect(): Promise<boolean> {
    if (!this.connection) {
      console.log('重连失败：连接未初始化');
      return false;
    }
    console.log('手动触发重连...');
    try {
      if (this.state !== StompConnectionState.Disconnected) {
        await this.stop();
      }
      await this.start();
      console.log('手动重连成功');
      return true;
    } catch (error) {
      console.log(`手动重连失败: ${(error as Error).message}`);
      return false;
    }
  }

  /**
   * 监听服务端消息（支持泛型指定数据类型）。
   *
   * @param destination STOMP 目的地，如 '/topic/notice' 或 '/user/queue/private'
   * @param handler     消息处理器
   */
  public on<T = unknown>(destination: string, handler: StompEventHandler<T>): void {
    // 绑定到原生连接
    if (this.connection && this.state === StompConnectionState.Connected) {
      const sub = this.connection.subscribe(destination, (message: IMessage) => {
        handler(this.parseBody<T>(message), message);
      });
      this.subscriptions.set(destination, sub);
    }

    // 缓存处理器（用于重连恢复）
    if (!this.eventHandlers.has(destination)) {
      this.eventHandlers.set(destination, []);
    }
    this.eventHandlers.get(destination)!.push(handler as StompEventHandler);
    console.log(`[StompClient] 已监听目的地: ${destination}`);
  }

  /**
   * 移除指定监听。
   *
   * @param destination 目的地
   * @param handler     可选：指定要移除的处理器（不传则移除所有）
   */
  public off<T = unknown>(destination: string, handler?: StompEventHandler<T>): void {
    if (handler) {
      const handlers = this.eventHandlers.get(destination);
      if (handlers) {
        this.eventHandlers.set(
          destination,
          handlers.filter(h => h !== handler)
        );
      }
    } else {
      this.eventHandlers.delete(destination);
    }

    // 如果该目的地已无处理器，取消订阅
    if (!this.eventHandlers.has(destination)) {
      const sub = this.subscriptions.get(destination);
      if (sub) {
        sub.unsubscribe();
        this.subscriptions.delete(destination);
      }
    }

    console.log(`[StompClient] 已移除目的地监听: ${destination}`);
  }

  /**
   * 向服务端发送消息（无返回值）。
   *
   * @param destination STOMP 目的地，如 '/app/chat.public'
   * @param body        消息体
   */
  public async send(destination: string, body: unknown): Promise<void> {
    if (!this.connection) throw new Error('STOMP 连接未初始化');
    if (this.state !== StompConnectionState.Connected) {
      throw new Error('STOMP 未连接，无法发送消息');
    }

    console.log(`发送消息到服务端: ${destination}, 参数: ${JSON.stringify(body)}`);

    try {
      this.connection.publish({
        destination,
        body: JSON.stringify(body),
      });
    } catch (error) {
      console.error(`[StompClient] 发送消息失败 [${destination}]:`, error);
      throw error;
    }
  }

  /**
   * 获取当前连接状态。
   */
  public getState(): StompConnectionState {
    return this.state;
  }

  /**
   * 是否已连接。
   */
  public isConnected(): boolean {
    return this.state === StompConnectionState.Connected;
  }

  /**
   * 销毁客户端（释放资源）。
   */
  public destroy(): void {
    void this.stop().then(() => {
      this.connection = null;
      this.eventHandlers.clear();
      this.subscriptions.clear();
    });
  }

  // ===================== 内部工具 =====================

  /**
   * 解析消息体，非 JSON 原样返回。
   */
  private parseBody<T = unknown>(message: IMessage): T {
    try {
      return JSON.parse(message.body) as T;
    } catch {
      return message.body as unknown as T;
    }
  }
}
