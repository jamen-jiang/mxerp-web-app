<script lang="tsx" setup>
import { useRoute } from 'vue-router';
import type { FormInst, FormItemRule, FormRules } from 'naive-ui';
import { ActionEnum, ProcessTypeEnum, ProductTypeEnum, RetailOrderStatusEnum } from '@/enums';
import { license } from '@/constants/license';
import { useDictionaryStore, useTabStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import SpuApi from '@/api/spu';
import StoreApi from '@/api/store';
import SalesSpuApi from '@/api/sales-spu';
import ProcessApi from '@/api/process';
import DiameterApi from '@/api/diameter';
import RetailOrderApi from '@/api/retail-order';
import WarehouseApi from '@/api/warehouse';
import BrandApi from '@/api/brand';
import CustomerSpuApi from '@/api/customer-spu';
import { $t } from '@/locales';
defineOptions({ name: 'RetailOrderDetail' });
const route = useRoute();
const tabStore = useTabStore();
const dictionaryStore = useDictionaryStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    form: { outGood: 20, status: RetailOrderStatusEnum.Pending } as Sales.RetailOrderResponse,
    currentIds: [] as Array<number>,
    id: route.query.id as unknown as number,
    number: route.query.number as unknown as string | undefined,
    action: route.query.action as ActionEnum,
    customerSpuR: undefined as BasicData.CustomerSpuResponse | undefined,
    customerSpuL: undefined as BasicData.CustomerSpuResponse | undefined,
    spuR: undefined as BasicData.SpuResponse | undefined,
    spuL: undefined as BasicData.SpuResponse | undefined,
    customerSpus: [] as Array<BasicData.CustomerSpuResponse>,
    warehouses: [] as Array<BasicData.WarehouseResponse>,
    baseTypeDict: [],
    prism1Dict: [
      { label: 'UP', value: 'UP' },
      { label: 'DOWN', value: 'DOWN' },
      { label: 'ANGLE', value: 'ANGLE' },
    ],
    prism3Dict: [
      { label: 'IN', value: 'IN' },
      { label: 'OUT', value: 'OUT' },
      { label: 'LENGTH', value: 'LENGTH' },
    ],
    lensMaterialDict: dictionaryStore.getItems('LensMaterial'),
    processes: [] as Array<BasicData.ProcessResponse>,
    diameters: [] as Array<BasicData.DiameterResponse>,
    brands: [] as Array<BasicData.BrandResponse>,
  };
  return data;
};
const state = reactive(initData());
const spuRProps = useSelect<BasicData.SpuResponse, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueValues: [], code: null },
  updateValue: (val?: number) => {
    state.spuR = spuRProps.options.value.find(x => x.id == val);
    state.form.spuCodeR = state.spuR?.code ?? null;
    state.form.spuNameR = state.spuR?.name ?? null;
    state.form.spuDescriptionR = state.spuR?.description ?? null;
    state.form.supplierIdR = state.spuR?.supplierId ?? null;
    state.form.supplierCodeR = state.spuR?.supplierCode ?? null;
    state.form.supplierNameR = state.spuR?.supplierName ?? null;
  },
  isLoad: false,
});
const spuLProps = useSelect<BasicData.SpuResponse, BasicData.GetBasicSpusRequest>({
  api: SpuApi.getBasicSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueValues: [], code: null },
  updateValue: (val?: number) => {
    state.spuL = spuLProps.options.value.find(x => x.id == val);
    state.form.spuCodeL = state.spuL?.code ?? null;
    state.form.spuNameL = state.spuL?.name ?? null;
    state.form.spuDescriptionL = state.spuL?.description ?? null;
    state.form.supplierIdL = state.spuL?.supplierId ?? null;
    state.form.supplierCodeL = state.spuL?.supplierCode ?? null;
    state.form.supplierNameL = state.spuL?.supplierName ?? null;
  },
  isLoad: false,
});
const storeProps = useSelect<BasicData.StoreResponse, BasicData.GetBasicStoresRequest>({
  api: StoreApi.getBasicStores,
  searchValue: 'code',
  form: { uniqueValues: [], code: null },
  updateValue: (val?: number) => {
    const store = storeProps.options.value.find(item => item.id == val);
    state.form.storeCode = store?.code;
    state.form.storeName = store?.name;
    state.form.companyId = store?.companyId;
    state.form.companyCode = store?.companyCode;
    state.form.companyName = store?.companyName;
    state.form.salesSpuIdR = null;
    state.form.salesSpuCodeR = null;
    state.form.salesSpuNameR = null;
    state.form.salesSpuDescriptionR = null;
    state.form.salesSpuPacketInfoR = null;
    state.form.customerSpuIdR = null;
    state.form.customerSpuCodeR = null;
    state.form.customerSpuBagNumberR = null;
    state.form.brandIdR = null;
    state.form.brandCodeR = null;
    state.form.brandNameR = null;
    state.form.spuIdR = null;
    state.form.spuCodeR = null;
    state.form.spuNameR = null;
    state.form.spuDescriptionR = null;
    state.form.supplierIdR = null;
    state.form.supplierCodeR = null;
    state.form.supplierNameR = null;
    state.form.supplierNumberR = null;
    state.form.warehouseIdR = null;
    state.form.warehouseCodeR = null;
    state.form.warehouseNameR = null;
    state.form.salesSpuIdL = null;
    state.form.salesSpuCodeL = null;
    state.form.salesSpuNameL = null;
    state.form.salesSpuDescriptionL = null;
    state.form.salesSpuPacketInfoL = null;
    state.form.customerSpuIdL = null;
    state.form.customerSpuCodeL = null;
    state.form.customerSpuBagNumberL = null;
    state.form.brandIdL = null;
    state.form.brandCodeL = null;
    state.form.brandNameL = null;
    state.form.spuIdL = null;
    state.form.spuCodeL = null;
    state.form.spuNameL = null;
    state.form.spuDescriptionL = null;
    state.form.supplierIdL = null;
    state.form.supplierCodeL = null;
    state.form.supplierNameL = null;
    state.form.supplierNumberL = null;
    state.form.warehouseIdL = null;
    state.form.warehouseCodeL = null;
    state.form.warehouseNameL = null;
  },
  isLoad: false,
});

