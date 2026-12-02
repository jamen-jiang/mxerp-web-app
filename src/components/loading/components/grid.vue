<script setup lang="ts">
interface Props {
  color?: string;
  height?: number;
  width?: number;
}

const props = withDefaults(defineProps<Props>(), {
  color: '#000',
  height: 40,
  width: 40,
});

const cubeStyles = {
  backgroundColor: props.color,
  animationDuration: '1.3s',
};
</script>

<template>
  <div :style="{ width: width + 'px', height: height + 'px' }" class="spinner spinner--square-grid">
    <div v-for="i in 9" :key="i" :style="cubeStyles" :class="`sk-cube sk-cube${i}`"></div>
  </div>
</template>

<style scoped>
.spinner {
  display: inline-block;
}
.spinner * {
  line-height: 0;
  box-sizing: border-box;
}
.sk-cube {
  width: 33%;
  height: 33%;
  float: left;
  animation: sk-cubeGridScaleDelay 1.8s ease-in-out infinite;
}
.sk-cube1 {
  animation-delay: 0.2s;
}
.sk-cube2 {
  animation-delay: 0.3s;
}
.sk-cube3 {
  animation-delay: 0.4s;
}
.sk-cube4 {
  animation-delay: 0.1s;
}
.sk-cube5 {
  animation-delay: 0.2s;
}
.sk-cube6 {
  animation-delay: 0.3s;
}
.sk-cube7 {
  animation-delay: 0s;
}
.sk-cube8 {
  animation-delay: 0.1s;
}
.sk-cube9 {
  animation-delay: 0.2s;
}
@keyframes sk-cubeGridScaleDelay {
  0%,
  70%,
  100% {
    transform: scale3D(1, 1, 1);
  }
  35% {
    transform: scale3D(0, 0, 1);
  }
}
</style>
