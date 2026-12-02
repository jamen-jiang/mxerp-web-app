<script lang="tsx" setup>
import BrandApi from '@/api/brand';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'BrandForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    form: {} as BasicData.BrandResponse,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  code: [
    { type: 'string', required: true, message: '请输入品牌代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { type: 'string', required: true, message: '请输入品牌名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
});
// 打开弹窗
const openDialog = async (id: number | undefined) => {
  Object.assign(state, reactive(initData()));
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改品牌';
    await detail(id);
  } else {
    state.modal.title = '添加品牌';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = async (id: number) => {
  await BrandApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await BrandApi.modify(state.form);
      } else {
        await BrandApi.add(state.form);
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
        <n-form-item-gi :span="24" label="品牌代码" path="code">
          <n-input v-model:value="state.form.code" placeholder="请输入品牌代码" :disabled="state.form.id ? true : false" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="品牌名称" path="name">
          <n-input v-model:value="state.form.name" placeholder="请输入品牌名称" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="备注" path="remark">
          <n-input v-model:value="state.form.remark" type="textarea" />
        </n-form-item-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
