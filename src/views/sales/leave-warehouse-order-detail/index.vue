<script lang="tsx" setup>
import { useRoute } from 'vue-router';
import { ActionEnum, ProductTypeEnum } from '@/enums';
import LeaveWarehouseOrderApi from '@/api/leave-warehouse-order';
import { useEnumStore, useTabStore } from '@/store/modules';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import { license } from '@/constants/license';
import { FormInst, FormRules } from 'naive-ui';
import LeaveWarehouseOrderItemForm from './components/leave-warehouse-order-item-form.vue';
import ItemForm from './components/item-form.vue';
import CompanyApi from '@/api/company';
import CustomerGroupApi from '@/api/customer-group';
import StoreApi from '@/api/store.js';
defineOptions({ name: 'LeaveWarehouseOrderDetail' });
const route = useRoute();
const tabStore = useTabStore();
const enumStore = useEnumStore();
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    form: { productType: route.query.productType as string, leaveWarehouseOrderItems: [] } as Sales.LeaveWarehouseOrderDto,
    leaveWarehouseOrderTypeDict: enumStore.getItems('LeaveWarehouseOrderTypeEnum'),
    currentIds: [] as Array<number>,
    id: route.query.id as unknown as number,
    action: route.query.action as ActionEnum,
    companies: [] as Array<BasicData.CompanyDto>,
    customerGroups: [] as Array<BasicData.CustomerGroupDto>,
    sendCompanyContacts: [] as Array<BasicData.CompanyContactDto> | undefined,
    deliveryCompanyContacts: [] as Array<BasicData.CompanyContactDto> | undefined,
  };
  return data;
};
const storeProps = useSelect<BasicData.StoreDto, BasicData.GetBasicStoresRequest>({
  api: StoreApi.getBasicStores,
  searchValue: 'code',
  form: { uniqueKeys: [], code: null },
  updateValue: (val?: number) => {
    const store = storeProps.options.value.find(item => item.id == val);
    // state.form.storeCode = store?.code;
    // state.form.storeName = store?.name;
    state.form.customerGroupId = store?.customerGroupId;
    state.form.customerGroupCode = store?.customerGroupCode;
    state.form.customerGroupName = store?.customerGroupName;
    const contacts = store?.storeContacts;
    if (contacts && contacts.length >= 1) {
      const contact = contacts[0];
      state.form.deliveryCompanyId = contact.companyId;
      state.form.deliveryCompanyCode = contact.companyCode;
      state.form.deliveryCompanyName = contact.companyName;
      state.form.deliveryer = contact.name;
      state.form.deliveryerTelephone = contact.telephone;
      state.form.deliveryArea = contact.area;
      state.form.deliveryAddress = contact.address;
    } else {
      state.form.deliveryCompanyId = null;
      state.form.deliveryCompanyCode = null;
      state.form.deliveryCompanyName = null;
      state.form.deliveryer = null;
      state.form.deliveryerTelephone = null;
      state.form.deliveryArea = null;
      state.form.deliveryAddress = null;
    }
  },
  isLoad: true,
});
const state = reactive(initData());
type LeaveWarehouseItemKey = {
  leaveStockBatchId?: number | null;
  salesSpuId?: number | null;
  spuId?: number | null;
  warehouseId?: number | null;
};
const getItemKey = (item: LeaveWarehouseItemKey) => `${item.leaveStockBatchId ?? 0}|${item.salesSpuId ?? 0}|${item.spuId ?? 0}|${item.warehouseId ?? 0}`;
const { rowKey, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Sales.LeaveWarehouseOrderItemDto, Base.PagedResultRequestDto>({
  rowKey: row => getItemKey(row),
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
      key: 'leaveStockBatchNumber',
      title: '出库批次号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return (
          <QButton text type="primary" onClick={() => leaveStockBatchDetail(row)}>
            {row.leaveStockBatchNumber}
          </QButton>
        );
      },
    },
    {
      key: 'relationType',
      title: '关联类型',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return row.relationType ? $t(`BusinessOrderTypeEnum.${row.relationType}`) : row.relationType;
      },
    },
    {
      key: 'relationNumber',
      title: '关联号',
      width: 170,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      fixed: 'left',
      render: row => {
        return (
          <QButton text type="primary" onClick={() => businessOrderDetail(row)}>
            {row.relationNumber}
          </QButton>
        );
      },
    },
    {
      key: 'relationCustomerOrderNumber',
      title: '关联客户单号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      vif: () => state.form.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'relationCustomerPONumber',
      title: '关联客户PO号',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      vif: () => state.form.productType != ProductTypeEnum.Accessory,
    },
    {
      key: 'salesSpuCode',
      title: '销售产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      vif: () => state.form.productType != ProductTypeEnum.Accessory,
      render: row => row.salesSpuCode,
    },
    {
      key: 'salesSpuName',
      title: '销售产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      vif: () => state.form.productType != ProductTypeEnum.Accessory,
      render: row => row.salesSpuName,
    },
    {
      key: 'spuCode',
      title: '产品代码',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.spuCode;
      },
    },
    {
      key: 'spuName',
      title: '产品名称',
      width: 150,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.spuName;
      },
    },
    {
      key: 'warehouseCode',
      title: '仓库代码',
      width: 100,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.warehouseCode;
      },
    },
    {
      key: 'warehouseName',
      title: '仓库名称',
      width: 120,
      align: 'center',
      ellipsis: {
        tooltip: true,
      },
      render: row => {
        return row.warehouseName;
      },
    },
    {
      key: 'qty',
      title: '出仓数量',
      width: 100,
      align: 'center',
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
  ],
});
const leaveWarehouseOrderItemFormRef = ref();
const itemFormRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  customerGroupId: [{ type: 'number', required: true, message: '请选择客户组', trigger: 'change' }],
  sendCompanyId: [{ type: 'number', required: true, message: '请选择发货公司', trigger: 'change' }],
  sender: [{ type: 'string', required: true, message: '请选择发货人', trigger: 'change' }],
  deliveryCompanyId: [{ type: 'number', required: true, message: '请选择收货公司', trigger: 'change' }],
  deliveryer: [{ type: 'string', required: true, message: '请选择收货人', trigger: 'change' }],
});
/** 加载基础数据,字典等 */
const init = async () => {
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
};
const detail = async () => {
  state.currentIds = [];
  if (state.id) {
    await LeaveWarehouseOrderApi.detail(state.id).then(res => {
      state.form = res.data;
    });
  }
};
const leaveStockBatchDetail = (row: Sales.LeaveWarehouseOrderItemDto) => {
  routerPush({
    name: 'warehouse_leave-stock-batch-detail',
    query: { title: `出库批次详情${row?.leaveStockBatchNumber ?? ''}`, id: row?.leaveStockBatchId, action: ActionEnum.DETAIL },
  });
};
const businessOrderDetail = (row: Sales.LeaveWarehouseOrderItemDto) => {
  // if (row.businessOrderType == BusinessOrderTypeEnum.BulkOrder) {
  //   routerPush({ name: 'sales_bulk-order-detail', query: { title: `批量订单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
  // } else if (row.businessOrderType == BusinessOrderTypeEnum.CustomizedOrder) {
  //   routerPush({ name: 'sales_customized-order-detail', query: { title: `订购单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
  // } else if (row.businessOrderType == BusinessOrderTypeEnum.RetailOrder) {
  //   routerPush({ name: 'sales_retail-order-detail', query: { title: `散镜订单详情${row?.businessOrderNumber ?? ''}`, id: row?.businessOrderId, action: ActionEnum.DETAIL } });
  // }
};
// const companyChange = (val?: number | null) => {
//   const company = state.companies.find(x => x.id == val);
//   deliveryCompanyChange(company?.parentId ?? company?.id);
// };
const sendCompanyChange = (val?: number | null) => {
  const company = state.companies.find(x => x.id == val);
  state.form.sendCompanyId = val ?? null;
  state.sendCompanyContacts = company?.companyContacts;
  if (state.sendCompanyContacts && state.sendCompanyContacts.length >= 1) {
    sendCompanyContactChange(state.sendCompanyContacts[0].name);
  } else {
    state.form.sender = null;
    state.form.senderTelephone = null;
    state.form.sendArea = null;
    state.form.sendAddress = null;
  }
};
const sendCompanyContactChange = (val?: string | null) => {
  const companyContact = state.sendCompanyContacts?.find(x => x.name == val);
  state.form.sender = val ?? null;
  state.form.senderTelephone = companyContact?.telephone ?? null;
  state.form.sendArea = companyContact?.area ?? null;
  state.form.sendAddress = companyContact?.address ?? null;
};
// const deliveryCompanyChange = (val?: number | null) => {
//   const company = state.companies.find(x => x.id == val);
//   state.form.deliveryCompanyId = val ?? null;
//   state.deliveryCompanyContacts = company?.companyContacts;
//   if (state.deliveryCompanyContacts && state.deliveryCompanyContacts.length >= 1) {
//     deliveryCompanyContactChange(state.deliveryCompanyContacts[0].name);
//   } else {
//     state.form.deliveryer = null;
//     state.form.deliveryerTelephone = null;
//     state.form.deliveryArea = null;
//     state.form.deliveryAddress = null;
//   }
// };
// const deliveryCompanyContactChange = (val?: string | null) => {
//   const companyContact = state.deliveryCompanyContacts?.find(x => x.name == val);
//   state.form.deliveryer = val ?? null;
//   state.form.deliveryerTelephone = companyContact?.telephone ?? null;
//   state.form.deliveryArea = companyContact?.area ?? null;
//   state.form.deliveryAddress = companyContact?.address ?? null;
// };
const showAddItemForm = () => {
  if (state.form.productType != ProductTypeEnum.Accessory && !state.form.customerGroupId) {
    window.$message?.error('请先选择客户组!');
    return;
  }
  leaveWarehouseOrderItemFormRef.value.openDialog(
    state.form.productType,
    state.form.customerGroupId,
    state.form.leaveWarehouseOrderItems?.map(x => getItemKey(x))
  );
};
const showEditItemForm = () => {
  if ((form.value.uniqueKeys.length ?? 0) <= 0) {
    window.$message?.error('请选择一项!');
    return;
  }
  if ((form.value.uniqueKeys.length ?? 0) > 1) {
    window.$message?.error('只能选择一项!');
    return;
  }
  const row = state.form.leaveWarehouseOrderItems?.find(x => getItemKey(x) == form.value.uniqueKeys[0]);
  itemFormRef.value.openDialog(state.form.productType, row);
};
const handleSaveItem = async (model: Sales.LeaveWarehouseOrderItemDto) => {
  if (!state.form.leaveWarehouseOrderItems) state.form.leaveWarehouseOrderItems = [];
  if (state.form.leaveWarehouseOrderItems.indexOf(model) == -1) {
    if (state.form.leaveWarehouseOrderItems.find(item => getItemKey(item) == getItemKey(model))) {
      window.$message?.error(`出库批次${model.leaveStockBatchNumber}已存在!`);
      return;
    }
    state.form.leaveWarehouseOrderItems.push(model);
  }
  form.value.uniqueKeys = [];
  itemFormRef.value.closeDialog();
};
const handleSaveItems = async (items: Array<Sales.LeaveWarehouseOrderItemDto>) => {
  let isFlag = true;
  for (let item of items) {
    if (state.form.leaveWarehouseOrderItems?.find(x => getItemKey(x) == getItemKey(item))) {
      window.$message?.error(`出库批次${item.leaveStockBatchNumber}已存在!`);
      isFlag = false;
    }
  }
  if (!isFlag) {
    return;
  }
  state.form.leaveWarehouseOrderItems?.push(...items);
};
const handleRemoveItem = async () => {
  if (form.value.uniqueKeys.length <= 0) {
    window.$message?.error('请选择列表!');
    return;
  }
  form.value.uniqueKeys.forEach(key => {
    let index = state.form.leaveWarehouseOrderItems?.findIndex(x => getItemKey(x) == key) ?? -1;
    if (index != -1) {
      state.form.leaveWarehouseOrderItems?.splice(index, 1);
    }
  });
  form.value.uniqueKeys = [];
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
      const { data } = await LeaveWarehouseOrderApi.add(state.form);
      window.$message?.success('保存成功!');
      await tabStore.removeActiveTab();
      // routerPush({ name: 'sales_leave-warehouse-order-detail', query: { title: `出仓单详情${data.number ?? ''}`, id: data.id, action: ActionEnum.DETAIL } });
    }
  });
};
const modify = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await LeaveWarehouseOrderApi.modify(state.form);
      window.$message?.success('保存成功!');
      state.action = ActionEnum.DETAIL;
      await detail();
    }
  });
};
onMounted(async () => {
  await init();
  await detail();
  if (!state.form.sendCompanyId) {
    sendCompanyChange(69);
  }
});
</script>

