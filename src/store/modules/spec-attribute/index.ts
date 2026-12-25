import SpecAttributeApi from '@/api/spec-attribute';
import { SetupStoreId } from '@/enums';
import { defineStore } from 'pinia';

export const useSpecAttributeStore = defineStore(SetupStoreId.specAttribute, () => {
  const isInitSpecAttributes = ref(false);
  const specAttributes = ref<Array<BasicData.SpecAttributeDto>>([]);

  async function init() {
    const { data, isSuccess } = await SpecAttributeApi.getBasicSpecAttributes();
    if (isSuccess) {
      specAttributes.value = data;
      isInitSpecAttributes.value = true;
    }
  }

  async function resetStore() {
    const store = useSpecAttributeStore();
    store.$reset();
  }

  return {
    resetStore,
    specAttributes,
    isInitSpecAttributes,
    init,
  };
});
