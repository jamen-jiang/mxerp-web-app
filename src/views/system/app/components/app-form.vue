<script lang="tsx" setup>
import { AppTypeEnum } from '@/enums';
import { toTree } from '@/utils/array';
import AppApi from '@/api/app';
import { useEnumStore } from '@/store/modules';
import { icons } from './icons';
import { FormInst, FormRules, TreeSelectOption } from 'naive-ui';
import { $t } from '@/locales';
defineOptions({ name: 'AppForm' });
const emits = defineEmits(['refresh']);
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
      height: 600,
    },
    form: { type: AppTypeEnum.App, meta: {} } as System.AppResponse,
    appCatalogs: [] as Array<System.AppTreeResponse>,
    appTypes: [] as Array<Base.ComboBoxItem> | undefined,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  'meta.title': [
    { required: true, message: '请输入应用名称', trigger: 'blur' },
    { max: 200, message: '不能多于200个字符', trigger: 'blur' },
  ],
  name: [{ max: 200, message: '不能多于200个字符', trigger: 'blur' }],
});
const appCatalogOptions = computed(() => {
  const walk = (list: any[]): any[] =>
    list.map(item => ({
      ...item,
      label: item.meta?.title ?? '',
      children: item.children ? walk(item.children) : undefined,
    }));
  return walk(state.appCatalogs ?? []);
});
// 打开弹窗
const openDialog = async (id?: number, parentId?: number) => {
  Object.assign(state, initData());
  await init();
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改应用';
    await detail(id);
  } else {
    state.form.parentId = parentId;
    state.modal.title = '添加应用';
  }
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
/** 初始化 */
const init = async () => {
  state.appTypes = enumStore.getItems('AppTypeEnum');
  await AppApi.getBasicApps().then(res => {
    state.appCatalogs = toTree(res.data.filter(x => x.type != AppTypeEnum.Resource));
  });
};
const detail = async (id: number) => {
  AppApi.detail(id).then(res => {
    state.form = res.data;
  });
};
const save = async () => {
  ruleFormRef.value?.validate(async errors => {
    if (!errors) {
      if (state.form.id) {
        await AppApi.modify(state.form);
      } else {
        await AppApi.add(state.form);
      }
      window.$message?.success('保存成功!');
      closeDialog();
      emits('refresh');
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="80px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="上级应用" path="parentId">
            <n-tree-select clearable v-model:value="state.form.parentId" :options="appCatalogOptions" key-field="id" default-expand-all show-line></n-tree-select>
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item :label="$t('App.Type')" path="type">
            <n-radio-group v-model:value="state.form.type" :disabled="state.form.id ? true : false">
              <n-radio v-for="item in state.appTypes" :label="$t(`AppTypeEnum.${item.value}`)" :value="item.value" />
            </n-radio-group>
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item :label="$t('App.Title')" path="meta.title">
            <n-input v-model:value="state.form.meta.title" placeholder="请输入应用名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item :label="$t('App.Sort')" path="meta.sort">
            <n-input-number v-model:value="state.form.meta.sort" :min="0" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10" v-if="state.form.type != AppTypeEnum.Resource">
        <n-gi :span="12">
          <n-form-item :label="$t('App.Name')" path="name">
            <n-input v-model:value="state.form.name" placeholder="请输入路由名称" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item :label="$t('App.I18nKey')" path="meta.i18nKey">
            <n-input v-model:value="state.form.meta.i18nKey" placeholder="请输入国际化Key" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item :label="$t('App.Icon')" path="meta.icon">
            <custom-icon-select v-model:value="state.form.meta.icon" :icons="icons" />
            <!-- <icon-selector placeholder="请输入应用图标" v-model:value="state.form.icon" /> -->
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10" v-if="state.form.type != AppTypeEnum.Resource">
        <n-gi :span="24">
          <n-form-item :label="$t('App.Path')" path="path">
            <n-input v-model:value="state.form.path" placeholder="请输入路由路径" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10" v-if="state.form.type != AppTypeEnum.Resource">
        <n-gi :span="24">
          <n-form-item :label="$t('App.Component')" path="component">
            <n-input v-model:value="state.form.component" placeholder="组件名称" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10" v-if="state.form.type != AppTypeEnum.Catalog">
        <n-gi :span="24">
          <n-form-item :label="$t('App.License')" path="license">
            <n-input v-model:value="state.form.license" placeholder="请输入许可证" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10" :y-gap="10" v-if="state.form.type == AppTypeEnum.App">
        <n-gi :span="24">
          <n-form-item :label="$t('App.FixedIndexInTab')" path="meta.fixedIndexInTab">
            <n-input-number v-model:value="state.form.meta.fixedIndexInTab" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item :label="$t('App.IsKeepAlive')" path="meta.isKeepAlive">
            <q-switch v-model:value="state.form.meta.isKeepAlive" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item :label="$t('App.IsMultiTab')" path="meta.isMultiTab">
            <q-switch v-model:value="state.form.meta.isMultiTab" />
          </n-form-item>
        </n-gi>
        <n-gi :span="8">
          <n-form-item :label="$t('App.IsHide')" path="meta.isHide">
            <q-switch v-model:value="state.form.meta.isHide" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item :label="$t('Common.Remark')" path="remark">
            <n-input v-model:value="state.form.remark" type="textarea" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>
<style scoped lang="scss"></style>
