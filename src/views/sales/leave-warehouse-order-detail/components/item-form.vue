<script lang="tsx" setup>
import { ActionEnum, ProductTypeEnum } from '@/enums';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'LeaveWarehouseItemForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    form: {} as Sales.LeaveWarehouseOrderItemDto,
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    action: ActionEnum.EDIT,
    productType: ProductTypeEnum.EndProduct,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  qty: [{ type: 'number', required: true, message: '请输入数量', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async (productType: ProductTypeEnum, model: Sales.LeaveWarehouseOrderItemDto) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '修改出仓单项';
  state.form = model!;
  state.productType = productType;
  state.action = ActionEnum.EDIT;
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
        <n-gi :span="12">
          <n-form-item label="出库批次号">
            <n-input :value="state.form.leaveStockBatchNumber" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="关联号">
            <n-input :value="state.form.relationNumber" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="关联客户单号">
            <n-input :value="state.form.relationCustomerOrderNumber" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="关联客户PO号">
            <n-input :value="state.form.relationCustomerPONumber" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="12" v-if="state.productType != ProductTypeEnum.Accessory">
          <n-form-item label="销售产品Code">
            <n-input :value="state.form.salesSpuCode" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="12" v-if="state.productType != ProductTypeEnum.Accessory">
          <n-form-item label="产品Code">
            <n-input :value="state.form.spuCode" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="产品Name">
            <n-input :value="state.form.spuName" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="仓库代码">
            <n-input :value="state.form.warehouseCode" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="仓库名称">
            <n-input :value="state.form.warehouseName" placeholder="" disabled />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="出仓数量" path="qty">
            <n-input-number v-model:value="state.form.qty" :min="0" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
