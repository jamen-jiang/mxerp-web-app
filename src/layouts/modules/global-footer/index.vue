<script setup lang="ts">
import dayjs from 'dayjs';

defineOptions({
  name: 'GlobalFooter',
});
const currentYear = computed(() => {
  return dayjs().year();
});
</script>

<template>
  <DarkModeContainer class="h-full flex-center">
    <a href="https://gitee.com/HKOTeam/MXERP.git" target="_blank" rel="noopener noreferrer">Copyright MIT © 2023~{{ currentYear }} MXERP</a>
  </DarkModeContainer>
</template>

<style scoped></style>
