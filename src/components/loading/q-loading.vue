<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, nextTick, computed } from 'vue';
import * as loaders from './components';
import { loadingProps } from './types';

// ============ Props ============
const props = defineProps(loadingProps);

const emit = defineEmits<{
  (e: 'update:active', value: boolean): void;
  (e: 'show'): void;
  (e: 'hide'): void;
  (e: 'cancel'): void;
}>();

// ============ 内部状态 ============
const internalActive = ref(props.active);
const originalOverflow = ref('');
let focusTarget: Element | null = null;

// ============ 滚动控制 ============
const lock = () => {
  if (typeof document !== 'undefined' && props.lockScroll) {
    originalOverflow.value = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
};
const unlock = () => {
  if (typeof document !== 'undefined' && props.lockScroll) {
    document.body.style.overflow = originalOverflow.value;
  }
};

// ============ 焦点管理 ============
const saveFocus = () => {
  if (typeof document !== 'undefined') {
    focusTarget = document.activeElement;
  }
};
const restoreFocus = () => {
  if (focusTarget && typeof (focusTarget as HTMLElement).focus === 'function') {
    nextTick(() => (focusTarget as HTMLElement).focus());
  }
};

// ============ 取消处理 ============
const handleCancel = () => {
  if (props.canCancel) {
    internalActive.value = false;
    props.onCancel?.();
    emit('cancel');
  }
};
const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') handleCancel();
};

// ============ 监听 active ============
watch(
  () => props.active,
  val => {
    internalActive.value = val;
    if (val) {
      emit('show');
      saveFocus();
      lock();
    } else {
      emit('hide');
      unlock();
      restoreFocus();
    }
  },
  { immediate: true }
);
watch(internalActive, val => emit('update:active', val));

// ============ 动态加载器组件 ============
const loaderComponent = computed(() => {
  return (loaders as Record<string, any>)[props.loader] || loaders.RotateSquare;
});

// ============ 生命周期 ============
onMounted(() => {
  if (props.active) {
    saveFocus();
    lock();
  }
  document.addEventListener('keydown', onKeydown);
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown);
  unlock();
});

// ============ 暴露方法 ============
defineExpose({
  show: () => {
    internalActive.value = true;
  },
  hide: () => {
    internalActive.value = false;
  },
  toggle: () => {
    internalActive.value = !internalActive.value;
  },
});
</script>

<template>
  <Transition :name="transition" @after-leave="restoreFocus">
    <div
      v-if="internalActive"
      class="vl-parent"
      :class="{ 'vl-full-page': isFullPage }"
      :style="{
        backgroundColor: backgroundColor,
        zIndex: zIndex,
      }"
      @click.self="handleCancel"
    >
      <div class="vl-child">
        <slot name="before" />

        <!-- 加载图形（完全不透明） -->
        <component :is="loaderComponent" :color="color" :width="size" :height="size" />

        <slot name="after" />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.vl-parent {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: background-color 0.3s ease;
}
.vl-full-page {
  position: fixed;
}
.vl-child {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
