<script lang="tsx" setup>
import { getSpecAttributeValue } from '@/utils/spec-attributes';
import DetailForm from './components/detail-form.vue';
import { ActionEnum, AttributeScopeEnum, ProductTypeEnum, PurchaseOrderStatusEnum } from '@/enums';
import { license } from '@/constants/license';
import { useRoute } from 'vue-router';
import { DataTableCreateSummary, FormInst, FormRules } from 'naive-ui';
import { useAttributeStore, useAuthStore, useTabStore } from '@/store/modules';
import { $t } from '@/locales';
import PurchaseOrderApi from '@/api/purchase-order';
import { useRouterPush } from '@/hooks/common/router';
import SupplierApi from '@/api/supplier';
import CompanyApi from '@/api/company';
import PositionApi from '@/api/position';
defineOptions({ name: 'SalesLensDetail' });
const route = useRoute();
const tabStore = useTabStore();
const attributeStore = useAttributeStore();
const authStore = useAuthStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    form: { productType: route.query.productType as ProductTypeEnum, status: PurchaseOrderStatusEnum.Pending, skuInfos: [] } as Purchase.PurchaseOrderDto,
    id: route.query.id as unknown as number | undefined,
    action: route.query.action as ActionEnum,
    companies: [] as Array<BasicData.CompanyDto>,
    companyContacts: [] as Array<BasicData.CompanyContactDto> | undefined,
    positions: [] as Array<BasicData.PositionDto>,
    suppliers: [] as BasicData.SupplierDto[],
    view: route.query.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix',
  };
  return data;
};
const state = reactive(initData());
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Purchase.PurchaseOrderItemDto, Base.PagedResultRequestDto>({
  rowKey: row => `${row.skuId}|${row.warehouseId}`,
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
      key: 'spuCode',
      title: '产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuCode,
    },
    {
      key: 'spuName',
      title: '产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.spuName,
    },
    {
      key: 'supplierCode',
      title: '供应商代码',
      width: 90,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.supplierCode,
    },
    {
      key: 'qty',
      title: '数量',
      width: 100,
      align: 'center',
      render: row => row.qty,
    },
    {
      key: 'price',
      title: '单价',
      width: 100,
      align: 'center',
      render: row => row.price,
    },
    {
      key: 'taxRate',
      title: '税率',
      width: 100,
      align: 'center',
      render: row => row.taxRate,
    },
    {
      key: 'discount',
      title: '打折',
      width: 100,
      align: 'center',
      render: row => row.discount,
    },
    {
      key: 'unit',
      title: '单位',
      width: 50,
      align: 'center',
      render: row => row.unit,
    },
    {
      key: 'warehouseCode',
      title: '仓库代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseCode,
    },
    {
      key: 'warehouseName',
      title: '仓库名称',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => row.warehouseName,
    },
    {
      key: 'spuAttributes',
      title: '产品属性',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        let content: Array<string> = [];
        attributeStore.attributes
          .filter(x => x.scope == AttributeScopeEnum.Spu && x.productType == state.form.productType)
          .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
          .forEach(item => {
            let value = row.spuAttributes ? (row.spuAttributes[item.code!] ?? '') : '';
            if (Array.isArray(value)) {
              value = value.join(',');
            }
            content.push(`${item.name}: ${value}`);
          });
        return content.join('  ');
      },
    },
    {
      key: 'specAttributes',
      title: 'Sku属性',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        let content: Array<string> = [];
        attributeStore.attributes
          .filter(x => x.scope == AttributeScopeEnum.Sku && x.productType == state.form.productType)
          .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
          .forEach(item => {
            let value = row.specAttributes ? (getSpecAttributeValue(row.specAttributes, item.code) ?? '') : '';
            if (Array.isArray(value)) {
              value = value.join(',');
            }
            content.push(`${item.name}: ${value}`);
          });
        return content.join('  ');
      },
    },
    {
      key: 'otherAttributes',
      title: '其他属性',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        let content: Array<string> = [];
        if (row.otherAttributes) {
          Object.entries(row.otherAttributes).forEach(([key, value]) => {
            let v = value;
            if (Array.isArray(value)) {
              v = value.join(',');
            }
            content.push(`${key}: ${v}`);
          });
        }
        return content.join('  ');
      },
    },
  ],
});
const summaryColumns: DataTableCreateSummary<Purchase.PurchaseOrderItemDto> = (pageData: Array<Purchase.PurchaseOrderItemDto>) => {
  return {
    qty: {
      value: h(
        'span',
        { style: { color: 'red' } },
        pageData.reduce((prevValue, row) => prevValue + (row.qty ?? 0), 0)
      ),
    },
  };
};
const detailFormRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  companyId: [{ type: 'number', required: true, message: '请选择公司', trigger: 'change' }],
  positionId: [{ type: 'number', required: true, message: '请选择仓位', trigger: 'change' }],
  deliveryer: [{ type: 'string', required: true, message: '请选择收货人', trigger: 'change' }],
});
/** 加载基础数据,字典等 */
const init = async () => {
  // await DepartmentApi.getBasicDepartments().then(res => {
  //   const userInfo = authStore.userInfo;
  //   const currentDepartments = res.data.filter(x => (userInfo.departmentIds?.indexOf(x.id ?? 0) ?? 0) != -1);
  //   const levels: Array<number> = [];
  //   for (const department of currentDepartments) {
  //     if (department.level) {
  //       department.level.split(',').forEach(x => {
  //         levels.push(parseInt(x));
  //       });
  //     }
  //   }
  //   for (const department of res.data.filter(x => levels.indexOf(x.id ?? 0) != -1)) {
  //     department.disabled = true;
  //     currentDepartments.push(department);
  //   }
  //   state.departments = toTree(currentDepartments);
  // });
  await SupplierApi.getBasicSuppliers().then(res => {
    state.suppliers = res.data;
  });
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
  await PositionApi.getBasicPositions().then(res => {
    state.positions = res.data;
  });
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await PurchaseOrderApi.detail(state.id).then(res => {
    state.form = res.data;
    state.view = state.form.productType == ProductTypeEnum.Accessory ? 'list' : 'matrix';
    companyChange(state.form.companyId);
  });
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
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      const { data } = await PurchaseOrderApi.add(state.form);
      window.$message?.success('保存成功!');
      await tabStore.removeActiveTab();
      routerPush({ name: 'purchase_purchase-order-detail', query: { title: `采购单详情${data.number}`, id: data.id, action: ActionEnum.DETAIL } });
    }
  });
};
const modify = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await PurchaseOrderApi.modify(state.form);
      window.$message?.success('保存成功!');
      state.action = ActionEnum.DETAIL;
      await detail();
    }
  });
};
const showAddItemForm = () => {
  detailFormRef.value.openDialog(state.form.productType);
};
const showEditItemForm = () => {
  if ((form.value.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择一项!');
    return;
  }
  if ((form.value.uniqueValues.length ?? 0) > 1) {
    window.$message?.error('只能选择一项!');
    return;
  }
  const row = state.form.skuInfos.find(x => `${x.skuId}|${x.warehouseId}` == form.value.uniqueValues[0]);
  detailFormRef.value.openDialog(state.form.productType, row);
};
const handleSaveItem = async (model: Purchase.PurchaseOrderItemDto) => {
  if (!state.form.skuInfos) state.form.skuInfos = [];
  if (state.form.skuInfos.indexOf(model) == -1) {
    if (state.form.skuInfos.find(item => item.skuId == model.skuId && item.warehouseId == model.warehouseId)) {
      window.$message?.error('Sku仓库已存在!');
      return;
    }
    state.form.skuInfos.push(model);
  }
  form.value.uniqueValues = [];
  detailFormRef.value.closeDialog();
};
const handleRemoveItem = async () => {
  if (form.value.uniqueValues.length <= 0) {
    window.$message?.error('请选择列表!');
    return;
  }
  form.value.uniqueValues.forEach(key => {
    let index = state.form.skuInfos?.findIndex(x => `${x.skuId}|${x.warehouseId}` == key) ?? -1;
    if (index != -1) {
      state.form.skuInfos?.splice(index, 1);
    }
  });
  if (state.form.skuInfos.length <= 0) {
    supplierChange(null);
  }
};
const handleRemoveKey = async () => {
  if (state.form.skuInfos.length <= 0) {
    supplierChange(null);
  } else {
    supplierChange(state.form.skuInfos[0].supplierId);
  }
};
const supplierChange = (val?: number | null) => {
  const supplier = state.suppliers.find(x => x.id == val);
  state.form.supplierCode = supplier?.code ?? null;
  state.form.payMode = supplier?.payMode ?? null;
  state.form.deliveryMode = supplier?.deliveryMode ?? null;
};
// const departmentChange = (_val?: number | null, option?: System.DepartmentDto | null) => {
//   state.form.parentDepartmentName = option?.parentName;
//   state.form.deliveryAddress = option?.address;
// };
const handleAddKey = (val?: any | null) => {
  if (val) {
    if (state.form.skuInfos.length <= 0) {
      supplierChange(val.supplierId);
    }
  }
};
const companyChange = (val?: number | null) => {
  var company = state.companies.find(x => x.id == val);
  state.companyContacts = company?.companyContacts;
  if (state.form.deliveryer && state.companyContacts && state.companyContacts.length >= 1) {
    companyContactChange(state.companyContacts[0].name);
  }
};
const companyContactChange = (val?: string | null) => {
  var companyContact = state.companyContacts?.find(x => x.name == val);
  state.form.deliveryer = val;
  state.form.deliveryerTelephone = companyContact?.telephone;
  state.form.deliveryArea = companyContact?.area;
  state.form.deliveryAddress = companyContact?.address;
};
onMounted(async () => {
  await init();
  await detail();
});
</script>

<template>
  <q-view is-scroll :audit-logs="state.form.auditLogs" class="purchase-order-view">
    <template #buttons>
      <n-popconfirm @positive-click="save()" v-if="state.action != ActionEnum.DETAIL">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.PurchaseOrder.System_PurchaseOrder_Modify, license.PurchaseOrder.System_PurchaseOrder_Add]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button
        type="warning"
        icon="fluent-draw-shape-24-regular"
        :licenses="license.PurchaseOrder.System_PurchaseOrder_Modify"
        @click="edit"
        v-if="state.form.status == PurchaseOrderStatusEnum.Pending && state.action == ActionEnum.DETAIL"
      >
        {{ $t('common.modify') }}
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="采购单号" path="number">
            <n-input v-model:value="state.form.number" placeholder="" readonly />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="流水号" path="serialNumber">
            <n-input v-model:value="state.form.serialNumber" placeholder="" readonly />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="关联类型" path="relationType">
            <n-input :value="state.form.relationType ? $t(`BusinessOrderTypeEnum.${state.form.relationType}`) : state.form.relationType" readonly placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="关联号" path="relationNumber">
            <n-input v-model:value="state.form.relationNumber" placeholder="" readonly />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="供应商" path="supplierId">
            <q-select :options="state.suppliers" v-model:value="state.form.supplierId" label-field="code" value-field="id" readonly @update-value="supplierChange" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="公司" path="companyId">
            <q-select :options="state.companies" v-model:value="state.form.companyId" label-field="name" value-field="id" @update:value="companyChange" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="state.form.productType != ProductTypeEnum.Accessory">
          <n-form-item label="仓位" path="positionId">
            <q-select :options="state.positions" v-model:value="state.form.positionId" label-field="name" value-field="id" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货人" path="deliveryer">
            <q-select :options="state.companyContacts" v-model:value="state.form.deliveryer" label-field="name" value-field="name" @update:value="companyContactChange" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货人电话号码">
            <n-input v-model:value="state.form.deliveryerTelephone" readonly placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货人地区">
            <n-input v-model:value="state.form.deliveryArea" readonly placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货人地址">
            <n-input v-model:value="state.form.deliveryAddress" readonly placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6" v-if="state.form.productType != ProductTypeEnum.Accessory">
          <n-form-item label="用途" path="purpose">
            <n-input v-model:value="state.form.purpose" placeholder="请输入用途" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="支付方式" path="payMode">
            <n-input v-model:value="state.form.payMode" placeholder="请输入支付方式" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货方式" path="deliveryMode">
            <n-input v-model:value="state.form.deliveryMode" placeholder="请输入收货方式" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货时间" path="deliveryOn">
            <q-single-date-picker v-model:date="state.form.deliveryOn" placeholder="请输入收货时间" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="状态" path="status">
            <n-input :value="$t(`PurchaseOrderStatusEnum.${state.form.status}`)" readonly placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="创建人">
            <n-input readonly :value="state.form.creator" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="创建时间">
            <n-input readonly :value="state.form.creationTime?.toString()" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" placeholder="请输入备注" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-tabs type="card" v-model:value="state.view">
            <n-tab-pane tab="二维表" name="matrix" v-if="state.form.productType != ProductTypeEnum.Accessory" display-directive="show">
              <q-sku-info-view :product-type="state.form.productType" v-model:sku-infos="state.form.skuInfos"></q-sku-info-view>
            </n-tab-pane>
            <n-tab-pane tab="列表" name="list" display-directive="show">
              <q-table :data="state.form.skuInfos" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueValues" :summary="summaryColumns" :height="600">
                <template #buttons>
                  <!-- <q-button type="primary" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-apps-add-in-24-regular" @click="showAddItemForm">添加</q-button> -->
                  <q-button type="warning" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-draw-shape-24-regular" @click="showEditItemForm">修改</q-button>
                  <!-- <q-button type="danger" icon="fluent-delete-28-regular" @click="handleRemoveItem" :disabled="state.action == ActionEnum.DETAIL || (state.form.relationType ? true : false)">
                    删除
                  </q-button> -->
                </template>
              </q-table>
            </n-tab-pane>
          </n-tabs>
        </n-gi>
      </n-grid>
    </n-form>
    <detail-form ref="detailFormRef" @save="handleSaveItem"></detail-form>
  </q-view>
</template>

<style lang="scss">
.purchase-order-view .n-input.n-input--disabled {
  background: none;
}
.purchase-order-view .n-input.n-input--disabled .n-input__input-el,
.purchase-order-view .n-input.n-input--disabled .n-input__textarea-el {
  color: var(--n-text-color);
}
.purchase-order-view .n-base-selection.n-base-selection--disabled .n-base-selection-label {
  background: none;
}
.purchase-order-view .n-base-selection.n-base-selection--disabled .n-base-selection-label .n-base-selection-label__render-label {
  color: var(--n-text-color);
}
</style>