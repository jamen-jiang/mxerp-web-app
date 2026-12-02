<script lang="tsx" setup>
import { FormInst, FormRules } from 'naive-ui';
import RoutingApi from '@/api/routing';
defineOptions({ name: 'SalesSpuRoutingForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['saveRouting']);
const initData = () => {
  let data = {
    form: {} as BasicData.SalesSpuRoutingResponse,
    modal: {
      title: '',
      show: false,
      width: 500,
    },
    spus: [] as Array<{ id: number; code: string; name: string }>,
    routings: [] as Array<BasicData.RoutingResponse>,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  spuId: [{ type: 'number', required: true, message: '请选择产品', trigger: 'change' }],
  routingId: [{ type: 'number', required: true, message: '请选择工艺路线', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (spus: Array<{ id: number; code: string; name: string }>, model?: BasicData.SalesSpuRoutingResponse) => {
  Object.assign(state, initData());
  state.spus = spus;
  state.modal.show = true;
  if (model) {
    state.modal.title = '修改产品路线';
    state.form = { ...model };
  } else {
    state.modal.title = '添加产品路线';
  }
  await RoutingApi.getBasicRoutings().then(res => {
    state.routings = res.data;
  });
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const spuChange = (val?: number) => {
  const spu = state.spus.find(x => x.id == val);
  state.form.spuCode = spu?.code;
  state.form.spuName = spu?.name;
};
const routingChange = (val?: number) => {
  const routing = state.routings.find(x => x.id == val);
  state.form.routingCode = routing?.code;
  state.form.routingName = routing?.name;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      emits('saveRouting', state.form);
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <q-button type="primary" icon="fluent-save-28-regular" @click="save">保存</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="产品" path="spuId">
            <q-select
              :options="state.spus"
              v-model:value="state.form.spuId"
              value-field="id"
              label-field="code"
              :render-label="(option: { id: number; code: string; name: string }) => `${option.code}(${option.name})`"
              @update:value="spuChange"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="工艺路线" path="routingId">
            <q-select
              :options="state.routings"
              v-model:value="state.form.routingId"
              value-field="id"
              :render-label="(option: BasicData.RoutingResponse) => `${option.code}(${option.name})`"
              @update:value="routingChange"
            />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
