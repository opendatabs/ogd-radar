<script setup lang="ts">
import type { OgdDataset } from "#shared/types/ogdDataset";

const MISSING_LINK_LABEL = "(noch keine URL)";

defineProps<{
    title: string;
    emptyText: string;
    datasets: OgdDataset[];
}>();
</script>

<template>
    <section class="space-y-4">
        <h2 class="text-xl font-semibold text-highlighted">
            {{ title }}
            <span class="text-muted font-normal text-base">
                ({{ datasets.length }})
            </span>
        </h2>

        <p v-if="datasets.length === 0" class="text-muted">
            {{ emptyText }}
        </p>

        <ul v-else class="space-y-6 list-none p-0 m-0">
            <li
                v-for="dataset in datasets"
                :key="dataset.id"
                class="border-b border-default pb-6 last:border-b-0 last:pb-0"
            >
                <h3 class="text-lg font-medium text-highlighted">
                    <a
                        v-if="dataset.odsDataportalLink"
                        :href="dataset.odsDataportalLink"
                        class="text-primary hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {{ dataset.label || "—" }}
                    </a>
                    <span v-else>
                        {{ dataset.label || "—" }}
                    </span>
                </h3>

                <dl
                    class="mt-2 grid gap-2 text-sm sm:grid-cols-[10rem_1fr] sm:gap-x-4"
                >
                    <dt class="text-muted font-medium">Link</dt>
                    <dd class="min-w-0 break-words">
                        <a
                            v-if="dataset.odsDataportalLink"
                            :href="dataset.odsDataportalLink"
                            class="text-primary hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {{ dataset.odsDataportalLink }}
                        </a>
                        <span v-else class="text-muted">
                            {{ MISSING_LINK_LABEL }}
                        </span>
                    </dd>

                    <dt class="text-muted font-medium">Beschreibung</dt>
                    <dd
                        v-if="dataset.description"
                        class="min-w-0 break-words [&_a]:text-primary [&_a]:hover:underline"
                        v-html="dataset.description"
                    />
                    <dd v-else class="min-w-0 break-words">—</dd>

                    <dt class="text-muted font-medium">Departement</dt>
                    <dd class="min-w-0 break-words">
                        {{ dataset.publishingOrganization || "—" }}
                    </dd>

                    <dt class="text-muted font-medium">Dienststelle</dt>
                    <dd class="min-w-0 break-words">
                        {{ dataset.publisher || "—" }}
                    </dd>
                </dl>
            </li>
        </ul>
    </section>
</template>
