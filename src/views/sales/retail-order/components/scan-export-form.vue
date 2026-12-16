<script lang="tsx" setup>
import RetailOrderApi from '@/api/retail-order';
import { $t } from '@/locales';
import { exportXlsx } from '@/utils/xlsx';
import { Columns } from '@/components/table/types';
import dayjs from 'dayjs';
import { formatDateTime } from '@/utils/date';
defineOptions({ name: 'ScanExportForm' });
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 1000,
      height: 600,
    },
    form: { number: '' },
    orders: [] as Array<Sales.RetailOrderDto>,
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Sales.RetailOrderDto, Base.PagedResultRequestDto>({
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
      key: 'number',
      title: '散镜订单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'customerOrderNumber',
      title: '客户单号',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'customerPONumber',
      title: '客户PO号',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'documentaryBarCode',
      title: '跟单条码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'storeCode',
      title: '门店代码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeCode,
    },
    // {
    //   key: 'storeName',
    //   title: '门店名称',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => row.storeName,
    // },
    {
      key: 'companyCode',
      title: '公司代码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.companyCode,
    },
    // {
    //   key: 'companyName',
    //   title: '公司名称',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => row.companyName,
    // },
    {
      key: 'salesSpuCodeR',
      title: '销售产品代码(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCodeR,
    },
    {
      key: 'spuCodeR',
      title: '产品代码(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCodeR,
    },
    {
      key: 'sphR',
      title: 'SPH(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cylR',
      title: 'CYL(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'qtyR',
      title: '数量(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'salesSpuCodeL',
      title: '销售产品代码(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCodeL,
    },
    {
      key: 'spuCodeL',
      title: '产品代码(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCodeL,
    },
    {
      key: 'sphL',
      title: 'SPH(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cylL',
      title: 'CYL(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'qtyL',
      title: '数量(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'operate',
      title: () => $t('common.action'),
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'right',
      render: row => {
        return (
          <QButton type="error" size="tiny" onClick={() => remove(row)}>
            移除
          </QButton>
        );
      },
    },
  ],
});
const numberRef = ref();
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '扫描导出';
  data.value = state.orders;
  await init();
};
const exportExcel = async () => {
  const columns: Columns<Sales.RetailOrderDto> = [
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
      key: 'isPrinted',
      title: '是否打印',
      width: 80,
      align: 'center',
      fixed: 'left',
      exportRender: row => (row.isPrinted ? 'TRUE' : 'FALSE'),
      render: row => {
        return <QSwitch value={row.isPrinted} disabled />;
      },
    },
    {
      key: 'number',
      title: '散镜订单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.number;
      },
    },
    {
      key: 'outArea',
      title: '传出区',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'sequenceNumber',
      title: '流水号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'hknumber',
      title: '流水号HK',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'customerOrderNumber',
      title: '客户单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'customerPONumber',
      title: '客户PO号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'documentaryBarCode',
      title: '跟单条码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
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
      render: row => row.currentRetailOrderTracking?.outDepartmentName,
    },
    {
      key: 'inDepartmentName',
      title: 'In',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentRetailOrderTracking?.inDepartmentName,
    },
    {
      key: 'workStepName',
      title: '工序',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentRetailOrderTracking?.workStepName,
    },
    {
      key: 'reason',
      title: '扫描原因',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.currentRetailOrderTracking?.reason,
    },
    {
      key: 'workStepCreationTime',
      title: '操作时间',
      width: 160,
      align: 'center',
      render: row => (!row.currentRetailOrderTracking?.creationTime ? '' : dayjs(row.currentRetailOrderTracking?.creationTime).format('YYYY-MM-DD HH:mm:ss:SSS')),
    },
    {
      key: 'outGood',
      title: '擬出貨',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'outGoodTime',
      title: '擬出時段',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'material',
      title: '玻璃胶片',
      width: 80,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'storeCode',
      title: '门店代码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeCode,
    },
    {
      key: 'storeName',
      title: '门店名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.storeName,
    },
    {
      key: 'companyCode',
      title: '公司代码',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.companyCode,
    },
    {
      key: 'companyName',
      title: '公司名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.companyName,
    },
    {
      key: 'salesSpuCodeR',
      title: '销售产品代码(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCodeR,
    },
    {
      key: 'salesSpuNameR',
      title: '销售产品名称(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuNameR,
    },
    {
      key: 'salesSpuPacketInfoR',
      title: '包装信息(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuPacketInfoR,
    },
    {
      key: 'customerSpuCodeR',
      title: '客人产品代码(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerSpuCodeR,
    },
    {
      key: 'customerSpuBagNumberR',
      title: '客人产品镜袋编号(R)',
      width: 140,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerSpuBagNumberR,
    },
    {
      key: 'brandCodeR',
      title: '品牌代码(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.brandCodeR,
    },
    {
      key: 'brandNameR',
      title: '品牌名称(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.brandNameR,
    },
    {
      key: 'spuCodeR',
      title: '产品代码(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCodeR,
    },
    {
      key: 'spuNameR',
      title: '产品名称(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuNameR,
    },
    {
      key: 'supplierCodeR',
      title: '供应商代码(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.supplierCodeR,
    },
    {
      key: 'warehouseCodeR',
      title: '仓库代码(R)',
      width: 90,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseCodeR,
    },
    {
      key: 'warehouseNameR',
      title: '仓库名称(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseNameR,
    },
    // {
    //   key: 'degreesTypeR',
    //   title: '度数类型(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    {
      key: 'sphR',
      title: 'SPH(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cylR',
      title: 'CYL(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'addR',
      title: 'Add(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'diameterR',
      title: '直径(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'axisR',
      title: '轴位(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'pdR',
      title: '瞳距(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    // {
    //   key: 'phr',
    //   title: '镜高(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'baseR',
    //   title: '面弯(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'centerThicknessR',
    //   title: '中心厚度(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'knifeSideR',
    //   title: '刀边(R)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => {
    //     return <QSwitch value={row.knifeSideR} disabled />;
    //   },
    // },
    // {
    //   key: 'decenterR',
    //   title: '移心(R)',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'prismR',
    //   title: '棱镜(R)',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    {
      key: 'qtyR',
      title: '数量(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'leaveStockQtyR',
      title: '已出货数量(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'salesSpuCodeL',
      title: '销售产品代码(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCodeL,
    },
    {
      key: 'salesSpuNameL',
      title: '销售产品名称(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuNameL,
    },
    {
      key: 'salesSpuPacketInfoL',
      title: '包装信息(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuPacketInfoL,
    },
    {
      key: 'customerSpuCodeL',
      title: '客人产品代码(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerSpuCodeL,
    },
    {
      key: 'customerSpuBagNumberL',
      title: '客人产品镜袋编号(L)',
      width: 140,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.customerSpuBagNumberL,
    },
    {
      key: 'brandCodeL',
      title: '品牌代码(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.brandCodeL,
    },
    {
      key: 'brandNameL',
      title: '品牌名称(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.brandNameL,
    },
    {
      key: 'spuCodeL',
      title: '产品代码(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCodeL,
    },
    {
      key: 'spuNameL',
      title: '产品名称(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuNameL,
    },
    {
      key: 'supplierCodeL',
      title: '供应商代码(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.supplierCodeL,
    },
    {
      key: 'warehouseCodeL',
      title: '仓库代码(L)',
      width: 90,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseCodeL,
    },
    {
      key: 'warehouseNameL',
      title: '仓库名称(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseNameL,
    },
    // {
    //   key: 'degreesTypeL',
    //   title: '度数类型(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    {
      key: 'sphL',
      title: 'SPH(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cylL',
      title: 'CYL(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'addL',
      title: 'Add(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'diameterL',
      title: '直径(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'axisL',
      title: '轴位(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'pdL',
      title: '瞳距(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    // {
    //   key: 'phl',
    //   title: '镜高(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'baseL',
    //   title: '面弯(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'centerThicknessL',
    //   title: '中心厚度(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'knifeSideL',
    //   title: '刀边(L)',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    //   render: row => {
    //     return <QSwitch value={row.knifeSideL} disabled />;
    //   },
    // },
    // {
    //   key: 'decenterL',
    //   title: '移心(L)',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'prismL',
    //   title: '棱镜(L)',
    //   width: 150,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    {
      key: 'qtyL',
      title: '数量(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'leaveStockQtyL',
      title: '已出货数量(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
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
    },
    {
      key: 'tintingColor',
      title: '茶色',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'mirror',
      title: '水银',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'tintingCode',
      title: '染色',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'tintingName',
      title: '染色名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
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
      render: row => {
        return <QSwitch value={row.uv} disabled />;
      },
    },
    {
      key: 'hard',
      title: '加硬',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.hard} disabled />;
      },
    },
    {
      key: 'polish',
      title: '抛光',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return <QSwitch value={row.polish} disabled />;
      },
    },
    {
      key: 'auro',
      title: '彩边',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    // {
    //   key: 'cheBian',
    //   title: '车边',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'kaiKeng',
    //   title: '开坑',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'piHua',
    //   title: '批花',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'zuanKong',
    //   title: '钻孔',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'frame',
    //   title: '镜架',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'polish',
    //   title: 'POLISH',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'auro',
    //   title: 'AURO',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'edge',
    //   title: 'EDGE',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'super',
    //   title: 'SUPER',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'special',
    //   title: 'SPECIAL',
    //   width: 100,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    // {
    //   key: 'specialCode',
    //   title: 'SPECIAL_CODE',
    //   width: 120,
    //   align: 'center',
    //   ellipsis: {
    //     tooltip: true,
    //   },
    // },
    {
      key: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return $t(`RetailOrderStatusEnum.${row.status}`);
      },
    },
    {
      key: 'finishedTime',
      title: '完成时间',
      width: 160,
      align: 'center',
      render: row => formatDateTime(row.finishedTime),
    },
    {
      key: 'remark',
      title: () => $t('Common.Remark'),
      width: 250,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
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
  ];
  exportXlsx({ fileName: '散镜订单列表', columns: columns, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const exportSimpleExcel = async () => {
  const simpleTableColumns: Columns<Sales.RetailOrderDto> = [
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
      key: 'number',
      title: '散镜订单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.number;
      },
    },
    {
      key: 'customerOrderNumber',
      title: '客户单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'documentaryBarCode',
      title: '跟单条码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'salesSpuCodeR',
      title: '销售产品代码(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCodeR,
    },
    {
      key: 'spuCodeR',
      title: '产品代码(R)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCodeR,
    },
    {
      key: 'sphR',
      title: 'SPH(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cylR',
      title: 'CYL(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'qtyR',
      title: '数量(R)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'salesSpuCodeL',
      title: '销售产品代码(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.salesSpuCodeL,
    },
    {
      key: 'spuCodeL',
      title: '产品代码(L)',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCodeL,
    },
    {
      key: 'sphL',
      title: 'SPH(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'cylL',
      title: 'CYL(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'qtyL',
      title: '数量(L)',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
    },
  ];
  exportXlsx({ fileName: '散镜订单简单列表', columns: simpleTableColumns, data: data.value, uniqueValues: form.value.uniqueValues, rowKey: rowKey });
};
const exportYjjdk = async () => {
  if (state.orders.length > 0) {
    RetailOrderApi.exportYjjdk(state.orders.map(x => x.id ?? 0));
  }
};
/** 加载基础数据,字典等 */
const init = async () => {};
const addOrder = async () => {
  await RetailOrderApi.getByNumber(state.form.number).then(res => {
    if (state.orders.find(x => x.id == res.data.id)) {
      window.$message?.error(`散镜订单${res.data.number}已存在!`);
    } else {
      state.orders.push(res.data);
    }
    state.form.number = '';
    numberRef.value.focus();
  });
};
const remove = (row: Sales.RetailOrderDto) => {
  state.orders = state.orders.filter(item => item.id != row.id);
};
// 暴露变量
defineExpose({
  openDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel">{{ $t('common.export') }}</q-button>
      <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportSimpleExcel">导出简单列表</q-button>
      <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportYjjdk">导出出货明细</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" label-width="100px" @submit.native.prevent>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="散镜单号" path="number">
            <n-input ref="numberRef" v-model:value="state.form.number" placeholder="请输入散镜单号" autocomplete="off" @keyup.enter="addOrder" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24"><q-table :row-key="rowKey" :data="data" :columns="tableColumns" v-model:checked-row-keys="form.uniqueValues" :height="500" /></n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
