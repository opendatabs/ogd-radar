<script setup lang="ts">
import type { OgdStatus } from "~/composables/useOgdDatasetFilter";

const status = defineModel<OgdStatus>({ required: true });

defineProps<{
    counts: Record<OgdStatus, number>;
}>();

const OPTIONS: { value: OgdStatus; label: string }[] = [
    { value: "draft", label: "Nicht publiziert" },
    { value: "published", label: "Publiziert" },
];

const name = `status-${useId()}`;
</script>

<template>
    <div
        class="status-toggle"
        :class="{ 'status-toggle--second': status === 'published' }"
        role="radiogroup"
        aria-label="Status"
    >
        <span class="status-toggle__thumb" aria-hidden="true" />
        <label
            v-for="option in OPTIONS"
            :key="option.value"
            class="status-toggle__option"
            :class="{ 'is-active': status === option.value }"
        >
            <input
                v-model="status"
                type="radio"
                class="status-toggle__input"
                :name="name"
                :value="option.value"
            />
            <span class="status-toggle__text">
                {{ option.label }} ({{ counts[option.value] }})
            </span>
        </label>
    </div>
</template>

<style scoped>
.status-toggle {
    position: relative;
    display: inline-grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 4px;
    background: #fff;
    border: 1px solid #1e4557;
    border-radius: 9999px;
}

.status-toggle__thumb {
    position: absolute;
    top: 4px;
    bottom: 4px;
    left: 4px;
    width: calc(50% - 4px);
    background-color: #1e4557;
    border-radius: 9999px;
    transition: transform 200ms ease-in-out;
}

.status-toggle--second .status-toggle__thumb {
    transform: translateX(100%);
}

.status-toggle__option {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 40px;
    padding: 0 20px;
    border-radius: 9999px;
    font-weight: 700;
    color: #1e4557;
    white-space: nowrap;
    cursor: pointer;
    transition: color 200ms ease-in-out;
}

.status-toggle__option.is-active {
    color: #fff;
}

.status-toggle__option:not(.is-active):hover {
    color: #9156b4;
}

.status-toggle__input {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    border: 0;
}

.status-toggle__option:has(.status-toggle__input:focus-visible) {
    outline: 2px solid #a56cc9;
    outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
    .status-toggle__thumb,
    .status-toggle__option {
        transition: none;
    }
}

@media (max-width: 767px) {
    .status-toggle {
        display: grid;
        width: 100%;
    }

    .status-toggle__option {
        padding: 0 12px;
    }
}
</style>
