<script lang="tsx" setup>
import ExpressOrderApi from '@/api/express-order';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'ExpressOrderForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    form: {} as Warehouse.ExpressOrderResponse,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  number: [
    { required: true, message: '请输入快递单号', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  customerCode: [
    { required: true, message: '请输入客户代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
});
// 打开弹窗
const openDialog = (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改快递单';
    detail(id);
  } else {
    state.modal.title = '添加快递单';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = (id: number) => {
  ExpressOrderApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await ExpressOrderApi.modify(state.form);
      } else {
        await ExpressOrderApi.add(state.form);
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
        <n-gi :span="12">
          <n-form-item label="快递单号" path="number">
            <n-input v-model:value="state.form.number" placeholder="请输入快递单号" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="客户代码" path="customerCode">
            <n-input v-model:value="state.form.customerCode" placeholder="请输入客户代码" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
