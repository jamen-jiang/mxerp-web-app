// src/composables/useLoading.ts
import { ref, createApp, h, type App } from 'vue';
import LoadingComponent from '../components/loading/q-loading.vue';
import { loadingProps, type LoadingProps } from '../components/loading/types';

type LoadingOptions = Partial<LoadingProps>;

export function useLoading(options: LoadingOptions = {}) {
  const visible = ref(false);
  let container: HTMLDivElement | null = null;
  let app: App | null = null;

  // 从 loadingProps 中提取默认值
  const defaultOptions: LoadingProps = {
    active: loadingProps.active.default,
    isFullPage: loadingProps.isFullPage.default,
    backgroundColor: loadingProps.backgroundColor.default,
    zIndex: loadingProps.zIndex.default,
    loader: loadingProps.loader.default,
    color: loadingProps.color.default,
    size: loadingProps.size.default,
    lockScroll: loadingProps.lockScroll.default,
    canCancel: loadingProps.canCancel.default,
    onCancel: loadingProps.onCancel.default,
    transition: loadingProps.transition.default,
  };

  const mergedOptions = { ...defaultOptions, ...options };

  const show = () => {
    if (visible.value) return;

    container = document.createElement('div');
    document.body.appendChild(container);

    app = createApp({
      render() {
        return h(LoadingComponent, {
          active: visible.value,
          ...mergedOptions,
          'onUpdate:active': (val: boolean) => {
            visible.value = val;
            if (!val) hide();
          },
        });
      },
    });

    app.mount(container);
    visible.value = true;
  };

  const hide = () => {
    visible.value = false;
    if (app) {
      app.unmount();
      app = null;
    }
    if (container) {
      document.body.removeChild(container);
      container = null;
    }
  };

  const toggle = () => {
    visible.value ? hide() : show();
  };

  return {
    show,
    hide,
    toggle,
    visible,
  };
}
