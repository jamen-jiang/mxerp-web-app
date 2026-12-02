<script lang="tsx" setup>
import { simplyOmit } from '@/utils/simplyOmit';
import { modalProps } from './types';
const slots: any = useSlots();
const props = defineProps(modalProps);
const emits = defineEmits(['update:show']);
const isFullscreen = ref(false);
const show = computed({
  get: () => {
    if (props.show) {
      if (props.isDefaultFullscreen) {
        isFullscreen.value = true;
      } else {
        isFullscreen.value = false;
      }
    }
    return props.show;
  },
  set: newValue => {
    emits('update:show', newValue);
  },
});
const onFullScreen = () => {
  isFullscreen.value = !isFullscreen.value;
};
</script>

<template>
  <n-modal
    :class="[isFullscreen ? 'modal-fullscreen' : '', 'q-modal']"
    header-style="padding: 0px 10px;height: 40px;"
    footer-style="padding: 0px 10px;height: 45px;"
    content-style="overflow: hidden;padding:0px;"
    v-model:show="show"
    :style="{ width: typeof width == 'string' ? width : width + 'px', height: typeof height == 'string' ? height : height + 'px' }"
    v-bind="simplyOmit(props)"
  >
    <template #header>
      {{ title }}
    </template>

    <template #header-extra v-if="showFullscreen">
      <q-button :focusable="false" style="height: 24px; width: 24px" quaternary :icon="isFullscreen ? 'fluent:square-multiple-48-regular' : 'fluent:square-48-regular'" @click="onFullScreen" />
    </template>

    <template #default>
      <n-scrollbar v-if="isScroll">
        <div style="padding: 10px">
          <slot />
        </div>
      </n-scrollbar>
      <div style="height: 100%; display: flex; flex-direction: column; padding: 10px" v-else>
        <slot />
      </div>
      <div class="title">{{ title }}</div>
    </template>

    <template #footer v-if="slots.buttons">
      <n-flex justify="end" style="flex: 1; height: 100%; align-items: center">
        <slot name="buttons"></slot>
      </n-flex>
    </template>
  </n-modal>
</template>

<style lang="scss">
.q-modal {
  &.n-card {
    &.n-card--content-soft-segmented {
      & > .n-card__content {
        padding: 0;
        margin: 0;
      }
      & > .n-card__footer {
        padding: 0;
        margin: 0;
      }
    }
    & > .n-card-header {
      .n-card-header__main {
        opacity: 0;
      }
    }
  }
}

.modal-fullscreen {
  width: 100vw !important;
  height: 100vh !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
}
.title {
  font-weight: var(--n-title-font-weight);
  transition: color 0.3s var(--n-bezier);
  flex: 1;
  min-width: 0;
  color: var(--n-title-text-color);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  font-size: var(--n-title-font-size);
  position: absolute;
  top: 8px;
  left: 15px;
}
</style>
