<script setup lang="ts">
import { computed } from 'vue';
import { NConfigProvider, darkTheme } from 'naive-ui';
import type { GlobalComponentConfig, WatermarkProps } from 'naive-ui';
import { useAppStore, useRefStore, useThemeStore } from './store/modules';
import { naiveDateLocales, naiveLocales } from './locales/naive';
import LogView from './views/common/log-view.vue';
import TextView from './views/common/text-view.vue';
import DownloadView from './views/common/download-view.vue';
defineOptions({
  name: 'App',
});

const appStore = useAppStore();
const themeStore = useThemeStore();
const refStore = useRefStore();
const logViewRef = ref();
const textViewRef = ref();
const downloadViewRef = ref();

const naiveDarkTheme = computed(() => (themeStore.darkMode ? darkTheme : undefined));

const naiveLocale = computed(() => {
  return naiveLocales[appStore.locale];
});

const naiveDateLocale = computed(() => {
  return naiveDateLocales[appStore.locale];
});

const watermarkProps = computed<WatermarkProps>(() => {
  return {
    content: themeStore.watermarkContent,
    cross: true,
    fullscreen: true,
    fontSize: 16,
    lineHeight: 16,
    width: 384,
    height: 384,
    xOffset: 12,
    yOffset: 60,
    rotate: -15,
    zIndex: 9999,
  };
});
onMounted(() => {
  refStore.logViewRef = logViewRef;
  refStore.textViewRef = textViewRef;
  refStore.downloadViewRef = downloadViewRef;
});
</script>

<template>
  <NConfigProvider :theme="naiveDarkTheme" :theme-overrides="themeStore.naiveTheme" :locale="naiveLocale" :date-locale="naiveDateLocale" :component-options="themeStore.naiveComponent" class="h-full">
    <AppProvider>
      <RouterView class="bg-layout" />
      <NWatermark v-if="themeStore.watermark.visible" v-bind="watermarkProps" />
    </AppProvider>
  </NConfigProvider>
  <LogView ref="logViewRef"></LogView>
  <TextView ref="textViewRef"></TextView>
  <q-loading :color="themeStore.themeColor" v-model:active="refStore.isLoading" />
  <DownloadView ref="downloadViewRef"></DownloadView>
</template>

<style scoped></style>
