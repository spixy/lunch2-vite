import { onMounted, onUnmounted, ref, computed } from "vue";

const baseUrl = import.meta.env.VITE_API_URL;

export type SnowStatus = {
  snowing: boolean;
  snowfall_cm: number;
  temperature: number;
  updated: string;
};

const REFRESH_INTERVAL_MS = 10 * 60 * 1000;

// Dev only: ?snow=4 forces 4 cm of snowfall without calling the API.
const snowOverride = (): SnowStatus | null => {
  if (!import.meta.env.DEV) {
    return null;
  }
  const value = new URLSearchParams(globalThis.location.search).get("snow");
  if (value === null) {
    return null;
  }
  const snowfall = Number.parseFloat(value);
  return {
    snowing: true,
    snowfall_cm: Number.isNaN(snowfall) ? 1 : snowfall,
    temperature: -2.5,
    updated: new Date().toISOString(),
  };
};

export function useSnow() {
  const snow = ref<SnowStatus | null>(null);
  let timer: ReturnType<typeof setInterval> | undefined;

  const fetchSnow = async () => {
    const override = snowOverride();
    if (override !== null) {
      snow.value = override;
      return;
    }
    try {
      const response = await fetch(`${baseUrl}/snow`);
      if (!response.ok) {
        snow.value = null;
        return;
      }
      const data: Partial<SnowStatus> = await response.json();
      snow.value = {
        snowing: data.snowing === true,
        snowfall_cm: typeof data.snowfall_cm === "number" ? data.snowfall_cm : 0,
        temperature: typeof data.temperature === "number" ? data.temperature : 0,
        updated: typeof data.updated === "string" ? data.updated : "",
      };
    } catch {
      snow.value = null;
    }
  };

  const isSnowing = computed(() => snow.value?.snowing === true);

  // 0 cm -> light flurry, 10 cm and more -> blizzard
  const intensity = computed(() => {
    if (!isSnowing.value || snow.value === null) {
      return 0;
    }
    return Math.min(1, Math.max(0.2, snow.value.snowfall_cm / 10));
  });

  onMounted(() => {
    fetchSnow();
    timer = setInterval(fetchSnow, REFRESH_INTERVAL_MS);
  });

  onUnmounted(() => {
    if (timer !== undefined) {
      clearInterval(timer);
    }
  });

  return { snow, isSnowing, intensity, fetchSnow };
}
