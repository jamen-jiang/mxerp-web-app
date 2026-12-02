<script lang="tsx" setup>
import TaxRateApi from '@/api/tax-rate';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'TaxRateForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    form: {} as BasicData.TaxRateResponse,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  code: [
    { required: true, message: '请输入代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  rate: [{ type: 'number', required: true, message: '请输入税率值', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改税率';
    detail(id);
  } else {
    state.modal.title = '添加税率';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = (id: number) => {
  TaxRateApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await TaxRateApi.modify(state.form);
      } else {
        await TaxRateApi.add(state.form);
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
        <n-gi :span="24">
          <n-form-item label="代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入代码" :disabled="state.form.id ? true : false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="税率值" path="rate">
            <n-input-number v-model:value="state.form.rate" placeholder="请输入税率值" :min="0" :max="1" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="排序" path="sort">
            <n-input-number v-model:value="state.form.sort" placeholder="请输入排序" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" placeholder="请输入备注" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
