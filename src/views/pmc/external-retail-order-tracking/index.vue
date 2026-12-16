<script lang="tsx" setup>
import { license } from '@/constants/license';
import ExternalRetailOrderTrackingForm from './components/external-retail-order-tracking-form.vue';
import ExternalRetailOrderTrackingApi from '@/api/external-retail-order-tracking';
import DepartmentApi from '@/api/department';
import EmployeeApi from '@/api/employee';
import { endOfDay, prevMonthDate, formatDateTime } from '@/utils/date';
import RetailOrderWorkStepApi from '@/api/retail-order-work-step';
import { useDictionaryStore } from '@/store/modules';
import { $t } from '@/locales';
defineOptions({ name: 'ExternalRetailOrderTracking' });
const dictionaryStore = useDictionaryStore();
const initData = () => {
  let data = {
    departments: [] as System.DepartmentDto[],
    employees: [] as BasicData.EmployeeDto[],
    retailOrderWorkSteps: [] as Array<BasicData.RetailOrderWorkStepDto>,
    orderTrackingScanReasonDict: dictionaryStore.getItems('OrderTrackingScanReason'),
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<PMC.ExternalRetailOrderTrackingDto, PMC.ExternalRetailOrderTrackingRequest>({
  api: ExternalRetailOrderTrackingApi.query,
  rowKey: row => row.id ?? 0,
  tableColumns: [
    {
      type: 'selection',
      width: 30,
      fixed: 'left',
    },
    {
      key: 'key',
      title: () => $t('common.index'),
      align: 'center',
      width: 60,
      fixed: 'left',
      render: (_, index) => {
        return index + 1;
      },
    },
    {
      key: 'outDepartmentName',
      title: 'Out',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.outDepartmentName,
    },
    {
      key: 'inDepartmentName',
      title: 'In',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.inDepartmentName,
    },
    {
      key: 'workStepName',
      title: '工序',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => row.workStepName,
    },
    {
      key: 'reason',
      title: '扫描原因',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.reason,
    },
    {
      key: 'creationTime',
      title: '操作时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.creationTime),
    },
    {
      key: 'externalRetailOrderNumber',
      title: '外部散镜订单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'employeeName',
      title: '操作员工',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.employeeName,
    },
  ],
  form: {
    uniqueValues: [],
    externalRetailOrderNumber: null,
    employeeId: null,
    outDepartmentId: null,
    inDepartmentId: null,
    workStepId: null,
    reason: null,
    creationTimeStart: prevMonthDate(3),
    creationTimeEnd: endOfDay(),
  },
  searchColumns: () => [
    {
      type: 'Text',
      field: 'externalRetailOrderNumber',
      label: '外部散镜订单号',
    },
    {
      type: 'TreeSelect',
      field: 'outDepartmentId',
      label: 'Out',
      componentProps() {
        return {
          options: state.departments,
          keyField: 'id',
          labelField: 'name',
        };
      },
    },
    {
      type: 'TreeSelect',
      field: 'inDepartmentId',
      label: 'In',
      componentProps() {
        return {
          options: state.departments,
          keyField: 'id',
          labelField: 'name',
        };
      },
    },
    {
      type: 'Select',
      field: 'workStepId',
      label: '工序',
      componentProps() {
        return {
          options: state.retailOrderWorkSteps,
          valueField: 'id',
          labelField: 'name',
          renderLabel: (option: BasicData.RetailOrderWorkStepDto) => `${option.sequence}(${option.name})`,
        };
      },
    },
    {
      type: 'Select',
      field: 'reason',
      label: '原因',
      componentProps() {
        return {
          options: state.orderTrackingScanReasonDict,
        };
      },
    },
    {
      type: 'Select',
      field: 'employeeId',
      label: '操作员工',
      componentProps() {
        return {
          options: state.employees,
          valueField: 'id',
          labelField: 'name',
        };
      },
    },
    {
      type: 'DatePicker',
      field: ['creationTimeStart', 'creationTimeEnd'],
      label: '操作时间',
    },
  ],
});
const externalRetailOrderTrackingFormRef = ref();

/** 加载基础数据,字典等 */
const init = async () => {
  await DepartmentApi.getBasicDepartments().then(res => {
    state.departments = res.data;
  });
  await EmployeeApi.getBasicEmployees().then(res => {
    state.employees = res.data;
  });
  await RetailOrderWorkStepApi.getBasicRetailOrderWorkSteps().then(res => {
    state.retailOrderWorkSteps = res.data;
  });
};
const showLeaveStock = () => {
  externalRetailOrderTrackingFormRef.value.openDialog();
};
const exportExcel = () => {
  ExternalRetailOrderTrackingApi.export(form.value);
};
const exportLastDateExcel = () => {
  ExternalRetailOrderTrackingApi.lastDateExport(form.value);
};
onMounted(async () => {
  await init();
});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" @click="showLeaveStock" :licenses="license.ExternalRetailOrderTracking.System_ExternalRetailOrderTracking_Add">工序录入</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportLastDateExcel">最新时间列表导出</q-button>
      </template>
    </q-table>
    <external-retail-order-tracking-form ref="externalRetailOrderTrackingFormRef" @refresh="refresh"></external-retail-order-tracking-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
