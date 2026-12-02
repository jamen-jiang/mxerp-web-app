<script setup lang="ts">
import { WorkTypeEnum } from '@/enums';
import Work from '../work/index.vue';
</script>

<template>
  <work :type="WorkTypeEnum.ToDo" />
</template>

<style scoped></style>