<template>
  <q-view is-scroll>
    <template #buttons>
      <n-popconfirm v-if="state.action != ActionEnum.DETAIL" @positive-click="save">
        <template #trigger>
          <q-button
            type="primary"
            icon="fluent-save-28-regular"
            :licenses="[license.LeaveWarehouseOrder.System_LeaveWarehouseOrder_Add, license.LeaveWarehouseOrder.System_LeaveWarehouseOrder_Modify]"
          >
            保存
          </q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button v-if="state.action == ActionEnum.DETAIL" type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.LeaveWarehouseOrder.System_LeaveWarehouseOrder_Modify" @click="edit">
        修改
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :rules="rules" :model="state.form" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="类型" path="type">
            <q-select v-model:value="state.form.type" :options="state.leaveWarehouseOrderTypeDict" :disabled="state.form.id ? true : false" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="出仓单号" path="number">
            <n-input disabled :value="state.form.number" placeholder="" />
          </n-form-item>
        </n-gi>
        <!-- <n-gi :span="6">
          <n-form-item label="流水号" path="serialNumber">
            <n-input disabled :value="state.form.serialNumber" placeholder="" />
          </n-form-item>
        </n-gi> -->
        <n-gi :span="6">
          <n-form-item label="门店" path="storeId">
            <q-select
              :options="storeProps.options.value"
              value-field="id"
              label-field="code"
              @scroll="storeProps.scroll"
              @search="storeProps.search"
              @update:value="storeProps.updateValue"
              :render-label="(option: BasicData.StoreDto) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="客户组" path="customerGroupId">
            <q-select
              :options="state.customerGroups"
              v-model:value="state.form.customerGroupId"
              value-field="id"
              label-field="code"
              :render-label="(option: BasicData.CustomerGroupDto) => `${option.code}(${option.name})`"
              disabled
            />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10" :y-gap="10" v-show="false">
        <n-gi :span="6">
          <n-form-item label="发货公司" path="sendCompanyId">
            <q-select disabled :options="state.companies" v-model:value="state.form.sendCompanyId" label-field="name" value-field="id" @update:value="sendCompanyChange" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="发货人" path="sender">
            <q-select :options="state.sendCompanyContacts" v-model:value="state.form.sender" label-field="name" value-field="name" @update:value="sendCompanyContactChange" />
          </n-form-item>
        </n-gi>
        <!-- <n-gi :span="3">
          <n-form-item label="发货人电话">
            <n-input v-model:value="state.form.senderTelephone" disabled placeholder="" />
          </n-form-item>
        </n-gi> -->
        <n-gi :span="6">
          <n-form-item label="发货人地区">
            <n-input v-model:value="state.form.sendArea" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <!-- <n-gi :span="6">
          <n-form-item label="发货人地址">
            <n-input v-model:value="state.form.sendAddress" disabled placeholder="" />
          </n-form-item>
        </n-gi> -->
      </n-grid>
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="收货公司" path="deliveryCompanyId">
            <q-select disabled :options="state.companies" v-model:value="state.form.deliveryCompanyId" label-field="name" value-field="id" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="收货人" path="deliveryer">
            <q-select disabled :options="state.deliveryCompanyContacts" v-model:value="state.form.deliveryer" label-field="name" value-field="name" />
          </n-form-item>
        </n-gi>
        <!-- <n-gi :span="3">
          <n-form-item label="收货人电话">
            <n-input v-model:value="state.form.deliveryerTelephone" disabled placeholder="" />
          </n-form-item>
        </n-gi> -->
        <n-gi :span="6">
          <n-form-item label="收货人地区">
            <n-input v-model:value="state.form.deliveryArea" disabled placeholder="" />
          </n-form-item>
        </n-gi>
        <!-- <n-gi :span="6">
          <n-form-item label="收货人地址">
            <n-input v-model:value="state.form.deliveryAddress" disabled placeholder="" />
          </n-form-item>
        </n-gi> -->
      </n-grid>
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="6">
          <n-form-item label="开单人">
            <n-input disabled :value="state.form.creator" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="6">
          <n-form-item label="开单时间">
            <n-input disabled :value="state.form.creationTime?.toString()" placeholder="" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <n-grid :x-gap="10">
      <n-gi :span="24">
        <n-form-item :show-label="false">
          <q-table :data="state.form.leaveWarehouseOrderItems" :columns="tableColumns" :row-key="rowKey" v-model:checked-row-keys="form.uniqueKeys" :flex-height="false">
            <template #buttons>
              <q-button type="primary" icon="fluent-apps-add-in-24-regular" @click="showAddItemForm" :disabled="state.action == ActionEnum.DETAIL">添加</q-button>
              <q-button type="warning" :disabled="state.action == ActionEnum.DETAIL" icon="fluent-draw-shape-24-regular" @click="showEditItemForm">修改</q-button>
              <q-button type="danger" icon="fluent-delete-28-regular" @click="handleRemoveItem" :disabled="state.action == ActionEnum.DETAIL">删除</q-button>
            </template>
          </q-table>
        </n-form-item>
      </n-gi>
    </n-grid>
    <LeaveWarehouseOrderItemForm ref="leaveWarehouseOrderItemFormRef" @save="handleSaveItems"></LeaveWarehouseOrderItemForm>
    <ItemForm ref="itemFormRef" @save="handleSaveItem"></ItemForm>
  </q-view>
</template>

<style scoped lang="scss"></style>
