<script lang="tsx" setup>
import { license } from '@/constants/license';
import { ProductTypeEnum } from '@/enums';
import { $t } from '@/locales';
import { useEnumStore, useRouteStore } from '@/store/modules';
const enumStore = useEnumStore();
const { licenses } = useRouteStore();
const props = defineProps({
  view: {
    type: Object,
    default: undefined,
  },
  productTypes: {
    type: Array,
    default: undefined,
  },
  productType: {
    type: String,
    default: undefined,
  },
});
const initData = () => ({
  productTypeDict: enumStore.getItems('ProductTypeEnum'),
  productType: undefined as string | undefined,
});
const state = reactive(initData());
const productTypeDict = computed(() => {
  let dict: Array<Base.ComboBoxItem> = [];
  let productTypeDict = enumStore.getItems('ProductTypeEnum') ?? [];
  if (props.productTypes && props.productTypes.length > 0) {
    productTypeDict = productTypeDict.filter(x => props.productTypes!.findIndex(p => p == x.value) != -1);
  }
  for (let item of productTypeDict) {
    if (item.value == ProductTypeEnum.EndProduct && licenses.indexOf(license.System_EndProduct) != -1) {
      dict.push(item);
    } else if (item.value == ProductTypeEnum.SemiProduct && licenses.indexOf(license.System_SemiProduct) != -1) {
      dict.push(item);
    } else if (item.value == ProductTypeEnum.Accessory && licenses.indexOf(license.System_Accessory) != -1) {
      dict.push(item);
    }
  }
  return dict;
});
const productType = computed({
  get: () => {
    if (state.productType) {
      return state.productType;
    }
    if (!props.productType && productTypeDict.value.length > 0) {
      state.productType = productTypeDict.value[0].value;
    } else {
      state.productType = props.productType;
    }
    return state.productType;
  },
  set: newValue => {
    state.productType = newValue;
  },
});
</script>

<template>
  <n-flex vertical class="view">
    <n-card content-style="padding: 2px;" :bordered="false">
      <q-tags v-model:value="productType">
        <q-tag size="medium" :name="item.value" :tag="$t(`ProductTypeEnum.${item.value}`)" v-for="item in productTypeDict"></q-tag>
      </q-tags>
    </n-card>
    <keep-alive>
      <component :is="view" v-if="productType" :product-type="productType" :key="productType"></component>
    </keep-alive>
  </n-flex>
</template>

<style scoped lang="scss">
.view {
  height: 100%;
  overflow: hidden;
}
</style>
