<script setup lang="ts">
import type { OgdDataset } from "#shared/types/ogdDataset";

const MISSING_LINK_LABEL = "(noch keine URL)";

const props = defineProps<{
    dataset: OgdDataset;
}>();

const {
    description,
    state: descriptionState,
    load: loadDescription,
} = useOgdDatasetDescription(props.dataset.id);

const root = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | null = null;

onMounted(() => {
    observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            loadDescription();
        }
    });
    if (root.value) observer.observe(root.value);
});

onBeforeUnmount(() => {
    observer?.disconnect();
});

const columns = [
    { key: "label", label: "", thClass: "sr-only", tdClass: "w-1/4" },
    { key: "value", label: "", thClass: "sr-only" },
];

const rows = computed(() => [
    { label: "Bezeichnung", value: props.dataset.label || "—" },
    { label: "Beschreibung", value: description.value },
    { label: "Link", value: props.dataset.odsDataportalLink },
    {
        label: "Publizierende Organisation",
        value: props.dataset.publishingOrganization || "—",
    },
    { label: "Herausgeber", value: props.dataset.publisher || "—" },
]);
</script>

<template>
    <div ref="root" class="dataset-table">
        <Table
            :columns="columns"
            :rows="rows"
            :mobile="true"
            table-class="mb-20"
        >
            <template #cell-label="{ value }">
                <strong>{{ value }}</strong>
            </template>
            <template #cell-value="{ row }">
                <template v-if="row.label === 'Beschreibung'">
                    <span
                        v-if="descriptionState === 'error'"
                        class="text-gray-600"
                    >
                        Beschreibung konnte nicht geladen werden.
                    </span>
                    <span
                        v-else-if="descriptionState !== 'loaded'"
                        class="text-gray-600"
                    >
                        Beschreibung wird geladen …
                    </span>
                    <div
                        v-else-if="row.value"
                        class="dataset-description"
                        v-html="row.value"
                    />
                    <template v-else>—</template>
                </template>
                <template v-else-if="row.label === 'Link'">
                    <a
                        v-if="row.value"
                        :href="row.value"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="link dataset-link"
                    >
                        {{ row.value.replace(/^https?:\/\//, "") }}
                    </a>
                    <span v-else class="text-gray-600">
                        {{ MISSING_LINK_LABEL }}
                    </span>
                </template>
                <template v-else>
                    {{ row.value }}
                </template>
            </template>
        </Table>
    </div>
</template>

<style scoped>
.dataset-link {
    text-decoration: underline;
    overflow-wrap: anywhere;
}

.dataset-description {
    overflow-wrap: anywhere;
}

.dataset-description :deep(a) {
    text-decoration: underline;
}

.dataset-description :deep(p + p) {
    margin-top: 6px;
}

/* Override the design system .table: no horizontal rules anywhere
   (top, between rows, or bottom) on both desktop and mobile. */
.dataset-table :deep(.table),
.dataset-table :deep(.table thead),
.dataset-table :deep(.table tbody),
.dataset-table :deep(.table tr),
.dataset-table :deep(.table th),
.dataset-table :deep(.table td) {
    border: 0 !important;
}

@media (max-width: 767px) {
    /* The DS pseudo-label is unused here (the label is its own column). */
    .dataset-table :deep(.table.has-mobile-style td[data-head-label])::before {
        content: none !important;
        display: none !important;
    }

    .dataset-table :deep(.table.has-mobile-style td.table__col--label) {
        width: 100% !important;
        padding: 0 0 2px !important;
    }

    .dataset-table :deep(.table.has-mobile-style td.table__col--value) {
        padding: 0 0 18px !important;
    }

    .dataset-table
        :deep(.table.has-mobile-style tbody tr:last-child td.table__col--value) {
        padding-bottom: 0 !important;
    }
}
</style>
