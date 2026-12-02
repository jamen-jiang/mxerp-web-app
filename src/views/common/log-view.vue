<script lang="tsx" setup>
import dayjs from 'dayjs';

defineOptions({ name: 'LogView' });
interface Log {
  type: 'default' | 'error' | 'info' | 'success' | 'warning';
  content: string;
  time: string;
}
const initData = () => {
  let data = {
    drawer: {
      title: '日志',
      show: false,
      width: 400,
      height: 520,
    },
    logs: [] as Array<Log>,
  };
  return data;
};
const state = reactive(initData());
const appendLog = (text: string, isSuccess: boolean) => {
  if (!state.drawer.show) {
    Object.assign(state, initData());
    state.drawer.show = true;
  }
  let strs = text.split('\n');
  strs.forEach(str => {
    if (str) {
      state.logs.unshift({
        type: isSuccess || str.indexOf('成功') != -1 ? 'success' : 'error',
        content: str,
        time: dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss'),
      });
    }
  });
};
// 暴露变量
defineExpose({
  appendLog,
});

onMounted(() => {});
</script>

<template>
  <n-drawer resizable v-model:show="state.drawer.show" :width="state.drawer.width" :show-mask="false" :mask-closable="false" :z-index="9999" style="height: 320px">
    <n-drawer-content :title="state.drawer.title" :closable="true">
      <n-space vertical :size="12">
        <n-alert :type="item.type" v-for="(item, index) in state.logs">
          <n-flex :size="5" vertical>
            {{ `${state.logs.length - index}. ${item.content}` }}
            <n-text class="time">
              {{ `${item.time}` }}
            </n-text>
          </n-flex>
        </n-alert>
      </n-space>
    </n-drawer-content>
  </n-drawer>
</template>

<style scoped lang="scss">
.time {
  font-size: 12px;
}
</style>
