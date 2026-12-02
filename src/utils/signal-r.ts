import * as signalR from '@microsoft/signalr';
import { HttpTransportType, HubConnectionState, ITransport } from '@microsoft/signalr';

/**
 * SignalR客户端配置项接口
 */
export interface SignalRClientOptions {
  /** SignalR Hub 服务地址 */
  url: string;
  /** 动态获取 Token 的工厂函数 */
  accessToken?: () => string | Promise<string>;
  // 传输方式 (默认: WebSocket优先，降级为长轮询)
  transportType?: HttpTransportType | ITransport;
  /**
   * 原生自动重连间隔数组（毫秒）
   * 示例：[1000, 3000, 5000] 表示第1次1秒后重连，第2次3秒，第3次5秒
   * 不传则使用官方默认值：[0, 2000, 10000, 30000]
   */
  retryDelays?: number[];
}

/**
 * 事件处理器类型（泛型支持）
 */
export type SignalREventHandler = (...args: any[]) => void;

export default class SignalRClient {
  // SignalR 原生连接实例
  private connection: signalR.HubConnection | null = null;
  // 事件监听器缓存（用于重连后恢复）
  private readonly eventHandlers = new Map<string, SignalREventHandler[]>();
  // 默认配置（重点：明确默认 retryDelays）
  private static readonly DEFAULT_OPTIONS: Required<Omit<SignalRClientOptions, 'url' | 'accessToken' | 'transportType'>> = {
    retryDelays: [0, 2000, 10000, 30000], // SignalR 官方默认重连间隔
  };
  constructor(options: SignalRClientOptions) {
    // 合并配置（默认 + 用户配置）
    const finaloptions = {
      ...SignalRClient.DEFAULT_OPTIONS,
      ...options,
    };
    if (!finaloptions.url) {
      throw new Error('[SignalRClient] Hub 地址(url)不能为空');
    }
    // 配置 Hub 地址和连接选项
    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(finaloptions.url, {
        accessTokenFactory: finaloptions.accessToken,
      })
      .withAutomaticReconnect(finaloptions.retryDelays)
      .build();

    // 绑定连接状态事件
    this.bindConnectionEvents();
  }

  /**
   * 绑定原生连接状态事件
   */
  private bindConnectionEvents(): void {
    // 连接关闭
    this.connection?.onclose(error => {
      if (error) {
        console.error('[SignalRClient] 连接异常关闭:', error);
      } else {
        console.log('[SignalRClient] 连接正常关闭');
      }
    });

    // 正在重连
    this.connection?.onreconnecting(error => {
      console.warn(`[SignalRClient] 正在进行重连...`, error?.message || '网络中断');
    });

    // 重连成功
    this.connection?.onreconnected(connectionId => {
      console.log(`[SignalRClient] 重连成功，新连接ID: ${connectionId}`);
      // 重连后重新绑定所有事件监听器
      this.rebindAllHandlers();
    });
  }
  /**
   * 重连后重新绑定所有事件监听器
   */
  private rebindAllHandlers(): void {
    this.eventHandlers.forEach((handlers, eventName) => {
      // 先清空原有监听，避免重复触发
      this.connection?.off(eventName);
      // 重新绑定所有处理器
      handlers.forEach(handler => {
        this.connection?.on(eventName, handler);
      });
    });
    console.log(`[SignalRClient] 已恢复 ${this.eventHandlers.size} 个事件监听`);
  }

