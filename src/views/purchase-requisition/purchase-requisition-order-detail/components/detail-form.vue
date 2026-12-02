<script lang="tsx" setup>
import { FormInst, FormRules } from 'naive-ui';
import { ActionEnum, AttributeScopeEnum, ProductTypeEnum } from '@/enums';
import SkuView from '@/views/common/sku-view.vue';
import { useAttributeStore } from '@/store/modules';
defineOptions({ name: 'PurchaseRequisitionOrderDetailForm' });
const attributeStore = useAttributeStore();
// 定义子组件向父组件传值/事件
const emits = defineEmits(['save']);
const initData = () => {
  let data = {
    form: {} as PurchaseRequisition.PurchaseRequisitionOrderItemResponse,
    modal: {
      title: '',
      show: false,
      width: 800,
    },
    action: ActionEnum.ADD,
  };
  return data;
};
const state = reactive(initData());
const skuViewRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  skuId: [{ required: true, message: '请选择Sku', trigger: 'change' }],
  qty: [{ type: 'number', required: true, message: '请输入数量', trigger: 'blur' }],
  weeklyUsage: [{ type: 'number', required: true, message: '请输入周用量', trigger: 'blur' }],
  currentQty: [{ type: 'number', required: true, message: '请输入现有库存', trigger: 'blur' }],
  mustDeliveryOn: [{ type: 'date', required: true, message: '请输入要求交期', trigger: 'blur' }],
  purpose: [{ required: true, message: '请输入用途', trigger: 'blur' }],
  deliveryAddress: [{ required: true, message: '请输入交货地点', trigger: 'blur' }],
});
const spuAttributes = computed(() => {
  let content: Array<string> = [];
  attributeStore.attributes
    .filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == ProductTypeEnum.Accessory)
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .forEach(item => {
      let value = state.form.spuAttributes ? (state.form.spuAttributes[item.code!] ?? '') : '';
      if (value && value instanceof Array) {
        value = value.join(',');
      }
      content.push(`${item.name}: ${value}`);
    });
  return content.join('\n');
});
// 打开弹窗
const openDialog = async (model?: PurchaseRequisition.PurchaseRequisitionOrderItemResponse) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (model) {
    state.modal.title = '修改';
    state.form = model;
    state.action = ActionEnum.EDIT;
  } else {
    state.modal.title = '添加';
  }
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 加载基础数据,字典等 */
const init = async () => {};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      if (!state.form.skuId) {
        window.$message?.error('请选择Sku!');
        return;
      }
      emits('save', state.form);
    }
  });
};
const showSkus = () => {
  skuViewRef.value.openDialog(ProductTypeEnum.Accessory);
};
const choose = (sku: BasicData.SkuResponse) => {
  state.form.skuId = sku.id;
  state.form.spuId = sku.spuId;
  state.form.spuCode = sku.spuCode;
  state.form.spuName = sku.spuName;
  state.form.supplierId = sku.supplierId;
  state.form.supplierCode = sku.supplierCode;
  state.form.supplierName = sku.supplierName;
  state.form.unit = sku.unitCode;
  state.form.spuAttributes = sku.spuAttributes;
  state.form.skuAttributes = sku.keyAttributes;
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
      <q-button type="primary" icon="fluent-apps-list-32-regular" @click="showSkus" :disabled="state.action == ActionEnum.EDIT">选择产品</q-button>
      <q-button type="success" icon="fluent-save-28-regular" @click="save">保存</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules">
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="产品代码" path="spuCode">
            <n-input v-model:value="state.form.spuCode" readonly placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="产品名称">
            <n-input v-model:value="state.form.spuName" readonly placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="数量" path="qty">
            <n-input-number v-model:value="state.form.qty" :precision="2" placeholder="请输入数量">
              <template #suffix>
                {{ state.form.unit }}
              </template>
            </n-input-number>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="周用量" path="weeklyUsage">
            <n-input-number v-model:value="state.form.weeklyUsage" :precision="2" placeholder="请输入周用量"></n-input-number>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="现有库存" path="currentQty">
            <n-input-number v-model:value="state.form.currentQty" :precision="2" placeholder="请输入现有库存"></n-input-number>
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="用途" path="purpose">
            <n-input v-model:value="state.form.purpose" placeholder="请输入用途" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="要求交期" path="mustDeliveryOn">
            <q-single-date-picker v-model:date="state.form.mustDeliveryOn" placeholder="请输入要求交期" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="交货地点" path="deliveryAddress">
            <n-input v-model:value="state.form.deliveryAddress" placeholder="请输入交货地点" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="预计交期" path="deliveryOn">
            <q-single-date-picker v-model:date="state.form.deliveryOn" placeholder="请输入预计交期" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="是否首次采购" path="isFirst">
            <q-switch v-model:value="state.form.isFirst"></q-switch>
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" placeholder="请输入备注" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="产品属性">
            <n-input :value="spuAttributes" type="textarea" autosize readonly placeholder=""></n-input>
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <sku-view ref="skuViewRef" @choose="choose"></sku-view>
  </q-modal>
</template>

<style scoped lang="scss"></style>
