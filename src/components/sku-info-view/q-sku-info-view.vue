<script lang="tsx" setup>
import BasicApi from '@/api/basic';
import DiameterApi from '@/api/diameter';
import SalesSpuApi from '@/api/sales-spu';
import SpuApi from '@/api/spu';
import WarehouseApi from '@/api/warehouse';
import { ProductTypeEnum, QtyTypeEnum, SkuInfoActionEnum } from '@/enums';
import { normalizeSpecAttributes } from '@/utils/spec-attributes';
import { UploadFileInfo } from 'naive-ui';
defineOptions({ name: 'QStockInfoView' });
const emits = defineEmits(['update:skuInfos', 'changeKey', 'addKey', 'removeKey']);
const props = defineProps({
  height: {
    type: [Number, String],
    default: 500,
  },
  productType: {
    type: String as PropType<string | null>,
    default: ProductTypeEnum.EndProduct,
  },
  qtyType: {
    type: String as PropType<string | null>,
    default: QtyTypeEnum.Qty,
  },
  companyId: {
    type: Number as PropType<number | null | undefined>,
  },
  skuInfos: {
    type: Array as PropType<Array<Base.SkuInfoDto> | null | undefined>,
  },
  copySkuInfos: {
    type: Array as PropType<Array<Base.SkuInfoDto> | null | undefined>,
  },
  isEdit: {
    type: Boolean,
    default: false,
  },
  isSales: {
    type: Boolean as PropType<boolean | null>,
    default: false,
  },
  hasWarehouse: {
    type: Boolean,
    default: true,
  },
  hasTabEvent: {
    type: Boolean,
    default: true,
  },
  isPositiveNumber: {
    type: Boolean,
    default: true,
  },
});
const initData = () => {
  let data = {
    key: undefined as string | undefined,
    keys: undefined as Array<string> | undefined,
    salesSpuId: null as number | undefined | null,
    spuId: null as number | undefined | null,
    warehouseId: null as number | undefined | null,
    warehouses: [] as Array<BasicData.WarehouseDto>,
    diameters: [] as Array<BasicData.DiameterDto>,
    isShow: false,
    title: '',
    files: undefined as UploadFileInfo[] | undefined,
    showDropdown: false,
    x: 0,
    y: 0,
    transformSkuInfos: [] as Array<Base.SkuInfoDto>,
    action: undefined as SkuInfoActionEnum | undefined,
  };
  return data;
};
const state = reactive(initData());
const salesSpuProps = useSelect<BasicData.SalesSpuDto, BasicData.GetBasicSalesSpusRequest>({
  api: SalesSpuApi.getBasicSalesSpus,
  searchValue: 'code',
  form: { productType: props.productType ?? '', companyId: props.companyId ?? null, uniqueValues: [], code: null },
  isLoad: false,
});
const spuProps = useSelect<BasicData.SpuDto, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: props.productType ?? '', uniqueValues: [], code: null },
  isLoad: false,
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

const skuInfos = computed({
  get: () => {
    return props.skuInfos;
  },
  set: newValue => {
    emits('update:skuInfos', newValue);
  },
});
const currentKey = computed({
  get: () => {
    return state.key;
  },
  set: newValue => {
    state.key = newValue;
  },
});

const currentSkuInfos = computed({
  get: () => {
    let split = currentKey.value?.split('|');
    if (state.keys) {
      if (split) {
        let salesSpuId = getNumber(split[0]);
        let spuId = getNumber(split[1]);
        let warehouseId = getNumber(split[2]);
        let currents = skuInfos.value?.filter(x => x.salesSpuId == salesSpuId && x.spuId == spuId && x.warehouseId == warehouseId);
        return currents ?? [];
      }
    } else {
      return skuInfos.value;
    }
  },
  set: newValue => {
    if (!state.keys || !currentKey.value) {
      skuInfos.value = newValue ?? [];
      return;
    }
    // 1. 按 key 分组（一次遍历）
    const grouped = new Map<string, Base.SkuInfoDto[]>();
    for (const item of skuInfos.value ?? []) {
      const key = getKey(item.salesSpuId, item.spuId, item.warehouseId);
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(item);
    }

    // 2. 替换当前 key 的数据
    grouped.set(currentKey.value, newValue ?? []);

    // 3. 按 state.keys 顺序重建数组（flatMap 简洁）
    skuInfos.value = state.keys.flatMap(key => grouped.get(key) ?? []);
  },
});

