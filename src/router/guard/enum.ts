import { useEnumStore } from '@/store/modules/enum';
import { localStg } from '@/utils/storage';
import type { Router } from 'vue-router';

export function createEnumGuard(router: Router) {
  router.beforeEach(async () => {
    const isLogin = Boolean(localStg.get('token'));
    if (isLogin) {
      const enumStore = useEnumStore();
      if (!enumStore.isInitComboBoxs) {
        await enumStore.initComboBoxs();
      }
    }
    //next();
  });
}
