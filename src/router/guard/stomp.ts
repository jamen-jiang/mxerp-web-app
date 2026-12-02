import type { Router } from 'vue-router';
import { useStompStore } from '@/store/modules/stomp';
import { localStg } from '@/utils/storage';

export function createStompStoreGuard(router: Router) {
  router.beforeEach(async () => {
    const isLogin = Boolean(localStg.get('token'));
    if (isLogin) {
      const stompStore = useStompStore();
      if (!stompStore.initStompClient) {
        await stompStore.init();
      }
    }
    //next();
  });
}
