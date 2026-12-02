<script lang="tsx" setup>
import SerialNumberApi from '@/api/serial-number';
import { $t } from '@/locales';
import { useEnumStore } from '@/store/modules';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'SerialNumberForm' });
const enumStore = useEnumStore();
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    form: { isSplit: false } as System.SerialNumberResponse,
    serialNumberTypeDict: enumStore.getItems('SerialNumberTypeEnum'),
    dateTypeDict: enumStore.getItems('DateTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  prefix: [
    { required: true, message: '请输入前缀', trigger: 'blur' },
    { max: 20, message: '不能多于20个字符', trigger: 'blur' },
  ],
  // dateFormat: [
  //   { required: true, message: '请输入时间格式', trigger: 'blur' },
  //   { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  // ],
  // rule: [{ required: true, message: '请选择规则', trigger: 'change' }],
  pad: [
    {
      type: 'number',
      required: true,
      message: '请输入补充数量',
      trigger: 'blur',
    },
  ],
  padSymbol: [
    { required: true, message: '请输入补充符号', trigger: 'blur' },
    { max: 1, message: '不能多于1个字符', trigger: 'blur' },
  ],
  splitSymbol: [
    { required: true, message: '请输入分割符号', trigger: 'blur' },
    { max: 1, message: '不能多于1个字符', trigger: 'blur' },
  ],
});
// 打开弹窗
const openDialog = (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改流水号';
    detail(id);
  } else {
    state.modal.title = '添加流水号';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = (id: number) => {
  SerialNumberApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.form.id) {
        await SerialNumberApi.modify(state.form);
      } else {
        await SerialNumberApi.add(state.form);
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
          <n-form-item label="类型" path="type">
            <q-select
              v-model:value="state.form.type"
              :options="state.serialNumberTypeDict"
              :render-label="(option: Base.ComboBoxItem) => $t(`SerialNumberTypeEnum.${option.value}`)"
              placeholder="请选择类型"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="前缀" path="prefix">
            <n-input v-model:value="state.form.prefix" placeholder="请输入前缀" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item label="时间格式" path="dateFormat">
            <n-input v-model:value="state.form.dateFormat" placeholder="请输入时间格式" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="规则" path="rule">
            <q-select v-model:value="state.form.rule" :options="state.dateTypeDict" placeholder="请选择规则" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item label="补充数量" path="pad">
            <n-input-number v-model:value="state.form.pad" placeholder="请输入补充数量" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="补充符号" path="padSymbol">
            <n-input v-model:value="state.form.padSymbol" placeholder="请输入补充符号" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item label="是否分割" path="isSplit">
            <q-switch v-model:value="state.form.isSplit"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="分割符号" path="splitSymbol">
            <n-input v-model:value="state.form.splitSymbol" placeholder="请输入分割符号" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
