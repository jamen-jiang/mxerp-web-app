<script setup lang="ts">
import { createTextVNode, defineComponent } from 'vue';
import { useDialog, useLoadingBar, useMessage, useNotification } from 'naive-ui';
import { useLoading } from '../../composables/useLoading';
import { useThemeStore } from '@/store/modules';

defineOptions({
  name: 'AppProvider',
});

const ContextHolder = defineComponent({
  name: 'ContextHolder',
  setup() {
    function register() {
      const themeStore = useThemeStore();
      window.$loadingBar = useLoadingBar();
      window.$dialog = useDialog();
      window.$message = useMessage();
      window.$notification = useNotification();
      window.$loading = useLoading({
        color: themeStore.themeColor,
      });
    }

    register();

    return () => createTextVNode();
  },
});
</script>

<template>
  <NLoadingBarProvider>
    <NDialogProvider>
      <NNotificationProvider :max="3">
        <NMessageProvider>
          <ContextHolder />
          <slot></slot>
        </NMessageProvider>
      </NNotificationProvider>
    </NDialogProvider>
  </NLoadingBarProvider>
</template>

<style scoped></style>