const salesSpuRProps = useSelect<BasicData.SalesSpuResponse, BasicData.GetBasicSalesSpusRequest>({
  api: SalesSpuApi.getBasicSalesSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueValues: [], companyId: null, code: null },
  updateValue: async (val?: number | null) => {
    const salesSpu = salesSpuRProps.options.value.find(item => item.id == val);
    state.form.salesSpuCodeR = salesSpu?.code ?? null;
    state.form.salesSpuNameR = salesSpu?.name ?? null;
    state.form.salesSpuDescriptionR = salesSpu?.description ?? null;
    state.form.salesSpuPacketInfoR = salesSpu?.retailOrderPacketInfo ?? null;
    state.form.customerSpuIdR = null;
    state.form.customerSpuCodeR = null;
    state.form.customerSpuBagNumberR = null;
    state.form.brandIdR = null;
    state.form.brandCodeR = null;
    state.form.brandNameR = null;
    if (!state.form.salesSpuIdL && val) {
      state.form.salesSpuIdL = val;
      salesSpuLProps.updateForm({ uniqueValues: [val] });
      await salesSpuLProps.start();
      salesSpuLProps.updateValue(val);
    }
    const salesSpuAssignItem = salesSpu?.salesSpuAssignItems?.sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0)).at(0);
    state.form.spuIdR = salesSpuAssignItem?.spuId ?? null;
    state.form.spuCodeR = salesSpuAssignItem?.spuCode ?? null;
    state.form.spuNameR = salesSpuAssignItem?.spuName ?? null;
    state.form.warehouseIdR = salesSpuAssignItem?.warehouseId ?? null;
    state.form.warehouseCodeR = salesSpuAssignItem?.warehouseCode ?? null;
    state.form.warehouseNameR = salesSpuAssignItem?.warehouseName ?? null;
    if (state.form.spuIdR) {
      spuRProps.updateForm({ uniqueValues: [state.form.spuIdR] });
      await spuRProps.start();
    }
    spuRProps.updateValue(state.form.spuIdR);
    warehouseRChange(state.form.warehouseIdR);
  },
  isLoad: false,
});

