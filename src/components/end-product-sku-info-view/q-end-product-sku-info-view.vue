<script lang="tsx" setup>
import { QtyTypeEnum } from '@/enums';
import { toEndProductSkuInfos } from '@/utils/array';
import { NInputNumber, NTag } from 'naive-ui';
import { Columns } from '../table/types';
import { getContrastColor } from '@/utils/common';
defineOptions({ name: 'QEndProductStockInfoView' });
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
    type: Array as PropType<Array<Base.BasicSkuResponse> | null | undefined>,
  },
  skuInfos: {
    type: Array as PropType<Array<Base.SkuInfoResponse> | null | undefined>,
  },
  diameters: {
    type: Array as PropType<Array<BasicData.DiameterResponse> | null | undefined>,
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
const initData = () => {
  let data = {
    showDropdown: false,
    x: 0,
    y: 0,
  };
  return data;
};
const state = reactive(initData());
interface Diameter {
  size?: number | null;
  color?: string | null;
}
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
const emits = defineEmits(['update:skuInfos', 'setSkuInfos']);
const activeTab = ref('-/-');
const panes = [
  { name: '-/-', label: '近视' },
  { name: '+/-', label: '老花' },
];
// ===================== 直径/尺寸列表（从 skuInfos 提取，去重） =====================
const diameters = computed<Diameter[] | undefined>(() => {
  if (!props.skuInfos) return undefined;
  const list = props.skuInfos.filter(item => item.otherAttributes && item.otherAttributes['Size'] != 99);
  if (!list || list.length === 0) return undefined;

  const result: Diameter[] = [];
  for (const item of list) {
    const size = item.otherAttributes?.['Size'] ?? null;
    if (size != null) {
      if (!result.find(x => x.size === size)) {
        const color = props.diameters?.find(x => x.size === size)?.color;
        result.push({ size, color });
      }
    }
  }
  return result;
});

// ===================== 尺寸 → 颜色 查找函数 =====================
const getColorBySize = (value?: number | null, size?: number | null): string => {
  const found = props.diameters?.find(d => d.size === size);
  return found?.color ?? (value ? '#DAEDAC' : 'transparent');
};
// ===================== 提取 CYL（用于列头） =====================
const cylValues = computed(() => {
  const set = new Set<number>();
  if (!props.skus) return [];
  for (const sku of props.skus) {
    const val = sku.keyAttributes?.['CYL'];
    if (val !== undefined && val >= -400 && val <= 0) {
      set.add(Number(val));
    }
  }
  return Array.from(set).sort((a, b) => Math.abs(a) - Math.abs(b));
});

// ===================== 矩阵数据（纯 computed，完全响应式） =====================
const rawTableData = computed(() => {
  return toEndProductSkuInfos(activeTab.value, props.skus, props.skuInfos, field.value);
});

// ===================== 计算 Tab 数量总和 =====================
const total = (name: string): number => {
  if (!props.skuInfos || props.skuInfos.length === 0) return 0;

  let sum = 0;
  for (const item of props.skuInfos) {
    const sph = item.skuAttributes?.['SPH'];
    if (sph === undefined) continue;
    const numSph = Number(sph);
    if (name === '-/-' && numSph > 0) continue;
    if (name === '+/-' && numSph <= 0) continue;
    sum += (item as any)[field.value] ?? 0;
  }
  return sum;
};

const columns = computed(() => {
  const cyls = cylValues.value;
  if (cyls.length === 0) return [];

  const cols: Columns<any> = [
    {
      key: 'sph',
      title: 'SPH/CYL',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
    },
  ];
  for (let colIndex = 0; colIndex < cyls.length; colIndex++) {
    const cyl = cyls[colIndex];
    cols.push({
      key: cyl.toString(),
      title: String(cyl),
      width: 100,
      align: 'center',
      render: (row: any, rowIndex: number) => {
        const cellData = row[cyl.toString()];
        const qty = cellData[field.value];
        const size = cellData?.otherAttributes?.Size ?? null;
        const color = getColorBySize(qty, size);
        const cellId = `cell-${rowIndex}-${colIndex}`;
        return h(
          'div',
          {
            style: {
              border: '4px solid',
              borderColor: color,
            },
          },
          h(NInputNumber, {
            id: cellId,
            key: cellId,
            size: 'small',
            style: { width: '100%' },
            readonly: !props.isEdit,
            bordered: false,
            placeholder: '',
            showButton: false,
            min: props.isEdit && props.isPositiveNumber ? 0 : undefined,
            max: props.isEdit && !props.isPositiveNumber ? 0 : undefined,
            value: qty,
            onUpdateValue: (v: number | null) => {
              updateEndProductStockInfos(row.sph, cyl, cellData, v ?? 0);
            },
            onKeydown: (e: KeyboardEvent) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const currentId = (e.currentTarget as HTMLElement).id;
                if (!currentId) return;
                const parts = currentId.split('-');
                const r = parseInt(parts[1], 10);
                const c = parseInt(parts[2], 10);
                const totalRows = rawTableData.value.length;
                const totalCols = cyls.length;

                let nextRow = r + 1;
                let nextCol = c;
                if (nextRow >= totalRows) {
                  nextRow = 0;
                  nextCol = c + 1;
                  if (nextCol >= totalCols) nextCol = 0;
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
          })
        );
      },
    });
  }

  cols.push({
    title: 'Total',
    key: 'row_total',
    width: 80,
    align: 'center',
    render: (row: any) => {
      let total = 0;
      for (const cyl of cyls) {
        const cell = row[cyl.toString()];
        total += cell?.[field.value] ?? 0;
      }
      return total;
    },
  });

  return cols;
});
// ===================== 汇总行 =====================
const summaryTotals = computed(() => {
  const data = rawTableData.value;
  const result: Record<string, number> = {};
  for (const cyl of cylValues.value) {
    const colKey = cyl.toString();
    let sum = 0;
    for (const row of data) {
      const cell = row[colKey];
      sum += cell?.[field.value] ?? 0;
    }
    result[colKey] = sum;
  }
  let rowTotal = 0;
  for (const row of data) {
    let rowSum = 0;
    for (const cyl of cylValues.value) {
      const cell = row[cyl.toString()];
      rowSum += cell?.[field.value] ?? 0;
    }
    rowTotal += rowSum;
  }
  result['row_total'] = rowTotal;
  return result;
});

const getSummary = () => {
  return () => {
    const summaryRow: Record<string, any> = {};
    summaryRow['sph'] = { value: h('span', { style: { color: 'red', fontWeight: 'bold' } }, 'Total') };
    for (const cyl of cylValues.value) {
      const colKey = cyl.toString();
      summaryRow[colKey] = { value: h('span', { style: { color: 'red' } }, summaryTotals.value[colKey]) };
    }
    summaryRow['row_total'] = { value: h('span', { style: { color: 'red', fontWeight: 'bold' } }, summaryTotals.value['row_total']) };
    return summaryRow;
  };
};
// 每次渲染都给一个新函数，q-table 的 summary 就跟着变，NDataTable 会重算整表
const summary = computed(() => getSummary());
const updateEndProductStockInfos = (sph: number, cyl: number, row: any, v: number) => {
  // 深拷贝一份，避免直接修改 props
  let skuInfos = props.skuInfos ? [...props.skuInfos] : [];
  const key = `${sph}_${cyl}`;

  // 构建查找 Map
  const skuInfoMap = new Map<string, Base.SkuInfoResponse>();
  for (const item of skuInfos) {
    const isph = item.skuAttributes?.['SPH'];
    const icyl = item.skuAttributes?.['CYL'];
    if (isph !== undefined && icyl !== undefined) {
      skuInfoMap.set(`${Number(isph)}_${Number(icyl)}`, item);
    }
  }

  let skuInfo = skuInfoMap.get(key);

  if (skuInfo) {
    skuInfo[field.value] = v;
  } else {
    const matrixSku = props.skus?.find(m => {
      const msph = m.keyAttributes?.['SPH'];
      const mcyl = m.keyAttributes?.['CYL'];
      return Number(msph) === sph && Number(mcyl) === cyl;
    });

    const newSku: any = {
      skuId: row.skuId ?? matrixSku?.skuId ?? null,
      salesSkuId: row.salesSkuId ?? matrixSku?.salesSkuId ?? null,
      salesSpuId: row.salesSpuId ?? matrixSku?.salesSpuId ?? null,
      spuId: row.spuId ?? matrixSku?.spuId ?? null,
      salesSpuCode: props.salesSpu?.code ?? null,
      salesSpuName: props.salesSpu?.name ?? null,
      spuCode: props.spu?.code ?? null,
      spuName: props.spu?.name ?? null,
      supplierId: props.spu?.supplierId ?? null,
      supplierCode: props.spu?.supplierCode ?? null,
      supplierName: props.spu?.supplierName ?? null,
      unit: props.spu?.unitCode ?? null,
      warehouseId: props.warehouse?.id ?? null,
      warehouseCode: props.warehouse?.code ?? null,
      warehouseName: props.warehouse?.name ?? null,
      skuAttributes: row.skuAttributes,
      spuAttributes: row.spuAttributes,
      otherAttributes: {
        Size: row.otherAttributes?.Size ?? null,
      },
      [field.value]: v,
    };

    skuInfos.push(newSku);
  }

  // 发射更新，触发父组件更新 v-model，进而触发响应式更新
  emits('update:skuInfos', skuInfos);
};
const onClickoutside = () => {
  state.showDropdown = false;
};
const handleTransform = () => {
  emits(
    'setSkuInfos',
    props.skuInfos?.filter(x => (activeTab.value == '+/-' ? x.skuAttributes!['SPH'] > 0 : x.skuAttributes!['SPH'] <= 0))
  );
};
const handleRightClick = (e: MouseEvent, key: string) => {
  activeTab.value = key;
  if (props.isEdit) {
    e.preventDefault();
    state.showDropdown = false;
    nextTick().then(() => {
      state.showDropdown = true;
      state.x = e.clientX;
      state.y = e.clientY;
    });
    state.showDropdown = true;
  }
};
</script>
<template>
  <div style="height: 100%; width: 100%; position: relative; display: flex; flex-direction: column" class="xyTable">
    <n-dropdown
      trigger="manual"
      :x="state.x"
      :y="state.y"
      @select="handleTransform"
      :show="state.showDropdown"
      :options="[
        {
          label: '转换',
          key: 'transform',
          disabled: false,
        },
      ]"
      :on-clickoutside="onClickoutside"
    />
    <n-flex justify="center" style="position: absolute; left: 0; right: 0; top: 4px">
      <n-tag :bordered="false" strong :color="{ color: item.color ?? undefined, textColor: getContrastColor(item.color ?? '') }" v-for="item in diameters">
        {{ `${item.size}MM` }}
      </n-tag>
    </n-flex>
    <n-tabs type="line" v-model:value="activeTab" class="xyTable">
      <n-tab v-for="item in panes" :tab="`${item.label}(${total(item.name)})`" :name="item.name" @contextmenu.prevent="(e: MouseEvent)=>handleRightClick(e,item.name)" />
    </n-tabs>
    <q-table ref="tableRef" :data="rawTableData" :columns="columns" :height="height" :row-key="(row: any) =>  `${row.sph}`" :single-line="false" :summary="summary" :virtual-scroll="false" />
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
