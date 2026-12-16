import { setupVueRootValidator } from 'vite-plugin-vue-transition-root-validator/client';
import { createApp } from 'vue';
import App from './App.vue';
import { getLocale, setupI18n } from './locales';
import { setupAppErrorHandle, setupDayjs, setupIconifyOffline, setupLoading, setupNProgress, setupVMdEditor } from './plugins';
import './plugins/assets';
import { setupRouter } from './router';
import { setupStore } from './store';
// import 'default-passive-events';

async function setupApp() {
  setupLoading();

  setupNProgress();

  setupIconifyOffline();

  setupDayjs();

  const app = createApp(App);

  setupAppErrorHandle(app);

  setupStore(app);

  await setupRouter(app);

  setupI18n(app);

  //setupAppVersionNotification();

  setupVMdEditor(app);

  setupVueRootValidator(app, {
    lang: getLocale() === 'zh-CN' ? 'zh' : 'en',
  });

  app.mount('#app');
}

setupApp();
