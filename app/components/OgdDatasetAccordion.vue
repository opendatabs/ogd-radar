<script setup lang="ts">
import type { OgdDataset } from "#shared/types/ogdDataset";

const props = withDefaults(
    defineProps<{
        items: OgdDataset[];
        openAll?: boolean;
        idPrefix?: string;
    }>(),
    {
        openAll: false,
        idPrefix: "dataset",
    },
);

const accordionItems = computed(() =>
    props.items.map((item) => ({
        ...item,
        title: item.label || "—",
    })),
);

function asDataset(item: Record<string, unknown>): OgdDataset {
    return item as unknown as OgdDataset;
}
</script>

<template>
    <Accordion
        :items="accordionItems"
        :open-all="openAll"
        :id-prefix="idPrefix"
    >
        <template #item="{ item }">
            <OgdDatasetTable
                :key="asDataset(item).id"
                :dataset="asDataset(item)"
            />
        </template>
    </Accordion>
</template>
