<script setup lang="ts">
import IconSymbolInfoI from "@kanton-basel-stadt/designsystem/icons/symbol/info-i";

withDefaults(
    defineProps<{
        text: string;
        label: string;
        align?: "start" | "end";
    }>(),
    { align: "start" },
);

const tooltipId = `info-tooltip-${useId()}`;
const root = ref<HTMLElement | null>(null);
const pinned = ref(false);

// Devices that can hover show the tooltip on hover/focus; only devices
// without hover (touch) toggle it by tapping the button.
function toggle() {
    if (window.matchMedia("(hover: hover)").matches) return;
    pinned.value = !pinned.value;
}

function onDocPointerDown(event: PointerEvent) {
    if (!pinned.value || !root.value) return;
    if (!root.value.contains(event.target as Node)) pinned.value = false;
}

function onDocKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") pinned.value = false;
}

onMounted(() => {
    document.addEventListener("pointerdown", onDocPointerDown, true);
    document.addEventListener("keydown", onDocKeydown);
});

onBeforeUnmount(() => {
    document.removeEventListener("pointerdown", onDocPointerDown, true);
    document.removeEventListener("keydown", onDocKeydown);
});
</script>

<template>
    <span
        ref="root"
        class="info-tooltip"
        :class="{ 'is-open': pinned, 'is-end': align === 'end' }"
    >
        <button
            type="button"
            class="info-tooltip__button"
            :aria-label="label"
            :aria-describedby="tooltipId"
            :aria-expanded="pinned"
            @click="toggle"
        >
            <component :is="IconSymbolInfoI" aria-hidden="true" />
        </button>
        <span :id="tooltipId" role="tooltip" class="info-tooltip__panel">
            {{ text }}
        </span>
    </span>
</template>

<style scoped>
/* The panel is positioned relative to the nearest positioned ancestor
   (the parent decides), so it can span the whole field width. */
.info-tooltip {
    display: inline-flex;
}

.info-tooltip__button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 0;
    border: none;
    background: none;
    color: rgb(30 69 87);
    /* Tailwind's preflight would otherwise turn buttons into a hand. */
    cursor: default;
}

.info-tooltip__button:focus-visible {
    outline: 2px solid rgb(var(--color-primary-600));
    outline-offset: 2px;
    border-radius: 9999px;
}

.info-tooltip__button svg {
    display: block;
    width: 20px;
    height: 20px;
}

.info-tooltip__panel {
    position: absolute;
    bottom: calc(100% + 4px);
    left: 0;
    z-index: 30;
    width: max-content;
    max-width: min(420px, calc(100vw - 40px));
    padding: 10px 14px;
    border-radius: 8px;
    background: #fff;
    color: rgb(24 24 24);
    font-size: 0.875rem;
    line-height: 1.4;
    text-align: left;
    box-shadow: 0 10px 25px #bababa;
    visibility: hidden;
    opacity: 0;
    /* Delayed hide, so the pointer can travel from the button to the panel. */
    transition:
        opacity 150ms ease-in-out,
        visibility 0s linear 150ms;
}

/* Invisible bridge over the gap between the panel and the label row. */
.info-tooltip__panel::before {
    content: "";
    position: absolute;
    top: 100%;
    right: 0;
    left: 0;
    height: 12px;
}

.info-tooltip.is-end .info-tooltip__panel {
    left: auto;
    right: 0;
}

.info-tooltip.is-open .info-tooltip__panel,
.info-tooltip__button:focus-visible + .info-tooltip__panel {
    visibility: visible;
    opacity: 1;
    transition-delay: 0s;
}

/* On wide screens there is room for the text on a single line. */
@media (min-width: 1280px) {
    .info-tooltip__panel {
        max-width: none;
        white-space: nowrap;
    }
}

/* Hover only on devices that really hover; touch uses the tap toggle.
   Hovering the panel itself keeps it open, so its text can be selected. */
@media (hover: hover) {
    .info-tooltip__button:hover + .info-tooltip__panel,
    .info-tooltip__panel:hover {
        visibility: visible;
        opacity: 1;
        transition-delay: 0s;
    }
}
</style>
