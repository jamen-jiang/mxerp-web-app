<script lang="tsx" setup>
import { ProductTypeEnum } from '@/enums';
import View from './components/bulk-order-item-view.vue';
</script>

<template>
  <q-product-view :view="View" :product-types="[ProductTypeEnum.EndProduct, ProductTypeEnum.SemiProduct]"></q-product-view>
</template>

<style scoped lang="scss"></style>
