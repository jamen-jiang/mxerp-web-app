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
  <div :style="{ width: width + 'px', height: height + 'px' }" class="spinner spinner--stretch">
    <div v-for="i in 5" :key="i" :style="{ backgroundColor: color, animationDuration: '1.2s' }" :class="`rect rect-${i}`"></div>
  </div>
</template>

<style scoped>
.spinner {
  display: flex;
  text-align: center;
  justify-content: space-evenly;
}
.spinner * {
  line-height: 0;
  box-sizing: border-box;
}
.rect {
  animation: sk-stretchdelay 1.2s ease-in-out infinite;
}
.spinner > div {
  height: 100%;
  width: 15%;
}
.spinner .rect-2 {
  animation-delay: -1.1s;
}
.spinner .rect-3 {
  animation-delay: -1s;
}
.spinner .rect-4 {
  animation-delay: -0.9s;
}
.spinner .rect-5 {
  animation-delay: -0.8s;
}
@keyframes sk-stretchdelay {
  0%,
  40%,
  100% {
    transform: scaleY(0.4);
  }
  20% {
    transform: scaleY(1);
  }
}
</style>
