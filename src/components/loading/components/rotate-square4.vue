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
</script>

<template>
  <div :style="{ width: size + 'px', height: size + 'px' }" class="spinner spinner--rotate-square-5">
    <div :style="{ transform: `scale(${size / 80})`, '--bg-color': color }" class="spinner-inner">
      <span class="load3 one"></span>
      <span class="load3 two"></span>
      <span class="load3-center"></span>
    </div>
  </div>
</template>

<style scoped>
.spinner {
  display: flex;
  justify-content: center;
  align-items: center;
  line-height: 0;
}
.spinner * {
  line-height: 0;
  box-sizing: border-box;
}
.spinner-inner {
  position: relative;
  width: 75px;
  height: 75px;
}
.load3-center {
  display: inline-block;
  position: absolute;
  background: var(--bg-color);
  transform: rotate(45deg);
  height: 30px;
  width: 30px;
  left: 23px;
  top: 23px;
  border-radius: 3px;
  animation: rotate-square-5-pulse 1s ease infinite;
}
.load3 {
  display: inline-block;
  position: relative;
  width: 75px;
  height: 75px;
  transform: rotate(45deg);
}
.load3:after,
.load3:before {
  position: absolute;
  content: '';
  height: 10px;
  width: 10px;
  display: block;
  top: 0;
  border-radius: 3px;
  background: var(--bg-color);
  animation-delay: -0.5s;
}
.load3:after {
  right: 0;
  animation: rotate-square-5-square-tr 2s ease infinite;
  animation-delay: 0.125s;
}
.load3:before {
  animation: rotate-square-5-square-tl 2s ease infinite;
  animation-delay: 0.125s;
}
.load3.two {
  position: relative;
  top: -75px;
}
.load3.two:after,
.load3.two:before {
  bottom: 0;
  top: initial;
}
.load3.two:after {
  animation: rotate-square-5-square-br 2s ease infinite;
  animation-direction: reverse;
}
.load3.two:before {
  animation: rotate-square-5-square-bl 2s ease infinite;
  animation-direction: reverse;
}
@keyframes rotate-square-5-square-tl {
  0% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(0, 62.5px);
  }
  50% {
    transform: translate(62.5px, 62.5px);
  }
  75% {
    transform: translate(62.5px, 0);
  }
}
@keyframes rotate-square-5-square-bl {
  0% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(0, -62.5px);
  }
  50% {
    transform: translate(62.5px, -62.5px);
  }
  75% {
    transform: translate(62.5px, 0);
  }
}
@keyframes rotate-square-5-square-tr {
  0% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(-62.5px, 0);
  }
  50% {
    transform: translate(-62.5px, 62.5px);
  }
  75% {
    transform: translate(0, 62.5px);
  }
}
@keyframes rotate-square-5-square-br {
  0% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(-62.5px, 0);
  }
  50% {
    transform: translate(-62.5px, -62.5px);
  }
  75% {
    transform: translate(0, -62.5px);
  }
}
@keyframes rotate-square-5-pulse {
  0%,
  100% {
    transform: scale(1) rotate(45deg);
  }
  75% {
    transform: scale(0.25) rotate(45deg);
  }
}
</style>
