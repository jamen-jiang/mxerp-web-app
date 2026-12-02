<script lang="tsx" setup>
import { FormInst, FormRules } from 'naive-ui';
import { auditActionFormProps } from './types';
defineOptions({ name: 'AuditActionForm' });
const props = defineProps(auditActionFormProps);
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  return {
    modal: {
      show: false,
      width: 400,
      height: 300,
    },
    ids: [] as Array<number>,
    remark: '',
  };
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  remark: [
    { required: true, message: '请输入备注', trigger: 'blur' },
    { max: 500, message: '不能多于500个字符', trigger: 'blur' },
  ],
});
// 打开弹窗
const openDialog = async (ids: Array<number>) => {
  Object.assign(state, initData());
  state.ids = ids;
  state.modal.show = true;
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (props.auditAction) {
        await props.auditAction(state.ids, state.remark).then(() => {
          window.$message?.success(`${props.title}成功!`);
          emits('refresh');
          closeDialog();
        });
      }
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <n-popconfirm @positive-click="save()">
        <template #trigger>
          <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="licenses">{{ title }}</q-button>
        </template>
        {{ `是否${title}?` }}
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state" :rules="rules" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.remark" type="textarea" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
