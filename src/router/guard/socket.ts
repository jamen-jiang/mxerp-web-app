import { useSocketStore } from '@/store/modules/socket';
import type { Router } from 'vue-router';

export function createSocketGuard(router: Router) {
  router.beforeEach(async () => {
    const socketStore = useSocketStore();
    if (!socketStore.initSocket) {
      socketStore.init();
    }
    //next();
  });
}