const salesSpuLProps = useSelect<BasicData.SalesSpuResponse, BasicData.GetBasicSalesSpusRequest>({
  api: SalesSpuApi.getBasicSalesSpus,
  searchValue: 'code',
  form: { productType: ProductTypeEnum.EndProduct, uniqueValues: [], companyId: null, code: null },
  updateValue: async (val?: number | null) => {
    const salesSpu = salesSpuLProps.options.value.find(item => item.id == val);
    state.form.salesSpuCodeL = salesSpu?.code ?? null;
    state.form.salesSpuNameL = salesSpu?.name ?? null;
    state.form.salesSpuDescriptionL = salesSpu?.description ?? null;
    state.form.salesSpuPacketInfoL = salesSpu?.retailOrderPacketInfo ?? null;
    state.form.customerSpuIdL = null;
    state.form.customerSpuCodeL = null;
    state.form.customerSpuBagNumberL = null;
    state.form.brandIdL = null;
    state.form.brandCodeL = null;
    state.form.brandNameL = null;
    if (!state.form.salesSpuIdR && val) {
      state.form.salesSpuIdR = val;
      salesSpuRProps.updateForm({ uniqueValues: [val] });
      await salesSpuRProps.start();
      salesSpuRProps.updateValue(val);
    }
    const salesSpuAssignItem = salesSpu?.salesSpuAssignItems?.sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0)).at(0);
    state.form.spuIdL = salesSpuAssignItem?.spuId ?? null;
    state.form.spuCodeL = salesSpuAssignItem?.spuCode ?? null;
    state.form.spuNameL = salesSpuAssignItem?.spuName ?? null;
    state.form.warehouseIdL = salesSpuAssignItem?.warehouseId ?? null;
    state.form.warehouseCodeL = salesSpuAssignItem?.warehouseCode ?? null;
    state.form.warehouseNameL = salesSpuAssignItem?.warehouseName ?? null;
    if (state.form.spuIdL) {
      spuLProps.updateForm({ uniqueValues: [state.form.spuIdL] });
      await spuLProps.start();
    }
    spuLProps.updateValue(state.form.spuIdL);
    warehouseLChange(state.form.warehouseIdL);
  },
  isLoad: false,
});
const customerSpuRChange = (val?: number | null) => {
  state.customerSpuR = state.customerSpus.find(item => item.id == val);
  state.form.customerSpuCodeR = state.customerSpuR?.code ?? null;
  state.form.customerSpuBagNumberR = state.customerSpuR?.bagNumber ?? null;
  state.form.brandIdR = state.customerSpuR?.brandId ?? null;
  state.form.brandCodeR = state.customerSpuR?.brandCode ?? null;
  state.form.brandNameR = state.customerSpuR?.brandName ?? null;
};
const customerSpuLChange = (val: string | null) => {
  state.customerSpuL = state.customerSpus.find(item => item.code == val);
  state.form.customerSpuCodeL = state.customerSpuL?.code ?? null;
  state.form.customerSpuBagNumberL = state.customerSpuL?.bagNumber ?? null;
  state.form.brandIdL = state.customerSpuL?.brandId ?? null;
  state.form.brandCodeL = state.customerSpuL?.brandCode ?? null;
  state.form.brandNameL = state.customerSpuL?.brandName ?? null;
};
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  customerOrderNumber: [
    { required: true, message: '请输入客户单号', trigger: 'blur' },
    { max: 100, message: '不能多于100个字符', trigger: 'blur' },
  ],
  storeId: [{ type: 'number', required: true, message: '请选择门店', trigger: 'change' }],
  salesSpuIdR: [{ type: 'number', required: true, message: '请选择销售产品(R)', trigger: 'change' }],
  salesSpuIdL: [{ type: 'number', required: true, message: '请选择销售产品(L)', trigger: 'change' }],
  spuIdR: [{ type: 'number', required: true, message: '请选择产品(R)', trigger: 'change' }],
  spuIdL: [{ type: 'number', required: true, message: '请选择产品(L)', trigger: 'change' }],
  warehouseIdR: [{ type: 'number', required: true, message: '请选择仓库(R)', trigger: 'change' }],
  warehouseIdL: [{ type: 'number', required: true, message: '请选择仓库(L)', trigger: 'change' }],
  qtyR: [{ type: 'number', required: true, message: '请输入数量(R)', trigger: 'blur' }],
  qtyL: [{ type: 'number', required: true, message: '请输入数量(L)', trigger: 'blur' }],
  sphR: [
    { type: 'number', required: true, trigger: 'blur', message: 'SPH(R)不能为空' },
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(new Error(`SPH(R)不是25的倍数`));
          } else if (state.spuR?.attributes && (value < (state.spuR.attributes['MinSPH'] ?? 0) || value > (state.spuR.attributes['MaxSPH'] ?? 0))) {
            reject(new Error(`SPH(R)超出 ${state.spuR.attributes['MinSPH']}~${state.spuR.attributes['MaxSPH']}`));
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
  sphL: [
    { type: 'number', required: true, trigger: 'blur', message: 'SPH(L)不能为空' },
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(new Error(`SPH(L)不是25的倍数`));
          } else if (state.spuL?.attributes && (value < (state.spuL.attributes['MinSPH'] ?? 0) || value > (state.spuL.attributes['MaxSPH'] ?? 0))) {
            reject(new Error(`SPH(L)超出 ${state.spuL.attributes['MinSPH']}~${state.spuL.attributes['MaxSPH']}`));
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
  cylR: [
    { type: 'number', required: true, trigger: 'blur', message: 'CYL(R)不能为空' },
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(new Error(`CYL(R)不是25的倍数`));
          } else if (state.spuR?.attributes && (value < (state.spuR.attributes['MinCYL'] ?? 0) || value > (state.spuR.attributes['MaxCYL'] ?? 0))) {
            reject(new Error(`CYL(R)超出 ${state.spuR.attributes['MinCYL']}~${state.spuR.attributes['MaxCYL']}`));
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
  cylL: [
    { type: 'number', required: true, trigger: 'blur', message: 'CYL(L)不能为空' },
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(new Error(`CYL(L)不是25的倍数`));
          } else if (state.spuL?.attributes && (value < (state.spuL.attributes['MinCYL'] ?? 0) || value > (state.spuL.attributes['MaxCYL'] ?? 0))) {
            reject(new Error(`CYL(L)超出 ${state.spuL.attributes['MinCYL']}~${state.spuL.attributes['MaxCYL']}`));
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
  addR: [
    // { required: true, trigger: 'blur', message: 'Add(R)不能为空' },
    {
      type: 'number',
      trigger: 'blur',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(new Error(`Add(R)不是25的倍数`));
          }
          // else if (state.lensR && (value < (state.lensR.minADD ?? 0) || value > (state.lensR.maxADD ?? 0))) {
          //   reject(new Error(`Add(R)超出 ${state.lensR.minADD}~${state.lensR.maxADD}`));
          // }
          else {
            resolve();
          }
        });
      },
    },
  ],
  addL: [
    // { required: true, trigger: 'blur', message: 'Add(L)不能为空' },
    {
      type: 'number',
      trigger: 'blur',
      validator: (_rule: FormItemRule, value: number) => {
        return new Promise<void>((resolve, reject) => {
          if (value % 25 != 0) {
            reject(new Error(`Add(L)不是25的倍数`));
          }
          // else if (state.lensL && (value < (state.lensL.minADD ?? 0) || value > (state.lensL.maxADD ?? 0))) {
          //   reject(new Error(`Add(L)超出 ${state.lensL.minADD}~${state.lensL.maxADD}`));
          // }
          else {
            resolve();
          }
        });
      },
    },
  ],
  pdR: [{ type: 'number', min: 15, max: 44, message: `PD(R)超出 15~44`, trigger: 'blur' }],
  pdL: [{ type: 'number', min: 15, max: 44, message: `PD(L)超出 15~44`, trigger: 'blur' }],
  phR: [{ type: 'number', min: 10, max: 40, message: `PH(R)超出 10~40`, trigger: 'blur' }],
  phL: [{ type: 'number', min: 10, max: 40, message: `PH(L)超出 10~40`, trigger: 'blur' }],
  axisR: [
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number | null | undefined) => {
        return new Promise<void>((resolve, reject) => {
          if (value != null && value != undefined) {
            if (state.form.cylR != 0 && (value < 1 || value > 180)) {
              reject(new Error(`CYL(R)不为0时 AXIS(R) 不能超出 1~180`));
            } else if (state.form.cylR == 0 && value != 0) {
              reject(new Error(`CYL(R)为0时 AXIS(R) 只能为0`));
            } else {
              resolve();
            }
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
  axisL: [
    {
      type: 'number',
      validator: (_rule: FormItemRule, value: number | null | undefined) => {
        return new Promise<void>((resolve, reject) => {
          if (value != null && value != undefined) {
            if (state.form.cylL != 0 && (value < 1 || value > 180)) {
              reject(new Error(`CYL(L)不为0时 AXIS(L) 不能超出 1~180`));
            } else if (state.form.cylL == 0 && value != 0) {
              reject(new Error(`CYL(L)为0时 AXIS(L) 只能为0`));
            } else {
              resolve();
            }
          } else {
            resolve();
          }
        });
      },
      trigger: 'blur',
    },
  ],
});
/** 加载基础数据,字典等 */
const init = async () => {
  await ProcessApi.getBasicProcesses().then(res => {
    state.processes = res.data;
  });
  await DiameterApi.getBasicDiameters().then(res => {
    state.diameters = res.data;
  });
  await WarehouseApi.getBasicWarehouses().then(res => {
    state.warehouses = res.data;
  });
  await BrandApi.getBasicBrands().then(res => {
    state.brands = res.data;
  });
  await CustomerSpuApi.getBasicCustomerSpus().then(res => {
    state.customerSpus = res.data;
  });
};
const detail = async () => {
  state.currentIds = [];
  if (state.id || state.number) {
    await RetailOrderApi.detail(state.id, state.number).then(res => {
      state.form = res.data;
    });
    // await SalesSpuApi.detail(state.form.salesSpuIdR ?? 0).then(res => {
    //   state.salesSpuR = res.data;
    // });
    // await SalesSpuApi.detail(state.form.salesSpuIdL ?? 0).then(res => {
    //   state.salesSpuL = res.data;
    // });
    // await SpuApi.detail(state.form.spuIdR ?? 0).then(res => {
    //   state.spuR = res.data;
    // });
    // await SpuApi.detail(state.form.spuIdL ?? 0).then(res => {
    //   state.spuL = res.data;
    // });
  }
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
const save = async () => {
  if (state.form.id) {
    await modify();
  } else {
    await add();
  }
};
const add = async () => {
  await ruleFormRef.value?.validate(async error => {
    if (!error) {
      if (state.form.qtyR == 0 && state.form.qtyL == 0) {
        window.$message?.error('左右产品数量不能同时为0!');
        return;
      }
      const { data } = await RetailOrderApi.add(state.form);
      window.$message?.success('保存成功!');
      await tabStore.removeActiveTab();
      routerPush({ name: 'sales_retail-order-detail', query: { title: `散镜订单详情${data.number ?? ''}`, id: data.id, action: ActionEnum.DETAIL } });
    }
  });
};
const modify = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await RetailOrderApi.modify(state.form);
      window.$message?.success('保存成功!');
      state.action = ActionEnum.DETAIL;
      await detail();
    }
  });
};
const warehouseRChange = async (val?: number | null) => {
  const warehouse = state.warehouses.find(item => item.id == val);
  state.form.warehouseCodeR = warehouse?.code;
  state.form.warehouseNameR = warehouse?.name;
};
const warehouseLChange = async (val?: number | null) => {
  const warehouse = state.warehouses.find(item => item.id == val);
  state.form.warehouseCodeL = warehouse?.code;
  state.form.warehouseNameL = warehouse?.name;
};
const cylrChange = (value: number | undefined | null) => {
  if (state.form.axisR == undefined) {
    if (value != undefined && value != null) {
      if (value == 0) {
        state.form.axisR = 0;
      } else {
        state.form.axisR = 180;
      }
    }
  }
};
const cyllChange = (value: number | undefined | null) => {
  if (state.form.axisL == undefined) {
    if (value != undefined && value != null) {
      if (value == 0) {
        state.form.axisL = 0;
      } else {
        state.form.axisL = 180;
      }
    }
  }
};
onMounted(async () => {
  await init();
  await detail();
  if (state.form.storeId) {
    storeProps.updateForm({ uniqueValues: [state.form.storeId] });
    // if (state.form.salesLensIdR) {
    //   salesLensRChange(state.form.salesLensIdR);
    // }
    // if (state.form.salesLensIdL) {
    //   salesLensRChange(state.form.salesLensIdL);
    // }
  }
  storeProps.start();

  if (state.form.salesSpuIdR) {
    salesSpuRProps.updateForm({ uniqueValues: [state.form.salesSpuIdR] });
  }
  salesSpuRProps.start();
  if (state.form.salesSpuIdL) {
    salesSpuLProps.updateForm({ uniqueValues: [state.form.salesSpuIdL] });
  }
  salesSpuLProps.start();

  if (state.form.spuIdR) {
    spuRProps.updateForm({ uniqueValues: [state.form.spuIdR] });
  }
  await spuRProps.start();
  spuRProps.updateValue(state.form.spuIdR);
  if (state.form.spuIdL) {
    spuLProps.updateForm({ uniqueValues: [state.form.spuIdL] });
  }
  await spuLProps.start();
  spuLProps.updateValue(state.form.spuIdL);
});
</script>

