<script lang="tsx" setup>
import { license } from '@/constants/license';
import PackingSlipApi from '@/api/packing-slip';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx';
import StoreApi from '@/api/store';
import { print } from '@/utils/print';
import { endOfDay, startOfDay, formatDateTime } from '@/utils/date';
import ScanAddAndPrintForm from './components/scan-add-and-print-form.vue';
import ScanAddForm from './components/scan-add-form.vue';
import ScanRemoveForm from './components/scan-remove-form.vue';
import BatchModifyDeliveredOnForm from './components/batch-modify-delivered-on-form.vue';
defineOptions({ name: 'PackingSlip' });
const initData = () => {
  let data = {};
  return data;
};
const storeProps = useSelect<BasicData.StoreDto, BasicData.GetBasicStoresRequest>({
  api: StoreApi.getBasicStores,
  searchValue: 'code',
  form: { uniqueValues: [], code: null },
  isLoad: true,
});
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Sales.PackingSlipDto, Sales.PackingSlipRequest>({
  api: PackingSlipApi.query,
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
      render: (_, index) => {
        return index + 1;
      },
    },
    {
      key: 'qrCode',
      title: '二维码',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.qrCode;
      },
    },
    {
      key: 'deliveredOn',
      title: '出货时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.deliveredOn),
    },
    {
      key: 'cartonNo',
      title: '箱号',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.cartonNo;
      },
    },
    {
      key: 'orderNumber',
      title: '订单号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.orderNumber;
      },
    },
    {
      key: 'number',
      title: '完整客户单号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return `${row.brand}-${row.customerOrderNumber}`;
      },
    },
    {
      key: 'brand',
      title: '品牌',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.brand;
      },
    },
    {
      key: 'customerOrderNumber',
      title: '客户单号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.customerOrderNumber;
      },
    },
    {
      key: 'storeCode',
      title: '门店代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.storeCode;
      },
    },
    {
      key: 'storeName',
      title: '门店名称',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.storeName;
      },
    },
    {
      key: 'storeCityCode',
      title: '门店区号代码',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.storeCityCode;
      },
    },
    {
      key: 'orderer',
      title: '下单人',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.orderer;
      },
    },
    {
      key: 'coating',
      title: '焗色',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.coating;
      },
    },
    {
      key: 'uv',
      title: 'UV',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.uv) ? '是' : '否';
      },
      render: row => {
        return <QSwitch value={Boolean(row.uv)} disabled />;
      },
    },
    {
      key: 'hard',
      title: 'Hard',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.hard) ? '是' : '否';
      },
      render: row => {
        return <QSwitch value={Boolean(row.hard)} disabled />;
      },
    },
    {
      key: 'salesLensCodeR',
      title: '销售镜种代码R',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.salesLensCodeR;
      },
    },
    {
      key: 'salesLensNameR',
      title: '销售镜种名称R',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.salesLensNameR;
      },
    },
    {
      key: 'isRxR',
      title: '是否为Rx(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.isRxR) ? '是' : '否';
      },
      render: row => {
        return <QSwitch value={Boolean(row.isRxR)} disabled />;
      },
    },
    {
      key: 'diameterR',
      title: '镜大R',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.diameterR;
      },
    },
    {
      key: 'qtyR',
      title: '数量R',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.qtyR;
      },
    },
    {
      key: 'sphr',
      title: 'SPHR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.sphr;
      },
    },
    {
      key: 'cylr',
      title: 'CYLR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.cylr;
      },
    },
    {
      key: 'axisR',
      title: 'AxisR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.axisR;
      },
    },
    {
      key: 'addR',
      title: 'AddR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.addR;
      },
    },
    {
      key: 'prism1R',
      title: 'Prism1R',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.prism1R;
      },
    },
    {
      key: 'base1R',
      title: 'Base1R',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.base1R;
      },
    },
    {
      key: 'prism2R',
      title: 'Prism2R',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.prism2R;
      },
    },
    {
      key: 'base2R',
      title: 'Base2R',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.base2R;
      },
    },
    {
      key: 'etr',
      title: 'ETR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.etr;
      },
    },
    {
      key: 'bcr',
      title: 'BCR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.bcr;
      },
    },
    {
      key: 'decenterR',
      title: 'DecenterR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.decenterR;
      },
    },
    {
      key: 'angleR',
      title: 'AngleR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.angleR;
      },
    },
    {
      key: 'distanceR',
      title: 'DistanceR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.distanceR;
      },
    },
    {
      key: 'thicknessR',
      title: 'ThicknessR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.thicknessR;
      },
    },
    {
      key: 'colourR',
      title: 'ColourR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.colourR;
      },
    },
    {
      key: 'intermediateDistanceR',
      title: 'IntermediateDistanceR',
      width: 160,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.intermediateDistanceR;
      },
    },
    {
      key: 'readingDistanceR',
      title: 'ReadingDistanceR',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.readingDistanceR;
      },
    },
    {
      key: 'vertexDistanceR',
      title: 'VertexDistanceR',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.vertexDistanceR;
      },
    },
    {
      key: 'wrapAngleR',
      title: 'WrapAngleR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.wrapAngleR;
      },
    },
    {
      key: 'tiltAngleR',
      title: 'TiltAngleR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.tiltAngleR;
      },
    },
    {
      key: 'pdr',
      title: 'PDR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.pdr;
      },
    },
    {
      key: 'eyePointR',
      title: 'EyePointR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.eyePointR;
      },
    },
    {
      key: 'freamDataBoxAR',
      title: 'FreamDataBoxAR',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.freamDataBoxAR;
      },
    },
    {
      key: 'freamDataBoxBR',
      title: 'FreamDataBoxBR',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.freamDataBoxBR;
      },
    },
    {
      key: 'freamDataBoxEDR',
      title: 'FreamDataBoxEDR',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.freamDataBoxEDR;
      },
    },
    {
      key: 'dblr',
      title: 'DBLR',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.dblr;
      },
    },
    {
      key: 'mirrorCoatingR',
      title: 'MirrorCoatingR',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.mirrorCoatingR;
      },
    },
    {
      key: 'salesLensCodeL',
      title: '销售镜种代码L',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.salesLensCodeL;
      },
    },
    {
      key: 'salesLensNameL',
      title: '销售镜种名称L',
      width: 200,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.salesLensNameL;
      },
    },
    {
      key: 'isRxL',
      title: '是否为Rx(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      exportRender: row => {
        return Boolean(row.isRxL) ? '是' : '否';
      },
      render: row => {
        return <QSwitch value={Boolean(row.isRxL)} disabled />;
      },
    },
    {
      key: 'diameterL',
      title: '镜大L',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.diameterL;
      },
    },
    {
      key: 'qtyL',
      title: '数量L',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.qtyL;
      },
    },
    {
      key: 'sphl',
      title: 'SPHL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.sphl;
      },
    },
    {
      key: 'cyll',
      title: 'CYLL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.cyll;
      },
    },
    {
      key: 'axisL',
      title: 'AxisL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.axisL;
      },
    },
    {
      key: 'addL',
      title: 'AddL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.addL;
      },
    },
    {
      key: 'prism1L',
      title: 'Prism1L',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.prism1L;
      },
    },
    {
      key: 'base1L',
      title: 'Base1L',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.base1L;
      },
    },
    {
      key: 'prism2L',
      title: 'Prism2L',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.prism2L;
      },
    },
    {
      key: 'base2L',
      title: 'Base2L',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.base2L;
      },
    },
    {
      key: 'etl',
      title: 'ETL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.etl;
      },
    },
    {
      key: 'bcl',
      title: 'BCL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.bcl;
      },
    },
    {
      key: 'decenterL',
      title: 'DecenterL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.decenterL;
      },
    },
    {
      key: 'angleL',
      title: 'AngleL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.angleL;
      },
    },
    {
      key: 'distanceL',
      title: 'DistanceL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.distanceL;
      },
    },
    {
      key: 'thicknessL',
      title: 'ThicknessL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.thicknessL;
      },
    },
    {
      key: 'colourL',
      title: 'ColourL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.colourL;
      },
    },
    {
      key: 'intermediateDistanceL',
      title: 'IntermediateDistanceL',
      width: 160,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.intermediateDistanceL;
      },
    },
    {
      key: 'readingDistanceL',
      title: 'ReadingDistanceL',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.readingDistanceL;
      },
    },
    {
      key: 'vertexDistanceL',
      title: 'VertexDistanceL',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.vertexDistanceL;
      },
    },
    {
      key: 'wrapAngleL',
      title: 'WrapAngleL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.wrapAngleL;
      },
    },
    {
      key: 'tiltAngleL',
      title: 'TiltAngleL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.tiltAngleL;
      },
    },
    {
      key: 'pdl',
      title: 'PDL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.pdl;
      },
    },
    {
      key: 'eyePointL',
      title: 'EyePointL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.eyePointL;
      },
    },
    {
      key: 'freamDataBoxAL',
      title: 'FreamDataBoxAL',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.freamDataBoxAL;
      },
    },
    {
      key: 'freamDataBoxBL',
      title: 'FreamDataBoxBL',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.freamDataBoxBL;
      },
    },
    {
      key: 'freamDataBoxEDL',
      title: 'FreamDataBoxEDL',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.freamDataBoxEDL;
      },
    },
    {
      key: 'dbll',
      title: 'DBLL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.dbll;
      },
    },
    {
      key: 'mirrorCoatingL',
      title: 'MirrorCoatingL',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.mirrorCoatingL;
      },
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 250,
      align: 'center',
    },
    {
      key: 'creator',
      title: () => $t('Common.Creator'),
      width: 100,
      align: 'center',
    },
    {
      key: 'creationTime',
      title: () => $t('Common.CreationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.creationTime),
    },
    {
      key: 'lastModifier',
      title: () => $t('Common.LastModifier'),
      width: 100,
      align: 'center',
    },
    {
      key: 'lastModificationTime',
      title: () => $t('Common.LastModificationTime'),
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.lastModificationTime),
    },
  ],
  form: {
    orderNumber: null,
    customerOrderNumber: null,
    storeId: null,
    storeCityCode: null,
    salesLensCode: null,
    creationTimeStart: startOfDay(),
    creationTimeEnd: endOfDay(),
    uniqueValues: [],
  },
  searchColumns: () => [
    {
      type: 'DatePicker',
      field: ['creationTimeStart', 'creationTimeEnd'],
      label: '创建时间',
    },
    {
      type: 'Text',
      field: 'orderNumber',
      label: '订单号',
    },
    {
      type: 'Text',
      field: 'customerOrderNumber',
      label: '客户单号',
    },
    {
      type: 'Select',
      field: 'storeId',
      label: '门店',
      componentProps() {
        return {
          options: storeProps.options.value,
          valueField: 'id',
          labelField: 'code',
          onScroll: storeProps.scroll,
          onSearch: storeProps.search,
          renderLabel: (option: BasicData.StoreDto) => `${option.code}(${option.name})`,
        };
      },
    },
    {
      type: 'Text',
      field: 'storeCityCode',
      label: '门店区号代码',
    },
    {
      type: 'Text',
      field: 'salesLensCode',
      label: '销售镜种代码',
    },
  ],
});
//const brandFormRef = ref();
const scanAddAndPrintFormRef = ref();
const scanAddFormRef = ref();
const scanRemoveFormRef = ref();
const importFormRef = ref();
const batchModifyDeliveredOnFormRef = ref();
// const remove = async (id?: number) => {
//   action(id, (ids: Array<number>) => {
//     BrandApi.remove(ids).then(() => {
//       window.$message?.success('删除成功');
//       refresh();
//     });
//   });
// };
// const add = () => {
//   brandFormRef.value.openDialog();
// };
// const edit = (id?: number) => {
//   action(id, (ids: Array<number>) => {
//     if (ids.length > 1) {
//       window.$message?.error('只能选择一个装箱单!');
//       return;
//     }
//     brandFormRef.value.openDialog(ids[0]);
//   });
// };

