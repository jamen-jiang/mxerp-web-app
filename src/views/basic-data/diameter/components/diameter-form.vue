<script lang="tsx" setup>
import { FormInst, FormRules } from 'naive-ui';
import DiameterApi from '@/api/diameter';
defineOptions({ name: 'DiameterForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    form: {} as BasicData.DiameterResponse,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  size: [
    {
      type: 'number',
      required: true,
      message: '请输入直径大小',
      trigger: 'blur',
    },
  ],
  color: [{ required: true, message: '请选择颜色', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改直径';
    detail(id);
  } else {
    state.modal.title = '添加直径';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = (id: number) => {
  DiameterApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await DiameterApi.modify(state.form);
      } else {
        await DiameterApi.add(state.form);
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
          <n-form-item label="直径大小" path="size">
            <n-input-number v-model:value="state.form.size" placeholder="请输入直径大小" :disabled="state.form.id ? true : false" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="颜色" path="color">
            <n-color-picker v-model:value="state.form.color" :show-alpha="false" :modes="['hex', 'rgb']" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" type="textarea" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
