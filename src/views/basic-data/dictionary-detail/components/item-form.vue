<script lang="tsx" setup>
import { ActionEnum } from '@/enums';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'DictionaryItemForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    form: {} as BasicData.DictionaryItemResponse,
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    action: ActionEnum.ADD,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  value: [
    { required: true, message: '请输入字典值', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  label: [
    { required: true, message: '请输入字典标签', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
});
// 打开弹窗
const openDialog = async (model?: BasicData.DictionaryItemResponse) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (model) {
    state.modal.title = '修改字典项';
    state.form = model!;
    state.action = ActionEnum.EDIT;
  } else {
    state.modal.title = '添加字典项';
  }
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {
  // await SupplierApi.getBasicSuppliers().then(res => {
  //   state.suppliers = res.data;
  // });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      emits('save', state.form);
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
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <q-button type="primary" icon="fluent-save-28-regular" @click="save">保存</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="字典值" path="value">
            <n-input v-model:value="state.form.value" placeholder="请输入字典值" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="字典标签" path="label">
            <n-input v-model:value="state.form.label" placeholder="请输入字典标签" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="排序" path="Sort">
            <n-input-number v-model:value="state.form.sort" :min="1" />
          </n-form-item>
        </n-gi>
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