const action = (id: number | undefined | null, callBack: Function) => {
  let ids = [];
  if (id) {
    ids.push(id);
  } else {
    ids = form.value.uniqueValues ?? [];
    if (ids.length <= 0) {
      window.$message?.error('请选择装箱单!');
      return undefined;
    }
  }
  callBack(ids);
};
const exportBoxBill = async () => {
  await PackingSlipApi.exportBoxBill(form.value).then(res => {
    print(res);
    refresh();
  });
};
const exportBill = async () => {
  await PackingSlipApi.exportBill(form.value).then(res => {
    print(res);
    refresh();
  });
};
const exportExcel = async () => {
  exportXlsx({ fileName: '装箱单列表', columns: tableColumns.value, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const exportParcelContent = () => {
  PackingSlipApi.exportParcelContent(form.value);
};
const importExcel = async () => {
  importFormRef.value.openDialog();
};
const addAndPrint = () => {
  scanAddAndPrintFormRef.value.openDialog();
};
const add = () => {
  scanAddFormRef.value.openDialog();
};
const remove = () => {
  scanRemoveFormRef.value.openDialog();
};
const batchModifyDeliveredOn = (id?: number | null) => {
  action(id, (ids: Array<number>) => {
    batchModifyDeliveredOnFormRef.value.openDialog(ids);
  });
};
onMounted(() => {});
</script>

<template>
  <q-view>
    <q-table :row-key="rowKey" :data="data" :columns="tableColumns" :pagination="pagination" v-model:checked-row-keys="form.uniqueValues" :search-form-props="searchFormProps">
      <template #buttons>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.PackingSlip.System_PackingSlip_Add" @click="addAndPrint">扫描单号添加并打印</q-button>
        <q-button type="primary" icon="fluent-apps-add-in-24-regular" :licenses="license.PackingSlip.System_PackingSlip_Add" @click="add">扫描单号添加</q-button>
        <q-button type="danger" icon="fluent-delete-28-regular" :licenses="license.PackingSlip.System_PackingSlip_Remove" @click="remove">扫描单号删除</q-button>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
        <q-button type="import" icon="fluent-contract-down-left-28-regular" @click="importExcel">{{ $t('common.import') }}</q-button>
        <n-popconfirm @positive-click="exportBill()">
          <template #trigger>
            <q-button type="print" icon="fluent-print-48-regular">打印镜袋</q-button>
          </template>
          是否打印镜袋?
        </n-popconfirm>
        <n-popconfirm @positive-click="exportBoxBill()">
          <template #trigger>
            <q-button type="print" icon="fluent-print-48-regular">打印盒子贴纸</q-button>
          </template>
          是否打印盒子贴纸?
        </n-popconfirm>
        <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportParcelContent">导出包裹内容</q-button>
        <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.PackingSlip.System_PackingSlip_Modify" @click="batchModifyDeliveredOn()">批量更新出货时间</q-button>
      </template>
    </q-table>
    <brand-form ref="brandFormRef" @refresh="refresh"></brand-form>
    <import-form ref="importFormRef" title="装箱单导入" :export="PackingSlipApi.exportTemplate" :import="PackingSlipApi.import" @refresh="refresh"></import-form>
    <ScanAddAndPrintForm ref="scanAddAndPrintFormRef" @refresh="refresh"></ScanAddAndPrintForm>
    <ScanAddForm ref="scanAddFormRef" @refresh="refresh"></ScanAddForm>
    <ScanRemoveForm ref="scanRemoveFormRef" @refresh="refresh"></ScanRemoveForm>
    <BatchModifyDeliveredOnForm ref="batchModifyDeliveredOnFormRef" @refresh="refresh"></BatchModifyDeliveredOnForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
