<script lang="tsx" setup>
import CurrencyApi from '@/api/currency';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'CurrencyForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    form: {} as BasicData.CurrencyResponse,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  code: [
    { required: true, message: '请输入币种代码', trigger: 'blur' },
    { max: 10, message: '不能多于10个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入币种名称', trigger: 'blur' },
    { max: 10, message: '不能多于10个字符', trigger: 'blur' },
  ],
  symbol: [
    { required: true, message: '请输入币种符号', trigger: 'blur' },
    { max: 10, message: '不能多于10个字符', trigger: 'blur' },
  ],
  acceptRate: [
    {
      type: 'number',
      required: true,
      message: '请输入汇率',
      trigger: 'blur',
    },
  ],
  adjustRate: [
    {
      type: 'number',
      required: true,
      message: '请输入调整率',
      trigger: 'blur',
    },
  ],
});
// 打开弹窗
const openDialog = (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改币种';
    detail(id);
  } else {
    state.modal.title = '添加币种';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = (id: number) => {
  CurrencyApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await CurrencyApi.modify(state.form);
      } else {
        await CurrencyApi.add(state.form);
      }
      window.$message?.success('保存成功!');
      emits('refresh');
      closeDialog();
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px">
      <n-grid :x-gap="10">
        <n-form-item-gi :span="12" label="币种代码" path="code">
          <n-input v-model:value="state.form.code" placeholder="请输入币种代码" :disabled="state.form.id ? true : false" />
        </n-form-item-gi>
        <n-form-item-gi :span="12" label="币种名称" path="name">
          <n-input v-model:value="state.form.name" placeholder="请输入币种名称" />
        </n-form-item-gi>
        <n-form-item-gi :span="12" label="币种符号" path="symbol">
          <n-input v-model:value="state.form.symbol" placeholder="请输入币种符号" />
        </n-form-item-gi>
        <n-form-item-gi :span="12" label="汇率" path="acceptRate">
          <n-input-number v-model:value="state.form.acceptRate" placeholder="请输入汇率" />
        </n-form-item-gi>
        <n-form-item-gi :span="12" label="调整率" path="adjustRate">
          <n-input-number v-model:value="state.form.adjustRate" placeholder="请输入调整率" />
        </n-form-item-gi>
        <n-form-item-gi :span="12" label="是否本位币" path="standard">
          <q-switch v-model:value="state.form.standard"></q-switch>
        </n-form-item-gi>
        <n-form-item-gi :span="12" label="是否启用" path="isEnable">
          <q-switch v-model:value="state.form.isEnable"></q-switch>
        </n-form-item-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
