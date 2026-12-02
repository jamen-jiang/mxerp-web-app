<script setup lang="ts">
interface Props {
  color?: string;
  height?: number;
  width?: number;
}

withDefaults(defineProps<Props>(), {
  color: '#000',
  height: 40,
  width: 40,
});
</script>

<template>
  <div :style="{ backgroundColor: color, width: width + 'px', height: height + 'px' }" class="spinner spinner--cube-shadow"></div>
</template>

<style scoped>
.spinner {
  animation-duration: 1.8s;
  animation: cube-shadow-spinner 1.8s cubic-bezier(0.75, 0, 0.5, 1) infinite;
}
@keyframes cube-shadow-spinner {
  50% {
    border-radius: 50%;
    transform: scale(0.5) rotate(360deg);
  }
  100% {
    transform: scale(1) rotate(720deg);
  }
}
</style>