  // ===================== 公开 API =====================
  /**
   * 启动连接
   */
  public async start(): Promise<void> {
    if (!this.connection) throw new Error('SignalR 连接未初始化');
    if (this.connection.state === HubConnectionState.Connecting || this.connection.state === HubConnectionState.Connected) return;
    console.log('开始连接 SignalR...');
    try {
      await this.connection.start();
      console.log(`[SignalRClient] 连接已启动: ${this.connection.baseUrl}`);
    } catch (error) {
      console.error('[SignalRClient] 启动连接失败:', error);
      //throw error;
    }
  }
  /**
   * 停止连接
   */
  public async stop(): Promise<void> {
    if (!this.connection) return;
    if (this.connection.state === HubConnectionState.Disconnected) return;

    try {
      await this.connection.stop();
      this.eventHandlers.clear(); // 清空监听器缓存
      console.log('[SignalRClient] 连接已停止');
    } catch (error) {
      console.error('[SignalRClient] 停止连接失败:', error);
      //throw error;
    }
  }
  /**
   * 【新增】手动触发重连（业务层主动调用）
   * @returns 重连结果
   */
  public async reconnect(): Promise<boolean> {
    if (!this.connection) {
      console.log('重连失败：连接未初始化', 'error');
      return false;
    }
    console.log('手动触发重连...');
    try {
      // 先停止现有连接
      if (this.connection.state !== HubConnectionState.Disconnected) {
        await this.stop();
      }
      // 重新启动连接
      await this.start();
      console.log('手动重连成功');
      return true;
    } catch (error) {
      console.log(`手动重连失败: ${(error as Error).message}`, 'error');
      return false;
    }
  }

  /**
   * 监听服务端事件（支持泛型指定数据类型）
   * @param eventName 事件名称
   * @param handler 事件处理器（可指定泛型类型）
   */
  public on(eventName: string, handler: SignalREventHandler): void {
    // 绑定到原生连接
    this.connection?.on(eventName, handler);

    // 缓存处理器（用于重连恢复）
    if (!this.eventHandlers.has(eventName)) {
      this.eventHandlers.set(eventName, []);
    }
    this.eventHandlers.get(eventName)!.push(handler);
    console.log(`[SignalRClient] 已监听事件: ${eventName}`);
  }

  /**
   * 移除指定事件监听
   * @param eventName 事件名称
   * @param handler 可选：指定要移除的处理器（不传则移除所有）
   */
  public off(eventName: string, handler?: SignalREventHandler): void {
    // 从原生连接移除
    if (handler) {
      this.connection?.off(eventName, handler);
      // 从缓存移除指定处理器
      const handlers = this.eventHandlers.get(eventName);
      if (handlers) {
        this.eventHandlers.set(
          eventName,
          handlers.filter(h => h !== handler)
        );
      }
    } else {
      this.connection?.off(eventName);
      this.eventHandlers.delete(eventName);
    }
    console.log(`[SignalRClient] 已移除事件监听: ${eventName}`);
  }

  /**
   * 向服务端发送请求（无返回值）
   * @param methodName 服务端方法名
   * @param args 传递的参数
   */
  public async send(methodName: string, ...args: any[]): Promise<void> {
    if (!this.connection) throw new Error('SignalR 连接未初始化');
    if (this.connection.state !== HubConnectionState.Connected) throw new Error('SignalR 未连接，无法发送消息');

    console.log(`发送消息到服务端: ${methodName}, 参数: ${JSON.stringify(args)}`);

    try {
      await this.connection.send(methodName, ...args);
    } catch (error) {
      console.error(`[SignalRClient] 发送消息失败 [${methodName}]:`, error);
      throw error;
    }
  }

  /**
   * 调用服务端方法（有返回值，支持泛型）
   * @param methodName 服务端方法名
   * @param args 传递的参数
   * @returns 服务端返回的数据
   */
  public async invoke<T = any>(methodName: string, ...args: any[]): Promise<T> {
    if (!this.connection) throw new Error('SignalR 连接未初始化');
    if (this.connection.state !== HubConnectionState.Connected) throw new Error('SignalR 未连接，无法调用方法');

    console.log(`调用服务端方法（带返回值）: ${methodName}, 参数: ${JSON.stringify(args)}`);

    try {
      return await this.connection.invoke<T>(methodName, ...args);
    } catch (error) {
      console.error(`[SignalRClient] 调用方法失败 [${methodName}]:`, error);
      throw error;
    }
  }

  public getState() {
    return this.connection?.state;
  }
  /**
   * 销毁客户端（释放资源）
   */
  public destroy(): void {
    this.stop().then(() => {
      this.connection = null;
      this.eventHandlers.clear();
    });
  }
}
