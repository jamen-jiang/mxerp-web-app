<script lang="tsx" setup>
import { QtyTypeEnum } from '@/enums';
import { toSemiProductSkuInfos } from '@/utils/array';
import { DataTableCreateSummary, NInputNumber } from 'naive-ui';
import { Column, Columns } from '../table/types';
defineOptions({ name: 'QSemiProductRangeView' });
const props = defineProps({
  height: {
    type: [Number, String],
    default: 500,
  },
  qtyType: {
    type: String as PropType<string | null>,
    default: QtyTypeEnum.Qty,
  },
  salesSpu: {
    type: Object as PropType<BasicData.SalesSpuResponse | null | undefined>,
  },
  spu: {
    type: Object as PropType<BasicData.SpuResponse | null | undefined>,
  },
  warehouse: {
    type: Object as PropType<BasicData.WarehouseResponse | null | undefined>,
  },
  skus: {
    type: Array as PropType<Array<BasicData.SkuResponse> | null | undefined>,
  },
  skuInfos: {
    type: Array as PropType<Array<Base.SkuInfoResponse> | null | undefined>,
  },
  isEdit: {
    type: Boolean,
    default: false,
  },
  isPositiveNumber: {
    type: Boolean,
    default: true,
  },
});

const eyeTypes = computed(() => {
  const eyeTypes = ['RL', 'R', 'L'];
  return eyeTypes;
});

