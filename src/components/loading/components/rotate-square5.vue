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

const size = Math.max(props.width, props.height);

const calcWidth = (outerWidth: number) => {
  const r = (45 * Math.PI) / 180;
  const s = Math.abs(Math.cos(r));
  const c = Math.abs(Math.sin(r));
  return (outerWidth * c - outerWidth * s) / (Math.pow(c, 2) - Math.pow(s, 2));
};

const outerSize = size;
const innerSize = calcWidth(outerSize);
</script>

<template>
  <div :style="{ width: size + 'px', height: size + 'px' }" class="spinner spinner--rotate-square-6">
    <div :style="{ border: `2px solid ${color}`, width: outerSize + 'px', height: outerSize + 'px' }" class="inner-square inner-square-1"></div>
    <div :style="{ border: `2px solid ${color}`, width: innerSize + 'px', height: innerSize + 'px' }" class="inner-square inner-square-2"></div>
  </div>
</template>

<style scoped>
.spinner {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}
.inner-square {
  content: '';
  position: absolute;
  width: 30px;
  height: 30px;
}
.inner-square-1 {
  animation: spinner--rotate-square-6 2.5s linear infinite;
}
.inner-square-2 {
  width: 44px;
  height: 44px;
  animation: spinner--rotate-square-6 2.5s linear infinite;
  animation-direction: reverse;
}
@keyframes spinner--rotate-square-6 {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
