<script setup lang="ts">
import type { OgdDatasetsResponse } from "#shared/types/ogdDataset";

const { data, pending, error, refresh } = await useAsyncData(
    "ogd-datasets",
    () => $fetch<OgdDatasetsResponse>("/api/ogd-datasets"),
);

const draft = computed(() => data.value?.draft ?? []);
const published = computed(() => data.value?.published ?? []);
</script>

<template>
    <div class="space-y-10">
        <header class="space-y-3">
            <h1 class="text-3xl font-semibold text-highlighted">OGD-Radar</h1>
            <p class="text-muted max-w-3xl">
                Übersicht der OGD-Datensätze im Datenkatalog: Datensätze in
                Erarbeitung und bereits publizierte Datensätze. Interne
                Datensätze werden nicht angezeigt.
            </p>
        </header>

        <div
            v-if="pending"
            class="text-muted"
            role="status"
        >
            Datensätze werden geladen …
        </div>

        <div
            v-else-if="error"
            class="space-y-3 rounded-md border border-error/30 bg-error/5 p-4"
            role="alert"
        >
            <p class="font-medium text-highlighted">
                Die Datensätze konnten nicht geladen werden.
            </p>
            <p class="text-sm text-muted">
                Bitte versuchen Sie es später erneut oder melden Sie das Problem
                an
                <a
                    href="mailto:opendata@bs.ch"
                    class="text-primary hover:underline"
                >
                    opendata@bs.ch
                </a>.
            </p>
            <UButton color="primary" variant="soft" @click="refresh()">
                Erneut versuchen
            </UButton>
        </div>

        <template v-else>
            <OgdDatasetList
                title="In Erarbeitung"
                empty-text="Derzeit keine Datensätze in Erarbeitung."
                :datasets="draft"
            />

            <OgdDatasetList
                title="Publiziert"
                empty-text="Derzeit keine publizierten Datensätze."
                :datasets="published"
            />
        </template>

        <section class="space-y-2 border-t border-default pt-8">
            <h2 class="text-xl font-semibold text-highlighted">Kontakt</h2>
            <p class="text-muted">
                Fragen zum OGD-Radar oder zu den Datensätzen:
                <a
                    href="mailto:opendata@bs.ch"
                    class="text-primary hover:underline"
                >
                    opendata@bs.ch
                </a>
            </p>
        </section>
    </div>
</template>
