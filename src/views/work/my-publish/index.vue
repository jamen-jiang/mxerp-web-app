<script setup lang="ts">
import { WorkTypeEnum } from '@/enums';
import Work from '../work/index.vue';
</script>

<template>
  <work :type="WorkTypeEnum.MyPublish" enable-tabs />
</template>

<style scoped></style>
