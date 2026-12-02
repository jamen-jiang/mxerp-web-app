<script setup lang="ts">
interface Props {
  height?: number;
  width?: number;
  letters?: string[];
  color?: string;
}

const props = withDefaults(defineProps<Props>(), {
  height: 40,
  width: 40,
  letters: () => ['L', 'O', 'A', 'D', 'I', 'N'],
  color: '#41b883',
});

const size = Math.max(props.width, props.height);
const faces = ['front', 'back', 'left', 'right', 'bottom', 'top'].map((side, i) => ({
  side,
  letter: props.letters[i],
}));
</script>

<template>
  <div :style="{ width: size + 'px', height: size + 'px' }" class="spinner spinner--socker">
    <div :style="{ transform: `scale(${size / 2 / 75})`, '--bg-color': color }" class="spinner-inner">
      <div class="cube panelLoad">
        <div v-for="face in faces" :key="face.side" :class="`cube-face cube-face-${face.side}`">{{ face.letter }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.spinner {
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
}
.spinner * {
  box-sizing: border-box;
}
.cube {
  width: 80px;
  height: 80px;
  line-height: 80px;
  text-align: center;
  transform-style: preserve-3d;
  transition: transform 0.5s 0.1s;
  perspective: 9999px;
  color: #333;
  opacity: 1;
  position: relative;
}
.cube.panelLoad {
  z-index: 11;
  top: 50%;
  animation: letter-cube-panel 2.2s infinite forwards;
}
.cube.panelLoad .cube-face {
  font-family: 'Open Sans', sans-serif;
  font-size: 50px;
  color: var(--bg-color);
  box-shadow:
    inset 0 0 0 1px var(--bg-color),
    0 0 1px 1px var(--bg-color);
}
.cube .cube-face {
  width: inherit;
  height: inherit;
  position: absolute;
  background: white;
  box-shadow:
    inset 0 0 0 1px #333,
    0 0 1px 1px #333;
  opacity: 1;
}
.cube .cube-face-front {
  transform: translate3d(0, 0, 40px);
  font-size: 57px;
}
.cube .cube-face-back {
  transform: rotateY(180deg) translate3d(0, 0, 40px);
}
.cube .cube-face-left {
  transform: rotateY(-90deg) translate3d(0, 0, 40px);
}
.cube .cube-face-right {
  transform: rotateY(90deg) translate3d(0, 0, 40px);
}
.cube .cube-face-top {
  transform: rotateX(90deg) translate3d(0, 0, 40px);
}
.cube .cube-face-bottom {
  transform: rotateX(-90deg) translate3d(0, 0, 40px);
}
@keyframes letter-cube-panel {
  0% {
    transform: rotateY(0deg) rotateZ(0deg);
  }
  20% {
    transform: rotateY(90deg) rotateZ(0deg);
  }
  40% {
    transform: rotateX(45deg) rotateZ(45deg);
  }
  60% {
    transform: rotateX(90deg) rotateY(180deg) rotateX(90deg);
  }
  80% {
    transform: rotateX(310deg) rotateZ(230deg);
  }
  100% {
    transform: rotateX(360deg) rotateZ(360deg);
  }
}
</style>