/** 加载基础数据,字典等 */
const init = async () => {
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  if (props.isSales) {
    salesSpuProps.start();
  } else {
    spuProps.start();
  }
  await DiameterApi.getBasicDiameters().then(res => {
    state.diameters = res.data;
  });
};
const getSkus = async () => {
  await BasicApi.getSkus(salesSpuId.value, spuId.value).then(res => {
    skus.value = res.data;
  });
};
const initKeys = () => {
  const keys = skuInfos.value ? getKeys(skuInfos.value) : undefined;
  // keys 内容没变就沿用旧引用：赋新数组会让下面的 keys watch 认为是变化，等于每改一格重拉一次下拉
  if (keys && state.keys && keys.join('|') === state.keys.join('|')) return;
  state.keys = keys;
  if (state.keys && state.keys.length > 0) {
    if (!(currentKey.value && state.keys.indexOf(currentKey.value) != -1)) {
      currentKey.value = state.keys[0];
    }
  }
};
const salesSpuId = computed(() => {
  if (currentKey.value) {
    return getNumber(currentKey.value.split('|')[0]);
  }
});
const spuId = computed(() => {
  if (currentKey.value) {
    return getNumber(currentKey.value.split('|')[1]);
  }
});
const warehouseId = computed(() => {
  if (currentKey.value) {
    return getNumber(currentKey.value.split('|')[2]);
  }
});
const skus = ref<Array<Base.BasicSkuDto>>();
watch(
  () => props.skuInfos,
  () => {
    initKeys();
  }
);
watch(
  () => props.productType,
  () => {
    salesSpuProps.updateForm({ productType: props.productType ?? '' });
    spuProps.updateForm({ productType: props.productType ?? '' });
  }
);
watch(
  () => currentKey.value,
  async () => {
    await getSkus();
  }
);
// 已按哪些 id 拉过下拉：keys 变了但 id 集合没变（同一 spu 换仓库）时不再重复请求
const loadedSelectIds = ref('');
watch(
  () => state.keys?.join('|'),
  async () => {
    if (state.keys && state.keys.length > 0) {
      let salesSpuIds = [] as number[];
      let spuIds = [] as number[];
      state.keys.forEach(key => {
        let split = key.split('|');
        let salesSpuId1 = getNumber(split[0]);
        if (salesSpuId1) {
          salesSpuIds.push(salesSpuId1);
        }
        let spuId1 = getNumber(split[1]);
        if (spuId1) {
          spuIds.push(spuId1);
        }
      });
      salesSpuIds = [...new Set(salesSpuIds)];
      spuIds = [...new Set(spuIds)];
      const signature = `${salesSpuIds.join(',')}#${spuIds.join(',')}`;
      if (loadedSelectIds.value === signature) {
        return;
      }
      loadedSelectIds.value = signature;
      if (salesSpuIds.length > 0) {
        salesSpuProps.updateForm({ uniqueValues: salesSpuIds });
        salesSpuProps.start();
      }
      if (spuIds.length > 0) {
        spuProps.updateForm({ uniqueValues: spuIds });
        spuProps.start();
      }
    }
  }
);
watch(
  () => skus.value,
  () => {
    if (state.action) {
      state.action = undefined;
      state.title = '';
      let old: Array<Base.SkuInfoDto> = JSON.parse(JSON.stringify(currentSkuInfos.value));
      if (old.length > 0) {
        for (let i = old.length - 1; i >= 0; i--) {
          let skuInfo = old[i];
          let sku = skus.value?.find(i => JSON.stringify(i.specAttributes) == JSON.stringify(skuInfo.specAttributes));
          if (!sku) {
            old.splice(i, 1);
          } else {
            skuInfo.salesSkuId = sku.salesSkuId;
            skuInfo.salesSpuId = sku.salesSpuId;
            //skuInfo.salesSpuCode = sku.salesSpuCode;
            //skuInfo.salesSpuName = sku.salesSpuName;
            skuInfo.skuId = sku.skuId;
            skuInfo.spuId = sku.spuId;
            //skuInfo.spuCode = sku.spuCode;
            //skuInfo.spuName = sku.spuName;
            //skuInfo.supplierId = sku.supplierId;
            //skuInfo.supplierCode = sku.supplierCode;
            //skuInfo.supplierName = sku.supplierName;
            //skuInfo.unit = sku.unit;
            //skuInfo.spuAttributes = sku.spuAttributes;
          }
        }
        currentSkuInfos.value = old;
      }
    }
  }
);
onMounted(async () => {
  await init();
  initKeys();
});
const handleUpload = async (fileList: UploadFileInfo[]) => {
  const request: Basic.GetSkuInfosRequest = {
    salesSpuId: salesSpuId.value,
    spuId: spuId.value,
    file: fileList[0].file!,
  };
  await BasicApi.getSkuInfos(request).then(res => {
    const warehouse = state.warehouses.find(x => x.id == warehouseId.value);
    let list: Array<Base.SkuInfoDto> = res.data;
    list.forEach(x => {
      let id = currentSkuInfos.value?.find(p => JSON.stringify(p.specAttributes) == JSON.stringify(x.specAttributes) && p.warehouseId == warehouse?.id)?.id;
      x.id = id;
      x.warehouseId = warehouse?.id;
      x.warehouseCode = warehouse?.code;
      x.warehouseName = warehouse?.name;
    });
    currentSkuInfos.value = list;
  });
  state.files = [];
};
const handleSelect = async () => {
  if (props.isSales) {
    if (!salesSpuId.value) {
      window.$message?.error('请选择销售产品!');
      return;
    }
  } else {
    if (!spuId.value) {
      window.$message?.error('请选择产品!');
      return;
    }
    if (!warehouseId.value && props.hasWarehouse) {
      window.$message?.error('请选择仓库!');
      return;
    }
  }
  BasicApi.exportRangeTemplate(props.productType ?? '', salesSpuId.value, spuId.value);
};
const warehouseChange = (val?: number | null) => {
  const warehouse = state.warehouses.find(x => x.id == val);
};
const getSalesSpu = (val?: number | null) => {
  return salesSpuProps.options.value.find(x => x.id == val);
};
const getSpu = (val?: number | null) => {
  return spuProps.options.value.find(x => x.id == val);
};
const getWarehouse = (val?: number | null) => {
  return state.warehouses.find(x => x.id == val);
};
const getTab = (val: string) => {
  const split = val.split('|');
  if (split.length > 1) {
    const salesSpuId = getNumber(split[0]);
    const spuId = getNumber(split[1]);
    const warehouseId = getNumber(split[2]);
    const qty = skuInfos.value?.filter(x => x.salesSpuId == salesSpuId && x.spuId == spuId && x.warehouseId == warehouseId).reduce((prev, curr) => prev + (curr[field.value] ?? 0), 0);
    if (props.isSales) {
      return `${getSalesSpu(salesSpuId)?.code}(${qty ?? 0})`;
    } else {
      if (warehouseId) {
        return `${getSpu(spuId)?.code}(${getWarehouse(warehouseId)?.code})(${qty ?? 0})`;
      } else {
        return `${getSpu(spuId)?.code}(${qty ?? 0})`;
      }
    }
  }
};
const changeKey = (val?: string) => {
  emits('changeKey', val);
};
const addKey = () => {
  if (state.action == SkuInfoActionEnum.EDIT) {
    let old = currentSkuInfos.value;
    old?.forEach(x => {
      x.salesSpuId = state.salesSpuId;
      x.spuId = state.spuId;
      x.warehouseId = state.warehouseId;
    });
    currentSkuInfos.value = old;
    if (currentKey.value) {
      currentKey.value = getKey(state.salesSpuId, state.spuId, state.warehouseId);
    }
  } else {
    if (state.keys) {
      if (props.isSales && state.keys.length == 1) {
        window.$message?.error('销售产品只能添加一个!');
        return;
      }
    }
    if (props.isSales) {
      if (!state.salesSpuId) {
        window.$message?.error('销售产品不能为空!');
        return;
      }
    } else {
      if (!state.spuId) {
        window.$message?.error('产品不能为空!');
        return;
      }
      if (!state.warehouseId && props.hasWarehouse) {
        window.$message?.error('仓库不能为空!');
        return;
      }
    }
    const key = getKey(state.salesSpuId, state.spuId, state.warehouseId);
    if ((state.keys?.findIndex(x => x == key) ?? -1) != -1) {
      window.$message?.error(`产品已存在!`);
      return;
    }
    let newSkuInfos: Array<Base.SkuInfoDto> = [];
    if (state.transformSkuInfos.length > 0) {
      state.transformSkuInfos.forEach(x => {
        const specAttributes = JSON.stringify(normalizeSpecAttributes(x.specAttributes));
        let item = skuInfos.value?.find(a =>
          props.isSales
            ? JSON.stringify(normalizeSpecAttributes(a.specAttributes)) === specAttributes
            : a.salesSkuId == x.salesSkuId && a.skuId == x.skuId && a.warehouseId == x.warehouseId,
        );
        if (item) {
          item.salesSpuId = state.salesSpuId;
          item.spuId = state.spuId;
          item.warehouseId = state.warehouseId;
        }
      });
    } else {
      if (props.copySkuInfos && props.copySkuInfos.length > 0) {
        newSkuInfos = JSON.parse(JSON.stringify(props.copySkuInfos));
        newSkuInfos.forEach(x => {
          x.salesSpuId = state.salesSpuId;
          x.spuId = state.spuId;
          x.warehouseId = state.warehouseId;
          x.qty = null;
        });
      }
    }
    if (!state.keys) {
      state.keys = [];
    }
    state.keys.push(key);
    currentKey.value = key;
    if (newSkuInfos.length > 0) {
      currentSkuInfos.value = newSkuInfos;
    }
    emits('addKey', { salesSpuId: state.salesSpuId, spuId: state.spuId, warehouseId: state.warehouseId });
  }
  state.isShow = false;
  state.salesSpuId = null;
  state.spuId = null;
  state.warehouseId = null;
  state.transformSkuInfos = [];
};
const removeKey = (key: string) => {
  let split = key.split('|');
  let salesSpuId1 = getNumber(split[0]);
  let spuId1 = getNumber(split[1]);
  let warehouseId1 = getNumber(split[2]);
  skuInfos.value = skuInfos.value?.filter(x => !(x.salesSpuId == salesSpuId1 && x.spuId == spuId1 && x.warehouseId == warehouseId1));
  state.keys = state.keys?.filter(x => x != key);
  if (state.keys && state.keys.length > 0) {
    currentKey.value = state.keys[0];
  } else {
    currentKey.value = undefined;
  }
  emits('removeKey');
};
// const changeWarehouse = (val?: number | null) => {
//   let old = currentSkuInfos.value;
//   old?.forEach(x => {
//     x.warehouseId = val;
//   });
//   currentSkuInfos.value = old;
//   if (currentKey.value) {
//     const split = currentKey.value.split('|');
//     currentKey.value = `${split[0]}|${val ?? ''}`;
//   }
// };
const handleRightClick = (e: MouseEvent, key: string) => {
  if (currentKey.value != key) {
    return;
  }
  // let split = key.split('|');
  // let salesSpuId1 = getNumber(split[0]);
  // let spuId1 = getNumber(split[1]);
  // let warehouseId1 = getNumber(split[2]);
  // currentKey.value = getKey(salesSpuId1, spuId1, warehouseId1);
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
const onClickoutside = () => {
  state.showDropdown = false;
};
const handleAdd = () => {
  if (state.keys && state.keys.length > 0) {
    let length =
      skuInfos.value
        ?.map(({ salesSpuId, spuId, warehouseId }) => ({ salesSpuId, spuId, warehouseId }))
        ?.filter((item, index, arr) => index === arr.findIndex(t => t.salesSpuId === item.salesSpuId && t.spuId === item.spuId && t.warehouseId == item.warehouseId))
        .map(x => getKey(x.salesSpuId, x.spuId, x.warehouseId)).length ?? 0;
    if (state.keys.length > length) {
      window.$message?.error('请添加数量后再添加其他产品!');
      return;
    }
  }
  state.salesSpuId = null;
  state.spuId = null;
  state.warehouseId = null;
  state.isShow = true;
  state.action = SkuInfoActionEnum.ADD;
  state.title = '添加';
};
const handleModify = () => {
  state.salesSpuId = salesSpuId.value;
  state.spuId = spuId.value;
  state.warehouseId = warehouseId.value;
  state.isShow = true;
  state.action = SkuInfoActionEnum.EDIT;
  state.title = '修改';
};
const handleTransform = (skuInfos: Array<Base.SkuInfoDto>) => {
  state.salesSpuId = null;
  state.spuId = null;
  state.warehouseId = null;
  state.isShow = true;
  state.transformSkuInfos = skuInfos;
  state.action = SkuInfoActionEnum.Transform;
  state.title = '转换';
};
const getNumber = (num?: string | null) => {
  if (!num) {
    return null;
  }
  let v = Number(num);
  if (!isNaN(v)) {
    return v;
  }
  return null;
};
const getKeys = (list: Base.SkuInfoDto[] | undefined | null) => {
  if (!list) return [];
  const keys = list.map(x => getKey(x.salesSpuId, x.spuId, x.warehouseId));
  return [...new Set(keys)]; // 去重
};
const getKey = (salesSpuId?: number | null, spuId?: number | null, warehouseId?: number | null) => {
  return `${salesSpuId ?? ''}|${spuId ?? ''}|${warehouseId ?? ''}`;
};
// 暴露变量
defineExpose({ salesSpuId: salesSpuId, spuId: spuId, warehouseId: warehouseId, currentSkuInfos });
</script>
<template>
  <n-flex>
    <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="handleSelect" v-if="isEdit && currentKey ? true : false">导出模版</q-button>
    <n-upload directory-dnd v-model:file-list="state.files" :default-upload="false" :max="1" v-if="isEdit && currentKey ? true : false" @update:file-list="handleUpload">
      <n-upload-dragger>
        <n-text style="font-size: 16px">点击或者拖动文件到该区域来上传</n-text>
      </n-upload-dragger>
    </n-upload>
    <n-dropdown
      trigger="manual"
      :x="state.x"
      :y="state.y"
      @select="handleModify"
      :show="state.showDropdown"
      :options="[
        {
          label: '修改',
          key: 'modify',
          disabled: false,
        },
      ]"
      :on-clickoutside="onClickoutside"
    />
    <n-tabs type="card" v-model:value="currentKey" :addable="isEdit && hasTabEvent" :closable="isEdit && hasTabEvent" @add="handleAdd" @close="removeKey" @update-value="changeKey">
      <n-tab :key="item" :name="item" :tab="getTab(item)" v-for="item in state.keys" @contextmenu.prevent="(e: MouseEvent) => handleRightClick(e, item)">
        {{ getTab(item) }}
      </n-tab>
    </n-tabs>
  </n-flex>
  <template v-if="(state.keys && state.keys.length > 0) || salesSpuId">
    <q-semi-product-sku-info-view
      :height="height"
      v-model:sku-infos="currentSkuInfos"
      :sales-spu="salesSpuProps.options.value.find(x => x.id == salesSpuId)"
      :spu="spuProps.options.value.find(x => x.id == spuId)"
      :warehouse="getWarehouse(warehouseId)"
      :skus="skus"
      :is-edit="isEdit"
      :qty-type="qtyType"
      :is-positive-number="isPositiveNumber"
      v-if="productType == ProductTypeEnum.SemiProduct"
    ></q-semi-product-sku-info-view>
    <q-end-product-sku-info-view
      :height="height"
      v-model:sku-infos="currentSkuInfos"
      :sales-spu="salesSpuProps.options.value.find(x => x.id == salesSpuId)"
      :spu="spuProps.options.value.find(x => x.id == spuId)"
      :warehouse="getWarehouse(warehouseId)"
      :skus="skus"
      :is-edit="isEdit"
      :qty-type="qtyType"
      :diameters="state.diameters"
      :is-positive-number="isPositiveNumber"
      @set-sku-infos="handleTransform"
      v-else-if="productType == ProductTypeEnum.EndProduct"
    ></q-end-product-sku-info-view>
  </template>
  <q-modal v-model:show="state.isShow" :title="state.title">
    <template #buttons>
      <q-button type="primary" icon="fluent-save-28-regular" @click="addKey">保存</q-button>
    </template>
    <n-form ref="ruleFormRef">
      <n-grid :x-gap="10">
        <n-gi :span="24" v-if="isSales">
          <n-form-item label="销售产品">
            <q-select
              :options="salesSpuProps.options.value"
              v-model:value="state.salesSpuId"
              value-field="id"
              label-field="code"
              @scroll="salesSpuProps.scroll"
              @search="salesSpuProps.search"
              :render-label="(option: BasicData.SalesSpuDto) => `${option.code}(${option.companyCode})`"
            />
          </n-form-item>
        </n-gi>
        <template v-else>
          <n-gi :span="props.hasWarehouse ? 12 : 24">
            <n-form-item label="产品">
              <q-select :options="spuProps.options.value" v-model:value="state.spuId" value-field="id" label-field="code" @scroll="spuProps.scroll" @search="spuProps.search" />
            </n-form-item>
          </n-gi>
          <n-gi :span="12" v-if="props.hasWarehouse">
            <n-form-item label="仓库">
              <q-select
                :options="state.warehouses"
                v-model:value="state.warehouseId"
                label-field="code"
                value-field="id"
                :render-label="(option: BasicData.WarehouseDto) => `${option.code}(${option.name})`"
                @update:value="warehouseChange"
              />
            </n-form-item>
          </n-gi>
        </template>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style lang="scss"></style>
