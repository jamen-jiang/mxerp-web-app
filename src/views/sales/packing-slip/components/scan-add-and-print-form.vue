<script lang="tsx" setup>
import type { FormInst, FormRules } from 'naive-ui';
import PackingSlipApi from '@/api/packing-slip';
import { print } from '@/utils/print';
defineOptions({ name: 'ScanAddAndPrintForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    form: { number: '' },
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const numberRef = ref();
const rules = reactive<FormRules>({
  number: [{ required: true, message: '请输入单号', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '扫描单号添加并打印';
  await init();
};
/** 加载基础数据,字典等 */
const init = async () => {};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await PackingSlipApi.add(state.form.number).then(res => {
        print(res);
      });
      emits('refresh');
      //window.$message?.success('添加成功!');
      numberRef.value.clear();
      numberRef.value.focus();
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
});
</script>

<template>
  <q-modal v-model:show="state.modal.show" :title="state.modal.title" :width="state.modal.width">
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="单号" path="number">
            <n-input ref="numberRef" v-model:value="state.form.number" placeholder="请输入单号" autocomplete="off" @keyup.enter="save" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