const field = computed(() => {
  if (props.qtyType == QtyTypeEnum.FreezeQty) return 'freezeQty';
  else if (props.qtyType == QtyTypeEnum.UpperLimitQty) return 'upperLimitQty';
  else if (props.qtyType == QtyTypeEnum.LowerLimitQty) return 'lowerLimitQty';
  else if (props.qtyType == QtyTypeEnum.EnterStockQty) return 'enterStockQty';
  else if (props.qtyType == QtyTypeEnum.LeaveStockQty) return 'leaveStockQty';
  else if (props.qtyType == QtyTypeEnum.PurchaseQty) return 'purchaseQty';
  else if (props.qtyType == QtyTypeEnum.ProfitQty) return 'profitQty';
  else if (props.qtyType == QtyTypeEnum.LossQty) return 'lossQty';
  else if (props.qtyType == QtyTypeEnum.DeductQty) return 'deductQty';
  else if (props.qtyType == QtyTypeEnum.CustomizedQty) return 'customizedQty';
  else if (props.qtyType == QtyTypeEnum.OweQty) return 'oweQty';
  else if (props.qtyType == QtyTypeEnum.ActualQty) return 'actualQty';
  else if (props.qtyType == QtyTypeEnum.ReversalQty) return 'reversalQty';
  else if (props.qtyType == QtyTypeEnum.PendingLeaveStockQty) return 'pendingLeaveStockQty';
  else if (props.qtyType == QtyTypeEnum.CanLeaveStockQty) return 'canLeaveStockQty';
  else return 'qty';
});
const emits = defineEmits(['update:skuInfos']);
const data = computed(() => {
  var table = toSemiProductSkuInfos(props.skus, props.skuInfos, field.value);
  return table;
});
const getColumns = () => {
  const columns: Columns<any> = [
    {
      key: 'diameter',
      title: '镜大',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'base',
      title: '面弯',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
    {
      key: 'add',
      title: 'Add',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
  ];
  let col = 0;
  for (let eyeType of eyeTypes.value) {
    columns.push(setColumn(eyeType, col));
    col++;
  }
  columns.push({
    key: 'total',
    title: 'Total',
    width: 100,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    fixed: 'right',
    render: row => {
      return (row['R'][field.value] ?? 0) + (row['L'][field.value] ?? 0) + (row['RL'][field.value] ?? 0);
    },
  });
  return columns;
};
const setColumn = (eyeType: string, col: number) => {
  var column: Column<any> = {
    key: eyeType,
    title: eyeType,
    width: 100,
    align: 'center',
    render: (row, rowIndex) => {
      // 有没有对应 sku 在拼数据时已经判定过，这里再扫一遍 skus 是每格一次全表 find
      const hasSku = row[eyeType]['hasSku'] === true;
      const cellId = `cell-${rowIndex}-${col}`; // 唯一 ID
      return (
        <NInputNumber
          id={cellId}
          size="small"
          status={props.isEdit && !hasSku ? 'error' : undefined}
          readonly={props.isEdit && hasSku ? false : true}
          bordered={props.isEdit}
          placeholder=""
          showButton={false}
          min={props.isEdit && props.isPositiveNumber ? 0 : undefined}
          max={props.isEdit && !props.isPositiveNumber ? 0 : undefined}
          value={row[eyeType][field.value]}
          onUpdateValue={v => {
            updateSemiProductSkuInfos(eyeType, row['diameter'] ?? 0, row['base'] ?? 0, row['add'] ?? 0, row[eyeType], v ?? 0);
          }}
          {...({
            onKeydown: (e: KeyboardEvent) => {
              if (e.key == 'Enter') {
                e.preventDefault();
                const currentId = (e.currentTarget as HTMLElement).id;
                if (!currentId) return;
                const parts = currentId.split('-');
                const rowIdx = parseInt(parts[1], 10);
                const colIdx = parseInt(parts[2], 10);
                const totalRows = data.value?.length ?? 0;
                const totalCols = eyeTypes.value.length;

                let nextRow = rowIdx + 1;
                let nextCol = colIdx;
                if (nextRow >= totalRows) {
                  nextRow = 0;
                  nextCol = colIdx + 1;
                  if (nextCol >= totalCols) {
                    nextCol = 0; // 循环到第一列，或可改为不跳转
                  }
                }
                const nextId = `cell-${nextRow}-${nextCol}`;
                const nextElement = document.getElementById(nextId);
                if (nextElement) {
                  const input = nextElement.querySelector('input') as HTMLInputElement | null;
                  input?.focus();
                  input?.select();
                }
              }
            },
          } as any)}
        ></NInputNumber>
      );
    },
  };
  return column;
};
const getSummary = () => {
  const summary: DataTableCreateSummary<any> = pageData => {
    let t = {} as any;
    t['RL'] = {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => {
          return prevValue + (row['RL'][field.value] ?? 0);
        }, 0)
      ),
    };
    t['R'] = {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => {
          return prevValue + (row['R'][field.value] ?? 0);
        }, 0)
      ),
    };
    t['L'] = {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => {
          return prevValue + (row['L'][field.value] ?? 0);
        }, 0)
      ),
    };
    t['total'] = {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => {
          let total = (row['R'][field.value] ?? 0) + (row['L'][field.value] ?? 0) + (row['RL'][field.value] ?? 0);
          return prevValue + total;
        }, 0)
      ),
    };
    return t;
  };
  return summary;
};
// 模板里直接调函数的话，每次渲染都交一份全新的 columns/summary 给 q-table，NDataTable 会整表重建列
const columns = computed(() => getColumns());
const summary = computed(() => getSummary());
const updateSemiProductSkuInfos = (eyeType: string, diameter: number, base: number, add: number, row: any, v?: number | null) => {
  let skuInfos = props.skuInfos ?? [];
  let skuInfo = skuInfos?.find(
    x =>
      (x.skuAttributes ? x.skuAttributes['EyeType'] : null) == eyeType &&
      parseInt(x.skuAttributes ? x.skuAttributes['Diameter'] : null) == diameter &&
      parseInt(x.skuAttributes ? x.skuAttributes['Base'] : null) == base &&
      parseInt(x.skuAttributes ? x.skuAttributes['Add'] : null) == add
  );
  if (skuInfo) {
    skuInfo[field.value] = v;
  } else {
    skuInfo = {
      salesSkuId: row.salesSkuId,
      salesSpuId: row.salesSpuId,
      salesSpuCode: props.salesSpu?.code,
      salesSpuName: props.salesSpu?.name,
      skuId: row.skuId,
      spuId: row.spuId,
      spuCode: props.spu?.code,
      spuName: props.spu?.name,
      supplierId: props.spu?.supplierId,
      supplierCode: props.spu?.supplierCode,
      supplierName: props.spu?.supplierName,
      unit: props.spu?.unitCode,
      warehouseId: props.warehouse?.id,
      warehouseCode: props.warehouse?.code,
      warehouseName: props.warehouse?.name,
      skuAttributes: row.skuAttributes,
      spuAttributes: row.spuAttributes,
      otherAttributes: row.otherAttributes,
    };
    skuInfo[field.value] = v;
    skuInfos.push(skuInfo);
  }
  emits('update:skuInfos', skuInfos);
};
</script>
<template>
  <div style="height: 100%; width: 100%; position: relative; display: flex; flex-direction: column" class="xyTable">
    <q-table :data="data" :columns="columns" :height="height" :single-line="false" :summary="summary" />
  </div>
</template>

<style lang="scss">
.xyTable .n-data-table .n-data-table-td {
  padding: 1px;
}
.xyTable .n-data-table .n-data-table-td:last-child {
  padding: 10px;
}
</style>
