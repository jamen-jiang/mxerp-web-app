<script lang="tsx" setup>
import ItemForm from './components/item-form.vue';
import { ActionEnum } from '@/enums';
import { license } from '@/constants/license';
import { useRoute } from 'vue-router';
import { FormInst, FormRules } from 'naive-ui';
import { useDictionaryStore, useEnumStore, useTabStore } from '@/store/modules';
import DictionaryApi from '@/api/dictionary';
import { $t } from '@/locales';
import { emitter } from '@/utils/event-bus';
defineOptions({ name: 'DictionaryDetail' });
const dictionaryStore = useDictionaryStore();
const enumStore = useEnumStore();
const route = useRoute();
const tabStore = useTabStore();
const initData = () => {
  let data = {
    form: {} as BasicData.DictionaryResponse,
    id: route.query.id as unknown as number | undefined,
    action: route.query.action as ActionEnum,
  };
  return data;
};
const state = reactive(initData());
const itemTable = reactive(
  useTable<BasicData.DictionaryItemResponse, Base.PageRequest>({
    rowKey: row => row.value ?? '',
    tableColumns: [
      {
        type: 'selection',
        width: 30,
        fixed: 'left',
      },
      {
        key: 'value',
        title: '字典值',
        width: 100,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
        fixed: 'left',
      },
      {
        key: 'label',
        title: '字典标签',
        width: 100,
        align: 'center',
        ellipsis: {
          tooltip: true,
        },
      },
      {
        key: 'sort',
        title: '排序',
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
  })
);
const itemFormRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  category: [
    { required: true, message: '请输入字典类型', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { required: true, message: '请输入字典类型名称', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
});
/** 加载基础数据,字典等 */
const init = async () => {
  // await SupplierApi.getBasicSuppliers().then(res => {
  //   state.suppliers = res.data;
  // });
};
const detail = async () => {
  if (!state.id) {
    return;
  }
  await DictionaryApi.detail(state.id).then(res => {
    state.form = res.data;
  });
};
const edit = async () => {
  state.action = ActionEnum.EDIT;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (!state.form.id) {
        await DictionaryApi.add(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await tabStore.removeActiveTab();
        });
      } else {
        await DictionaryApi.modify(state.form).then(async res => {
          window.$message?.success('保存成功!');
          await detail();
          state.action = ActionEnum.DETAIL;
        });
      }
      emitter.emit('dictionary-change');
    }
  });
};
const showAddItemForm = () => {
  itemFormRef.value.openDialog();
};
const showEditItemForm = () => {
  if ((itemTable.form.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择字典项!');
    return;
  }
  if ((itemTable.form.uniqueValues.length ?? 0) > 1) {
    window.$message?.error('只能选择一个字典项!');
    return;
  }
  const row = state.form.dictionaryItems?.find(x => x.value == itemTable.form.uniqueValues[0]);
  itemFormRef.value.openDialog(row);
};
const handleSaveItem = async (model: BasicData.DictionaryItemResponse) => {
  if (!state.form.dictionaryItems) state.form.dictionaryItems = [];
  if (state.form.dictionaryItems.indexOf(model) == -1) {
    if (state.form.dictionaryItems.find(item => item.value == model.value)) {
      window.$message?.error('对应字典项已存在!');
      return;
    }
    state.form.dictionaryItems.push(model);
  }
  itemTable.form.uniqueValues = [];
  itemFormRef.value.closeDialog();
};
const handleRemoveItem = async () => {
  if ((itemTable.form.uniqueValues.length ?? 0) <= 0) {
    window.$message?.error('请选择字典项!');
    return;
  }
  itemTable.form.uniqueValues.forEach(key => {
    let index = state.form.dictionaryItems?.findIndex(item => item.value == key) ?? -1;
    if (index != -1) {
      state.form.dictionaryItems?.splice(index, 1);
    }
  });
};
onMounted(async () => {
  await detail();
  await init();
});
</script>

<template>
  <q-view isScroll>
    <template #buttons>
      <n-popconfirm @positive-click="save()" v-if="state.action != ActionEnum.DETAIL">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="[license.Dictionary.System_Dictionary_Add, license.Dictionary.System_Dictionary_Modify]">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
      <q-button type="warning" icon="fluent-draw-shape-24-regular" :licenses="license.Dictionary.System_Dictionary_Modify" @click="edit" v-if="state.action == ActionEnum.DETAIL">
        {{ $t('common.modify') }}
      </q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" :disabled="state.action == ActionEnum.DETAIL">
      <n-grid :x-gap="10" :y-gap="10">
        <n-gi :span="12">
          <n-form-item label="字典类型" path="category">
            <n-input v-model:value="state.form.category" placeholder="请输入字典类型" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="字典类型名称" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入字典类型名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item :show-label="false">
            <q-table :data="state.form.dictionaryItems" :columns="itemTable.tableColumns" :row-key="itemTable.rowKey" v-model:checked-row-keys="itemTable.form.uniqueValues" :height="500">
              <template #buttons>
                <q-button
                  type="primary"
                  icon="fluent-apps-add-in-24-regular"
                  @click="showAddItemForm"
                  :licenses="[license.Dictionary.System_Dictionary_Add, license.Dictionary.System_Dictionary_Modify]"
                  :disabled="state.action == ActionEnum.DETAIL"
                >
                  添加项
                </q-button>
                <q-button
                  type="warning"
                  icon="fluent-draw-shape-24-regular"
                  @click="showEditItemForm"
                  :licenses="[license.Dictionary.System_Dictionary_Add, license.Dictionary.System_Dictionary_Modify]"
                  :disabled="state.action == ActionEnum.DETAIL"
                >
                  修改项
                </q-button>
                <n-popconfirm @positive-click="handleRemoveItem()">
                  <template #trigger>
                    <q-button
                      type="danger"
                      icon="fluent-delete-28-regular"
                      :licenses="[license.Dictionary.System_Dictionary_Add, license.Dictionary.System_Dictionary_Modify]"
                      :disabled="state.action == ActionEnum.DETAIL"
                    >
                      删除项
                    </q-button>
                  </template>
                  {{ '是否删除项?' }}
                </n-popconfirm>
              </template>
            </q-table>
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <item-form ref="itemFormRef" @save="handleSaveItem"></item-form>
  </q-view>
</template>

<style scoped lang="scss"></style>
