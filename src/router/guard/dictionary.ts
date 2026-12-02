import { useDictionaryStore } from '@/store/modules/dictionary';
import { localStg } from '@/utils/storage';
import type { Router } from 'vue-router';

export function createDictionaryGuard(router: Router) {
  router.beforeEach(async () => {
    const isLogin = Boolean(localStg.get('token'));
    if (isLogin) {
      const dictionaryStore = useDictionaryStore();
      if (!dictionaryStore.isInitComboBoxs) {
        await dictionaryStore.initComboBoxs();
      }
    }
    //next();
  });
}
