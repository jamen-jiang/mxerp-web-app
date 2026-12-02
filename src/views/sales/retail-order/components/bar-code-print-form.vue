<script lang="tsx" setup>
import RetailOrderApi from '@/api/retail-order';
import { RetailOrderBarCodePrintTypeEnum } from '@/enums';
import { useEnumStore } from '@/store/modules';
// import { XYTableRequest } from '@/models/basic';
import { FormInst, FormRules } from 'naive-ui';
import { print } from '@/utils/print';
defineOptions({ name: 'BarCodePrintForm' });
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 400,
    },
    form: { number: '', type: RetailOrderBarCodePrintTypeEnum.KTASAHIS },
    orders: [] as Array<Warehouse.LeaveStockOrderResponse>,
    retailOrderBarCodePrintTypeDict: enumStore.getItems('RetailOrderBarCodePrintTypeEnum'),
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const numberRef = ref();
const rules = reactive<FormRules>({
  number: [{ required: true, message: '请输入散镜订单号', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '条码打印';
  await init();
};
/** 加载基础数据,字典等 */
const init = async () => {};
const printBarCode = async () => {
  if (!ruleFormRef.value) return;
  ruleFormRef.value.validate(error => {
    if (!error) {
      RetailOrderApi.exportBarCode(state.form.type, state.form.number).then(res => {
        print(res);
        state.form.number = '';
        numberRef.value.focus();
      });
      // LeaveStockOrderApi.scanLeaveStock(state.form.number).then(res => {
      //   window.$message?.success('扫描出库成功!');
      //   state.orders.unshift(res.data);
      //   state.form.number = '';
      //   numberRef.value.focus();
      // });
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height" :is-scroll="false">
    <!-- <template #buttons>
      <windows-button-group>
        <windows-button icon="fluent-save-28-regular" @click="save"></windows-button>
      </windows-button-group>
    </template> -->
    <n-tabs type="card" v-model:value="state.form.type">
      <n-tab v-for="item in state.retailOrderBarCodePrintTypeDict" :key="item.value" :name="item.value" :tab="item.label" />
    </n-tabs>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px" @submit.native.prevent style="padding-top: 50px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="散镜订单号" path="number">
            <n-input ref="numberRef" v-model:value="state.form.number" placeholder="请输入散镜订单号" autocomplete="off" @keyup.enter="printBarCode" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
