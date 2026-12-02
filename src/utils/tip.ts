import { NLog } from 'naive-ui';

export const notification = (title?: string, message?: string) => {
  if (message) {
    const content = () => {
      return h(NLog, {
        log: message,
        rows: 10,
      });
    };
    window.$notification?.info({ duration: 0, closable: true, title: title ?? '提示', content });
  }
};
