<script lang="tsx" setup>
import { useRoute } from 'vue-router';
import View from './components/spu-stock-view.vue';
const route = useRoute();
const initData = () => {
  let data = {
    productType: route.query.productType as string | undefined,
  };
  return data;
};
const state = reactive(initData());
</script>

<template>
  <q-product-view :view="View" :product-type="state.productType"></q-product-view>
</template>

<style scoped lang="scss"></style>
