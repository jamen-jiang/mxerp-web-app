<script lang="tsx" setup>
import WarehouseApi from '@/api/warehouse';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'WarehouseForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 500,
    },
    form: {} as BasicData.WarehouseResponse,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  code: [
    { required: true, message: '请输入仓库代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入仓库名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  address: [
    { required: true, message: '请输入仓库地址', trigger: 'blur' },
    { max: 200, message: '不能多于200个字符', trigger: 'blur' },
  ],
});
// 打开弹窗
const openDialog = (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改仓库';
    detail(id);
  } else {
    state.modal.title = '添加仓库';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = (id: number) => {
  WarehouseApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await WarehouseApi.modify(state.form);
      } else {
        await WarehouseApi.add(state.form);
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
          <n-form-item label="仓库代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入仓库代码" :disabled="state.form.id ? true : false" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="仓库名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入仓库名称" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="仓库地址" path="address">
            <n-input v-model:value="state.form.address" placeholder="请输入供应商代码" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="管理人" path="manageManName">
            <n-input v-model:value="state.form.manageManName" placeholder="请输入管理人" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="联系电话" path="telephone">
            <n-input v-model:value="state.form.telephone" placeholder="请输入联系电话" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input type="textarea" v-model:value="state.form.remark" placeholder="请输入备注" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
