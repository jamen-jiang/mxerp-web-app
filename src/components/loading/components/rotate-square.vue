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
  <div :style="{ backgroundColor: color, width: width + 'px', height: height + 'px' }" style="animation-duration: 1.2s" class="spinner spinner--rotate-square"></div>
</template>

<style scoped>
.spinner {
  display: inline-block;
  animation: rotateplane 1.2s infinite ease-in-out;
}
@keyframes rotateplane {
  0% {
    transform: perspective(120px) rotateX(0deg) rotateY(0deg);
  }
  50% {
    transform: perspective(120px) rotateX(-180.1deg) rotateY(0deg);
  }
  100% {
    transform: perspective(120px) rotateX(-180deg) rotateY(-179.9deg);
  }
}
</style>
