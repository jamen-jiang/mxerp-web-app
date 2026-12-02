export {};

declare global {
  export interface Window {
    /** NProgress instance */
    NProgress?: import('nprogress').NProgress;
    /** Loading bar instance */
    $loadingBar?: import('naive-ui').LoadingBarProviderInst;
    /** Dialog instance */
    $dialog?: import('naive-ui').DialogProviderInst;
    /** Message instance */
    $message?: import('naive-ui').MessageProviderInst;
    /** Notification instance */
    $notification?: import('naive-ui').NotificationProviderInst;
    /** Dialog instance */
    $modal?: import('naive-ui').ModalProviderInst;
    /** Loading  instance */
    $loading?: import('@rascoder/vue-loading').PluginApi; // 👈 加上这一条
  }

  /** Build time of the project */
  export const BUILD_TIME: string;
}
