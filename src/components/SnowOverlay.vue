<template>
  <div
    v-if="isSnowing"
    class="snow-overlay"
    aria-hidden="true"
  >
    <span
      v-for="flake in flakes"
      :key="flake.id"
      class="snowflake"
      :style="flake.style"
    >
      {{ flake.char }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useSnow } from "../composables/useSnow";

const { isSnowing, intensity } = useSnow();

const chars = ["❄", "❅", "❆", "•"];

const flakes = computed(() => {
  const count = Math.round(30 + intensity.value * 90);
  return Array.from({ length: count }, (_, id) => {
    const size = 0.6 + Math.random() * 1.2;
    return {
      id,
      char: chars[id % chars.length],
      style: {
        left: `${Math.random() * 100}%`,
        fontSize: `${size}rem`,
        opacity: `${0.4 + Math.random() * 0.5}`,
        animationDuration: `${(14 - intensity.value * 7) / size + Math.random() * 4}s`,
        animationDelay: `${-Math.random() * 20}s`,
        "--drift": `${(Math.random() - 0.5) * 120}px`,
      },
    };
  });
});
</script>

<style scoped>
.snow-overlay {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 1040;
}

.snowflake {
  position: absolute;
  top: -10vh;
  color: #fff;
  text-shadow: 0 0 4px rgba(120, 170, 255, 0.8);
  will-change: transform;
  animation-name: snow-fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

@keyframes snow-fall {
  from {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  to {
    transform: translate3d(var(--drift), 120vh, 0) rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .snow-overlay {
    display: none;
  }
}
</style>
