<script lang="tsx" setup>
import logoMini from '@/assets/logo.png';
defineOptions({ name: 'SystemLogo' });
</script>

<template>
  <img :src="logoMini" class="layout-logo-medium-img" />
</template>

<style scoped>
.app-logo {
  --logo-color-300: rgb(var(--primary-300-color));
  --logo-color-400: rgb(var(--primary-400-color));
  --logo-color-500: rgb(var(--primary-500-color));
  --logo-color-600: rgb(var(--primary-600-color));
  --logo-color-700: rgb(var(--primary-700-color));
}
</style>
