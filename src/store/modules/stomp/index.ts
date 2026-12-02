/**
 * 定义基于 pinia 的 store 存储
 * 设置相关的 store 数据（STOMP）
 * @author Jamen
 * @since 2022-08-11（原 SignalR 版）
 *        2026-09-20（迁移 STOMP 版）
 */
import { SetupStoreId } from '@/enums';
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { stomp } from '@/constants/stomp';
import { getServiceBaseURL } from '@/utils/service';
import StompClient, { StompConnectionState } from '@/utils/stomp-client';
import { useAuthStore, useRefStore } from '..';
import { NotificationStatusEnum, NotificationTypeEnum } from './shared';

const { otherBaseURL } = getServiceBaseURL(import.meta.env, false);

/** 通知内容 */
interface NotificationContent {
  /** 提示文字 */
  content: string;
  /** 状态：Success / Error */
  status: NotificationStatusEnum;
}

/** 服务端推送通知的消息体 */
interface NotifyPayload {
  /** 通知类型：Message / Log */
  type: NotificationTypeEnum;
  /** 通知内容 */
  data: NotificationContent;
}

export const useStompStore = defineStore(SetupStoreId.Stomp, () => {
  const authStore = useAuthStore();

  // STOMP 实例（不放进 ref，避免 Vue 响应式代理 STOMP 内部对象）
  let stompClient: StompClient | null = null;

  // 计算属性：是否已实例化
  const initialized = ref(false);
  const initStompClient = computed(() => initialized.value);

  // 连接状态（用于 UI 展示）
  const connectionState = ref<StompConnectionState>(StompConnectionState.Disconnected);

  // ========== 通知处理 ==========

  /**
   * 处理服务端推送的通知。
   */
  function handleNotify({ type, data }: NotifyPayload): void {
    switch (type) {
      case NotificationTypeEnum.Message:
        showMessage(data);
        break;
      case NotificationTypeEnum.Log:
        appendLog(data);
        break;
      default:
        console.warn('[Notify] 未知通知类型:', type);
    }
  }

  /**
   * 顶部消息提示。
   */
  function showMessage(data: NotificationContent): void {
    const messageType = data.status === NotificationStatusEnum.Success ? 'success' : 'error';
    window.$message?.create(data.content, {
      type: messageType,
      duration: 5000,
    });
  }

  /**
   * 追加到日志面板。
   */
  function appendLog(data: NotificationContent): void {
    const refStore = useRefStore();
    refStore.logViewRef.appendLog(data.content, data.status === NotificationStatusEnum.Success);
  }

  // ========== 生命周期 ==========

  /**
   * 初始化 STOMP 客户端并建立连接。
   */
  async function init() {
    // 避免重复实例化
    if (stompClient) return;

    // 创建 STOMP 实例
    stompClient = new StompClient({
      url: `${otherBaseURL.demo}${stomp.Notification.Route}`,
      accessToken: () => authStore.token,
      useSockJS: true,
      retryDelays: [1000, 3000, 5000],
      debug: import.meta.env.DEV,
      onTokenExpired: reason => {
        // 刷新和重连都在 axios 拦截器里做，这里只打日志
        console.warn('[STOMP] Token 失效:', reason);
      },
    });

    initialized.value = true;

    // 启动连接
    await stompClient.start();

    // 订阅服务端推送的通知
    stompClient.on<NotifyPayload>(stomp.Notification.Notify, handleNotify);
  }

  /**
   * 手动重连。
   */
  async function reconnect() {
    if (!stompClient || stompClient.getState() === StompConnectionState.Connected) {
      return false;
    }
    return await stompClient.reconnect();
  }

  /**
   * 向服务端发送消息。
   */
  async function send(destination: string, body: unknown) {
    if (!stompClient) {
      throw new Error('[STOMP] 未初始化，无法发送消息');
    }
    await stompClient.send(destination, body);
  }

  /**
   * 通用订阅（供业务组件临时订阅其他目的地）。
   */
  function subscribe<T = unknown>(destination: string, handler: (...args: any[]) => void) {
    stompClient?.on<T>(destination, handler);
  }

  /**
   * 取消订阅。
   */
  function unsubscribe(destination: string, handler?: (...args: any[]) => void) {
    stompClient?.off(destination, handler);
  }

  /** Reset store */
  async function resetStore() {
    if (stompClient) {
      stompClient.destroy();
      stompClient = null;
    }
    initialized.value = false;
    connectionState.value = StompConnectionState.Disconnected;
  }

  return {
    // 状态
    initStompClient,
    connectionState,
    // 方法
    init,
    reconnect,
    send,
    subscribe,
    unsubscribe,
    resetStore,
  };
});
