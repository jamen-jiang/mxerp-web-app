<script lang="tsx" setup>
import { FormInst, FormRules } from 'naive-ui';
import { useDictionaryStore } from '@/store/modules';
import WarehouseApi from '@/api/warehouse';
import dayjs from 'dayjs';
import { $t } from '@/locales';
import SpuApi from '@/api/spu';
import LeaveStockOrderApi from '@/api/leave-stock-order';
defineOptions({ name: 'ExportSpuUsageDetailsForm' });
const dictionaryStore = useDictionaryStore();
// 定义子组件向父组件传值/事件
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    form: { year: parseInt(dayjs(new Date()).format('YYYY')) } as Warehouse.ExportSpuUsageDetailsRequest,
    warehouses: [] as BasicData.WarehouseResponse[],
    businessTypeDict: dictionaryStore.getItems('LeaveStockBusinessType'),
  };
  return data;
};
const state = reactive(initData());
const spuProps = useSelect<BasicData.SpuResponse, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: state.form.productType ?? '', uniqueValues: [], code: null },
  isLoad: false,
});
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  year: [{ type: 'number', required: true, message: '请输入年份', trigger: 'blur' }],
});
/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
};
// 打开弹窗
const openDialog = async (productType: string) => {
  Object.assign(state, initData());
  state.form.productType = productType;
  state.modal.show = true;
  state.modal.title = '导出产品用量明细';
  await init();
  spuProps.updateForm({ productType: state.form.productType });
  spuProps.start();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const exportSpuUsageDetails = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      LeaveStockOrderApi.exportSpuUsageDetails(state.form);
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportSpuUsageDetails">{{ $t('common.export') }}</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="年份" path="year">
            <n-input-number v-model:value="state.form.year" :min="2000" :max="2200" :show-button="false" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="月份" path="month">
            <n-input-number v-model:value="state.form.month" :min="1" :max="12" :show-button="false" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="业务类型">
            <q-select multiple v-model:value="state.form.types" :options="state.businessTypeDict" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="产品">
            <q-select
              :options="spuProps.options.value"
              v-model:value="state.form.spuId"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.SpuResponse) => `${option.code}(${option.name})`"
              @scroll="spuProps.scroll"
              @search="spuProps.search"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="仓库">
            <q-select
              :options="state.warehouses"
              v-model:value="state.form.warehouseId"
              label-field="code"
              value-field="id"
              :render-label="(option: BasicData.WarehouseResponse) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
