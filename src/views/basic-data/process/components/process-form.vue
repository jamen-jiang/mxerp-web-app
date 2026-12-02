<script lang="tsx" setup>
import ProcessApi from '@/api/process';
import { useEnumStore } from '@/store/modules';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'ProcessForm' });
const enumStore = useEnumStore();
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    form: {} as BasicData.ProcessResponse,
    processTypeDict: enumStore.getItems('ProcessTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  code: [
    { required: true, message: '请输入工序代码', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入工序名称', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  price: [{ type: 'number', required: true, message: '请输入价格', trigger: 'blur' }],
  cost: [{ type: 'number', required: true, message: '请输入成本', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改工序';
    detail(id);
  } else {
    state.modal.title = '添加工序';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = (id: number) => {
  ProcessApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await ProcessApi.modify(state.form);
      } else {
        await ProcessApi.add(state.form);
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
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="120px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="类型" path="type">
            <q-select v-model:value="state.form.type" :options="state.processTypeDict" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item label="工序代码" path="code">
            <n-input v-model:value="state.form.code" placeholder="请输入工序代码" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="工序名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入工序名称" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item label="价格" path="price">
            <n-input-number v-model:value="state.form.price" placeholder="请输入价格" :precision="2" :step="0.1" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="成本" path="cost">
            <n-input-number v-model:value="state.form.cost" placeholder="请输入成本" :precision="2" :step="0.1" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item label="是否车房可用" path="isCFUsable">
            <q-switch v-model:value="state.form.isCFUsable"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="是否库存启用" path="isKCUsable">
            <q-switch v-model:value="state.form.isKCUsable"></q-switch>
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
