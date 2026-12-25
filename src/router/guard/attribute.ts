import { useAttributeStore } from '@/store/modules/attribute';
import { useSpecAttributeStore } from '@/store/modules/spec-attribute';
import { localStg } from '@/utils/storage';
import type { Router } from 'vue-router';

export function createAttributeGuard(router: Router) {
  router.beforeEach(async () => {
    const isLogin = Boolean(localStg.get('token'));
    if (isLogin) {
      const attributeStore = useAttributeStore();
      if (!attributeStore.isInitAttributes) {
        await attributeStore.init();
      }
      const specAttributeStore = useSpecAttributeStore();
      if (!specAttributeStore.isInitSpecAttributes) {
        await specAttributeStore.init();
      }
    }
    //next();
  });
}
