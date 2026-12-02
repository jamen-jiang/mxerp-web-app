<script lang="tsx" setup>
import LeaveStockBatchApi from '@/api/leave-stock-batch';
import RetailOrderApi from '@/api/retail-order';
import SpuApi from '@/api/spu';
import WarehouseApi from '@/api/warehouse';
import { ProductTypeEnum } from '@/enums';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'ScanRetailOrderLeaveStockForm' });
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 800,
    },
    number: '',
    form: {} as Sales.RetailOrderResponse,
    warehouses: [] as Array<BasicData.WarehouseResponse>,
  };
  return data;
};
const state = reactive(initData());
const spuRProps = useSelect<BasicData.SpuResponse, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueValues: [], code: null },
  isLoad: true,
});
const spuLProps = useSelect<BasicData.SpuResponse, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueValues: [], code: null },
  isLoad: true,
});
const ruleFormRef = ref<FormInst>();
const numberRef = ref();
const rules = reactive<FormRules>({
  number: [{ required: true, message: '请输入散镜订单号', trigger: 'blur' }],
  spuIdR: [{ type: 'number', required: true, message: '请选择产品R', trigger: 'change' }],
  spuIdL: [{ type: 'number', required: true, message: '请选择产品L', trigger: 'change' }],
  warehouseIdR: [{ type: 'number', required: true, message: '请选择仓库(R)', trigger: 'change' }],
  warehouseIdL: [{ type: 'number', required: true, message: '请选择仓库(L)', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '散镜订单扫描出库';
  await init();
};
/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
};
const keyupEnter = async () => {
  if (state.form.number) {
    if (!ruleFormRef.value) return;
    await ruleFormRef.value.validate(error => {
      if (!error) {
        const number = state.form.number;
        LeaveStockBatchApi.generateLeaveStockOrderFromRetailOrder(JSON.parse(JSON.stringify(state.form))).then(() => {
          window.$message?.success(`散镜订单:${number}扣账成功!`);
        });
        state.form = { warehouseCodeR: null, spuCodeR: null, sphR: null, cylR: null, qtyR: null, warehouseCodeL: null, spuCodeL: null, sphL: null, cylL: null, qtyL: null };
      }
    });
  }
  if (state.number) {
    RetailOrderApi.getCanLeaveStockByNumber(state.number)
      .then(async res => {
        if (res.isSuccess) {
          state.form = res.data;
          if (state.form.spuIdR) {
            spuRProps.updateForm({ uniqueValues: [state.form.spuIdR] });
            await spuRProps.start();
          }
          spuRProps.updateValue(state.form.spuIdR);
          if (state.form.spuIdL) {
            spuLProps.updateForm({ uniqueValues: [state.form.spuIdL] });
            await spuLProps.start();
          }
          spuLProps.updateValue(state.form.spuIdL);
        } else state.form = {};
      })
      .catch(() => {
        state.form = { warehouseCodeR: null, spuCodeR: null, sphR: null, cylR: null, qtyR: null, warehouseCodeL: null, spuCodeL: null, sphL: null, cylL: null, qtyL: null };
      });
    state.number = '';
  }
};
// 暴露变量
defineExpose({
  openDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px" @submit.native.prevent>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="散镜订单号">
            <n-input ref="numberRef" v-model:value="state.number" placeholder="请输入散镜订单号" autocomplete="off" @keyup.enter="keyupEnter" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="产品(R)" path="spuIdR">
            <q-select
              :options="spuRProps.options.value"
              v-model:value="state.form.spuIdR"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.SpuResponse) => `${option.code}(${option.name})`"
              @scroll="spuRProps.scroll"
              @search="spuRProps.search"
              :disabled="state.form.number ? false : true"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="仓库(R)" path="warehouseIdR">
            <q-select
              :options="state.warehouses"
              v-model:value="state.form.warehouseIdR"
              label-field="code"
              value-field="id"
              :render-label="(option: BasicData.WarehouseResponse) => `${option.code}(${option.name})`"
              :disabled="state.form.number ? false : true"
            />
          </n-form-item>
        </n-gi>

        <n-gi :span="4">
          <n-form-item label="SPH" path="sphR">
            <n-input-number :value="state.form.sphR" :show-button="false" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="4">
          <n-form-item label="CYL" path="cylR">
            <n-input-number :value="state.form.cylR" :show-button="false" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="4">
          <n-form-item label="数量" path="qtyR">
            <n-input-number :value="state.form.qtyR" :show-button="false" disabled placeholder="" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="6">
          <n-form-item label="产品(L)" path="spuIdL">
            <q-select
              :options="spuLProps.options.value"
              v-model:value="state.form.spuIdL"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.SpuResponse) => `${option.code}(${option.name})`"
              @scroll="spuLProps.scroll"
              @search="spuLProps.search"
              :disabled="state.form.number ? false : true"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="仓库(L)" path="warehouseIdL">
            <q-select
              :options="state.warehouses"
              v-model:value="state.form.warehouseIdL"
              label-field="code"
              value-field="id"
              :render-label="(option: BasicData.WarehouseResponse) => `${option.code}(${option.name})`"
              :disabled="state.form.number ? false : true"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="4">
          <n-form-item label="SPH" path="sphL">
            <n-input-number :value="state.form.sphL" :show-button="false" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="4">
          <n-form-item label="CYL" path="cylL">
            <n-input-number :value="state.form.cylL" :show-button="false" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="4">
          <n-form-item label="数量" path="qtyL">
            <n-input-number :value="state.form.qtyL" :show-button="false" disabled placeholder="" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <n-text type="error" v-if="state.form.number">{{ state.form.number }}待扣账</n-text>
  </q-modal>
</template>

<style scoped lang="scss"></style>
