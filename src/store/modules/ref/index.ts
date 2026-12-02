import { defineStore } from 'pinia';
import { SetupStoreId } from '@/enums';

export const useRefStore = defineStore(SetupStoreId.Ref, () => {
  const logViewRef = ref();
  const textViewRef = ref();
  const spinViewRef = ref();
  const downloadViewRef = ref();
  const isLoading = ref(false);
  const showLoading = () => {
    isLoading.value = true;
  };
  const hideLoading = () => {
    isLoading.value = false;
  };
  return {
    textViewRef,
    logViewRef,
    spinViewRef,
    downloadViewRef,
    isLoading,
    showLoading,
    hideLoading,
  };
});