<template>
  <q-view is-scroll :audit-logs="state.form.auditLogs">
    <template #buttons>
      <n-popconfirm v-if="state.action != ActionEnum.DETAIL" @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.RetailOrder.System_RetailOrder_Modify, license.RetailOrder.System_RetailOrder_Add]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button
        v-if="state.form.status == RetailOrderStatusEnum.Pending && state.action == ActionEnum.DETAIL"
        type="warning"
        icon="fluent-draw-shape-24-regular"
        :licenses="license.RetailOrder.System_RetailOrder_Modify"
        @click="edit"
      >
        {{ $t('common.modify') }}
      </q-button>
    </template>

    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-flex vertical>
        <n-card title="订单信息" size="small">
          <n-grid :x-gap="10">
            <n-gi :span="6">
              <n-form-item label="散镜订单号" path="number">
                <n-input disabled :value="state.form.number" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="传出区" path="outArea">
                <n-input v-model:value="state.form.outArea" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="流水号HK" path="hknumber">
                <n-input disabled :value="state.form.hknumber" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="客户单号" path="customerOrderNumber">
                <n-input v-model:value="state.form.customerOrderNumber" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="客户PO号" path="customerPONumber">
                <n-input v-model:value="state.form.customerPONumber" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="跟单条码" path="documentaryBarCode">
                <n-input v-model:value="state.form.documentaryBarCode" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="擬出貨" path="outGood">
                <n-input-number v-model:value="state.form.outGood" placeholder="请输入擬出貨" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="擬出時段" path="outGoodTime">
                <n-input v-model:value="state.form.outGoodTime" placeholder="请输入擬出時段" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="门店" path="storeId">
                <q-select
                  :options="storeProps.options.value"
                  v-model:value="state.form.storeId"
                  value-field="id"
                  @scroll="storeProps.scroll"
                  @search="storeProps.search"
                  @update:value="storeProps.updateValue"
                  :render-label="(option: BasicData.StoreResponse) => `${option.code}(${option.name})`"
                />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="公司">
                <n-input :value="state.form.companyCode" disabled placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="玻璃胶片" path="material">
                <q-select v-model:value="state.form.material" :options="state.lensMaterialDict" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="状态">
                <n-input :value="$t(`RetailOrderStatusEnum.${state.form.status}`)" disabled placeholder="" />
              </n-form-item>
            </n-gi>
          </n-grid>
          <n-grid :x-gap="10">
            <n-gi :span="24">
              <n-form-item label="备注" path="remark">
                <n-input v-model:value="state.form.remark" type="textarea" />
              </n-form-item>
            </n-gi>
          </n-grid>
        </n-card>
        <n-card title="镜片信息" size="small">
          <n-grid :x-gap="10">
            <n-gi :span="5">
              <n-form-item label="销售产品(R)" path="salesSpuIdR">
                <q-select
                  :options="salesSpuRProps.options.value"
                  v-model:value="state.form.salesSpuIdR"
                  value-field="id"
                  label-field="code"
                  @scroll="salesSpuRProps.scroll"
                  @search="salesSpuRProps.search"
                  @update-value="salesSpuRProps.updateValue"
                  :render-label="(option: BasicData.SalesSpuResponse) => `${option.code}(${option.companyCode})`"
                />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="包装信息(R)">
                <!-- <q-select :options="state.brands"  v-model:value="state.form.brandIdL" label-field="name" value-field="code" /> -->
                <n-input disabled :value="state.form.salesSpuPacketInfoR" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="客人产品(R)">
                <q-select
                  :options="state.customerSpus.filter(x => x.productType == ProductTypeEnum.EndProduct && x.salesSpuId == state.form.salesSpuIdR)"
                  v-model:value="state.form.customerSpuCodeR"
                  value-field="id"
                  label-field="code"
                  @update:value="customerSpuRChange"
                  :render-label="(option: BasicData.CustomerSpuResponse) => `${option.code}`"
                />
              </n-form-item>
            </n-gi>
            <n-gi :span="3">
              <n-form-item label="客人产品镜袋编号(R)">
                <n-input disabled :value="state.form.customerSpuBagNumberR" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="品牌(R)">
                <!-- <q-select :options="state.brands"  v-model:value="state.form.brandIdR" label-field="name" value-field="code" /> -->
                <n-input disabled :value="state.form.brandCodeR" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="产品(R)" path="spuIdR">
                <q-select
                  disabled
                  :options="spuRProps.options.value"
                  v-model:value="state.form.spuIdR"
                  value-field="id"
                  label-field="code"
                  :render-label="(option: BasicData.SpuResponse) => `${option.code}(${option.name})`"
                  @scroll="spuRProps.scroll"
                  @search="spuRProps.search"
                  @update:value="spuRProps.updateValue"
                />
              </n-form-item>
            </n-gi>
          </n-grid>
          <n-grid :x-gap="10">
            <n-gi :span="5">
              <n-form-item label="销售产品(L)" path="salesSpuIdL">
                <q-select
                  :options="salesSpuLProps.options.value"
                  v-model:value="state.form.salesSpuIdL"
                  value-field="id"
                  label-field="code"
                  @scroll="salesSpuLProps.scroll"
                  @search="salesSpuLProps.search"
                  @update-value="salesSpuLProps.updateValue"
                  :render-label="(option: BasicData.SalesSpuResponse) => `${option.code}(${option.companyCode})`"
                />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="包装信息(L)">
                <!-- <q-select :options="state.brands"  v-model:value="state.form.brandIdL" label-field="name" value-field="code" /> -->
                <n-input disabled :value="state.form.salesSpuPacketInfoL" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="客人产品代码(L)">
                <q-select
                  :options="state.customerSpus.filter(x => x.productType == ProductTypeEnum.EndProduct && x.salesSpuId == state.form.salesSpuIdL)"
                  v-model:value="state.form.customerSpuIdL"
                  value-field="id"
                  label-field="code"
                  @update:value="customerSpuLChange"
                  :render-label="(option: BasicData.CustomerSpuResponse) => `${option.code}`"
                />
              </n-form-item>
            </n-gi>
            <n-gi :span="3">
              <n-form-item label="客人产品镜袋编号(L)">
                <n-input disabled :value="state.form.customerSpuBagNumberL" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="品牌(L)">
                <!-- <q-select :options="state.brands"  v-model:value="state.form.brandIdL" label-field="name" value-field="code" /> -->
                <n-input disabled :value="state.form.brandCodeL" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="产品(L)" path="spuIdL">
                <q-select
                  disabled
                  :options="spuLProps.options.value"
                  v-model:value="state.form.spuIdL"
                  value-field="id"
                  label-field="code"
                  :render-label="(option: BasicData.SpuResponse) => `${option.code}(${option.name})`"
                  @scroll="spuLProps.scroll"
                  @search="spuLProps.search"
                  @update:value="spuLProps.updateValue"
                />
              </n-form-item>
            </n-gi>
          </n-grid>
          <n-grid :x-gap="10">
            <n-gi :span="4">
              <n-form-item label="供应商代码(R)">
                <n-input disabled :value="state.form.supplierCodeR" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="仓库(R)" path="warehouseIdR">
                <q-select
                  :options="state.warehouses"
                  v-model:value="state.form.warehouseIdR"
                  disabled
                  label-field="code"
                  value-field="id"
                  :render-label="(option: BasicData.WarehouseResponse) => `${option.code}(${option.name})`"
                />
              </n-form-item>
            </n-gi>

            <n-gi :span="4">
              <n-form-item
                :label="`SPH(R) ${(state.spuR?.attributes ? state.spuR.attributes['MinSPH'] : null) ?? 0}~${(state.spuR?.attributes ? state.spuR.attributes['MaxSPH'] : null) ?? 0}`"
                path="sphR"
              >
                <n-input-number v-model:value="state.form.sphR" :show-button="false" :step="25" step-strictly />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item
                :label="`CYL(R) ${(state.spuR?.attributes ? state.spuR.attributes['MinCYL'] : null) ?? 0}~${(state.spuR?.attributes ? state.spuR.attributes['MaxCYL'] : null) ?? 0}`"
                path="cylR"
              >
                <n-input-number v-model:value="state.form.cylR" :show-button="false" :step="25" step-strictly @update-value="cylrChange" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="轴位(R) 0~180" path="axisR">
                <n-input-number v-model:value="state.form.axisR" :show-button="false" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="数量(R)" path="qtyR">
                <n-input-number v-model:value="state.form.qtyR" :show-button="false" :min="0" :max="1000" />
              </n-form-item>
            </n-gi>
          </n-grid>
          <n-grid :x-gap="10">
            <n-gi :span="4">
              <n-form-item label="供应商代码(L)">
                <n-input disabled :value="state.form.supplierCodeL" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="仓库(L)" path="warehouseCodeL">
                <q-select
                  :options="state.warehouses"
                  v-model:value="state.form.warehouseCodeL"
                  disabled
                  label-field="code"
                  value-field="code"
                  :render-label="(option: BasicData.WarehouseResponse) => `${option.code}(${option.name})`"
                />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item
                :label="`SPH(L) ${(state.spuL?.attributes ? state.spuL.attributes['MinSPH'] : null) ?? 0}~${(state.spuL?.attributes ? state.spuL.attributes['MaxSPH'] : null) ?? 0}`"
                path="sphL"
              >
                <n-input-number v-model:value="state.form.sphL" :show-button="false" :step="25" step-strictly />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item
                :label="`CYL(L) ${(state.spuL?.attributes ? state.spuL.attributes['MinCYL'] : null) ?? 0}~${(state.spuL?.attributes ? state.spuL.attributes['MaxCYL'] : null) ?? 0}`"
                path="cylL"
              >
                <n-input-number v-model:value="state.form.cylL" :show-button="false" :step="25" step-strictly @update-value="cyllChange" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="轴位(L) 0~180" path="axisL">
                <n-input-number v-model:value="state.form.axisL" :show-button="false" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="数量(L)" path="qtyL">
                <n-input-number v-model:value="state.form.qtyL" :show-button="false" :min="0" :max="1000" />
              </n-form-item>
            </n-gi>
          </n-grid>
          <n-grid :x-gap="10">
            <n-gi :span="4">
              <n-form-item :label="`Add(R)`" path="addR">
                <n-input-number v-model:value="state.form.addR" :show-button="false" :step="25" step-strictly />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="直径(R)" path="diameterR">
                <q-select v-model:value="state.form.diameterR" :options="state.diameters" label-field="size" value-field="size" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="PD(R) 15~44" path="pdR">
                <n-input-number v-model:value="state.form.pdR" :show-button="false" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="PH(R) 10~40" path="phR">
                <n-input-number v-model:value="state.form.phR" :show-button="false" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="面弯(R)" path="baseR">
                <q-select v-model:value="state.form.baseR" :options="state.baseTypeDict" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="中心厚度(R)" path="centerThicknessR">
                <n-input-number v-model:value="state.form.centerThicknessR" :show-button="false" />
              </n-form-item>
            </n-gi>
          </n-grid>
          <n-grid :x-gap="10">
            <n-gi :span="4">
              <n-form-item :label="`Add(L)`" path="addL">
                <n-input-number v-model:value="state.form.addL" :show-button="false" :step="25" step-strictly />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="直径(L)" path="diameterL">
                <q-select v-model:value="state.form.diameterL" :options="state.diameters" label-field="size" value-field="size" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="PD(L) 15~44" path="pdL">
                <n-input-number v-model:value="state.form.pdL" :show-button="false" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="PH(L) 10~40" path="phL">
                <n-input-number v-model:value="state.form.phL" :show-button="false" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="面弯(L)" path="baseL">
                <q-select v-model:value="state.form.baseL" :options="state.baseTypeDict" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="中心厚度(L)" path="centerThicknessL">
                <n-input-number v-model:value="state.form.centerThicknessL" :show-button="false" />
              </n-form-item>
            </n-gi>
          </n-grid>
          <n-grid :x-gap="10">
            <n-gi :span="4">
              <n-form-item label="移心(R)">
                <n-input v-model:value="state.form.decenterR" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="棱镜(R)">
                <n-input v-model:value="state.form.prismR" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="刀边(R)" path="knifeSideR">
                <q-switch v-model:value="state.form.knifeSideR"></q-switch>
              </n-form-item>
            </n-gi>
          </n-grid>
          <n-grid :x-gap="10">
            <n-gi :span="4">
              <n-form-item label="移心(L)">
                <n-input v-model:value="state.form.decenterL" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="棱镜(L)">
                <n-input v-model:value="state.form.prismL" placeholder="" />
              </n-form-item>
            </n-gi>
            <n-gi :span="4">
              <n-form-item label="刀边(L)" path="knifeSideL">
                <q-switch v-model:value="state.form.knifeSideL"></q-switch>
              </n-form-item>
            </n-gi>
          </n-grid>
        </n-card>
        <n-card title="加工信息" size="small">
          <n-grid :x-gap="10">
            <n-gi :span="6">
              <n-form-item label="焗色" path="coating">
                <q-select v-model:value="state.form.coating" :options="state.processes.filter(x => x.type == ProcessTypeEnum.Coating)" label-field="code" value-field="code" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="茶色" path="tintingColor">
                <q-select v-model:value="state.form.tintingColor" :options="state.processes.filter(x => x.type == ProcessTypeEnum.TintingColor)" label-field="code" value-field="code" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="水银" path="mirror">
                <q-select v-model:value="state.form.mirror" :options="state.processes.filter(x => x.type == ProcessTypeEnum.Mirror)" label-field="code" value-field="code" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="染色" path="tintingCode">
                <q-select v-model:value="state.form.tintingCode" :options="state.processes.filter(x => x.type == ProcessTypeEnum.TintingCode)" label-field="code" value-field="code" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="染色名称" path="tintingName">
                <q-select v-model:value="state.form.tintingName" :options="state.processes.filter(x => x.type == ProcessTypeEnum.TintingName)" label-field="code" value-field="code" />
              </n-form-item>
            </n-gi>

            <n-gi :span="6">
              <n-form-item label="镜架" path="frame">
                <q-select v-model:value="state.form.frame" :options="state.processes.filter(x => x.type == ProcessTypeEnum.Frame)" label-field="code" value-field="code" />
              </n-form-item>
            </n-gi>

            <n-gi :span="6">
              <n-form-item label="彩边" path="auro">
                <q-select v-model:value="state.form.auro" :options="state.processes.filter(x => x.type == ProcessTypeEnum.CaiBian)" label-field="code" value-field="code" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="车边" path="edge">
                <q-select v-model:value="state.form.edge" :options="state.processes.filter(x => x.type == ProcessTypeEnum.CheBian)" label-field="code" value-field="code" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="开坑" path="super">
                <q-select v-model:value="state.form.super" :options="state.processes.filter(x => x.type == ProcessTypeEnum.KaiKeng)" label-field="code" value-field="code" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="批花" path="special">
                <q-select v-model:value="state.form.special" :options="state.processes.filter(x => x.type == ProcessTypeEnum.PiHua)" label-field="code" value-field="code" />
              </n-form-item>
            </n-gi>
            <n-gi :span="6">
              <n-form-item label="钻孔" path="zuanKong">
                <q-select v-model:value="state.form.zuanKong" :options="state.processes.filter(x => x.type == ProcessTypeEnum.ZuanKong)" label-field="code" value-field="code" />
              </n-form-item>
            </n-gi>
            <n-gi :span="2">
              <n-form-item label="UV" path="uv">
                <q-switch v-model:value="state.form.uv"></q-switch>
              </n-form-item>
            </n-gi>
            <n-gi :span="2">
              <n-form-item label="加硬" path="hard">
                <q-switch v-model:value="state.form.hard"></q-switch>
              </n-form-item>
            </n-gi>
            <n-gi :span="2">
              <n-form-item label="抛光" path="polish">
                <q-switch v-model:value="state.form.polish"></q-switch>
              </n-form-item>
            </n-gi>
            <!--
 <n-gi :span="5">
            <n-form-item label="其他工序" path="otherProcess">
              <q-select  v-model:value="state.form.otherProcess">
                <n-option v-for="item in state.salesProcesses.filter(x => x.code == SalesProcessesTypeEnum.OtherProcess)" :key="item.id" :label="item.name" :value="item.name" />
              </n-select>
            </n-form-item>
          </n-gi>
-->
          </n-grid>
        </n-card>
      </n-flex>
    </n-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
