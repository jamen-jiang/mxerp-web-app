<script lang="tsx" setup>
import { FormInst, FormRules } from 'naive-ui';
import EmailApi from '@/api/email';
defineOptions({ name: 'EmailForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    form: {} as MessageCenter.EmailResponse,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  to: [{ required: true, message: '请输入收件人', trigger: 'blur' }],
  from: [{ required: true, message: '请输入发送人邮箱', trigger: 'blur' }],
  name: [{ required: true, message: '请输入发送人名称', trigger: 'blur' }],
  subject: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入内容', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async (id: number) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '修改邮件';
  await detail(id);
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = async (id: number) => {
  await EmailApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      EmailApi.save(state.form).then(() => {
        window.$message?.success('保存成功!');
        emits('refresh');
        closeDialog();
      });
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
          <n-form-item label="发送人邮箱" path="from">
            <n-input v-model:value="state.form.from" placeholder="请输入发送人邮箱" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="发送人名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入发送人名称" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="收件人" path="to">
            <n-input v-model:value="state.form.to" type="textarea" placeholder="请输入收件人" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="抄送人" path="cc">
            <n-input v-model:value="state.form.cc" type="textarea" placeholder="请输入抄送人" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="标题" path="subject">
            <n-input v-model:value="state.form.subject" placeholder="请输入标题" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="内容" path="content">
            <n-input v-model:value="state.form.content" type="textarea" placeholder="请输入内容" :rows="6" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
