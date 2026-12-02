import { useNotificationStore } from '@/store/modules/notification';
import { localStg } from '@/utils/storage';
import type { Router } from 'vue-router';

export function createNotificationGuard(router: Router) {
  router.beforeEach(async () => {
    const isLogin = Boolean(localStg.get('token'));
    if (isLogin) {
      const notificationStore = useNotificationStore();
      notificationStore.init();
    }
    //next();
  });
}
