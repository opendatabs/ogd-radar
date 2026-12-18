<script setup lang="ts">
import IconSymbolCaret from "@kanton-basel-stadt/designsystem/icons/symbol/caret";
import type { OgdDataset } from "#shared/types/ogdDataset";

const { datasets, status, error, refresh, organizationOptions, publishersFor } =
    useOgdDatasets();
const {
    query,
    organization,
    publisher,
    status: publicStatus,
    filtered,
    countByStatus,
} = useOgdDatasetFilter(datasets);

const publisherOptions = computed(() =>
    publishersFor(organization.value || null),
);

const hasQuery = computed(() => query.value.trim().length > 0);

const countLabel = computed(() =>
    filtered.value.length === 1
        ? "1 Datensatz"
        : `${filtered.value.length} Datensätze`,
);

interface PublisherGroup {
    name: string;
    items: OgdDataset[];
}

interface OrganizationGroup {
    name: string;
    publishers: PublisherGroup[];
}

const orgGroups = computed<OrganizationGroup[]>(() => {
    const result: OrganizationGroup[] = [];

    for (const dataset of filtered.value) {
        const orgName = organizationOf(dataset);
        let org = result[result.length - 1];
        if (!org || org.name !== orgName) {
            org = { name: orgName, publishers: [] };
            result.push(org);
        }

        const pubName = publisherOf(dataset);
        let pub = org.publishers[org.publishers.length - 1];
        if (!pub || pub.name !== pubName) {
            pub = { name: pubName, items: [] };
            org.publishers.push(pub);
        }
        pub.items.push(dataset);
    }

    return result;
});

function accordionPrefix(orgName: string, pubName: string) {
    return `dataset-${slugify(orgName)}-${slugify(pubName)}`;
}

const datasetListRef = ref<HTMLElement | null>(null);
let stickyPushRaf = 0;

function nextFollowingTop(header: HTMLElement, candidates: HTMLElement[]) {
    for (const candidate of candidates) {
        if (
            header.compareDocumentPosition(candidate) &
            Node.DOCUMENT_POSITION_FOLLOWING
        ) {
            return candidate.getBoundingClientRect().top;
        }
    }
    return Number.POSITIVE_INFINITY;
}

interface StickyHeader {
    el: HTMLElement;
    stickyTop: number;
}

function applyStickyPush(
    headers: StickyHeader[],
    extraPushers: HTMLElement[] = [],
) {
    for (const { el } of headers) {
        el.style.transform = "none";
    }

    const measured = headers.map(({ el, stickyTop }) => ({
        el,
        stickyTop,
        height: el.offsetHeight,
        top: el.getBoundingClientRect().top,
    }));

    measured.forEach(({ el, stickyTop, height }, index) => {
        const nextSameTop =
            measured[index + 1]?.top ?? Number.POSITIVE_INFINITY;
        const nextExtraTop = nextFollowingTop(el, extraPushers);
        const nextTop = Math.min(nextSameTop, nextExtraTop);

        if (!Number.isFinite(nextTop)) {
            el.style.transform = "";
            return;
        }

        const push = Math.min(0, nextTop - stickyTop - height);
        el.style.transform = push < 0 ? `translateY(${push}px)` : "";
    });
}

function syncStickyPush() {
    const list = datasetListRef.value;
    if (!list) return;

    const orgHeaders: StickyHeader[] = [];
    const pubHeaders: StickyHeader[] = [];

    let currentOrgHeight = 0;
    for (const el of list.querySelectorAll<HTMLElement>(
        ".org-heading, .pub-heading",
    )) {
        if (el.classList.contains("org-heading")) {
            orgHeaders.push({ el, stickyTop: 0 });
            currentOrgHeight = el.offsetHeight;
            continue;
        }
        const stickyTop = currentOrgHeight - 2;
        el.style.top = `${stickyTop}px`;
        pubHeaders.push({ el, stickyTop });
    }

    applyStickyPush(orgHeaders);
    applyStickyPush(
        pubHeaders,
        orgHeaders.map(({ el }) => el),
    );
}

function scheduleStickyPush() {
    if (stickyPushRaf) return;
    stickyPushRaf = window.requestAnimationFrame(() => {
        stickyPushRaf = 0;
        syncStickyPush();
    });
}

onMounted(() => {
    window.addEventListener("scroll", scheduleStickyPush, { passive: true });
    window.addEventListener("resize", scheduleStickyPush);
    scheduleStickyPush();
});

onBeforeUnmount(() => {
    window.removeEventListener("scroll", scheduleStickyPush);
    window.removeEventListener("resize", scheduleStickyPush);
    if (stickyPushRaf) {
        window.cancelAnimationFrame(stickyPushRaf);
        stickyPushRaf = 0;
    }
});

watch(orgGroups, async () => {
    await nextTick();
    scheduleStickyPush();
});
</script>

<template>
    <div>
        <h1 class="header-title text-primary-600 hyphens-auto text-balance">
            OGD-Radar
        </h1>
        <p class="lead mt-30 hyphens-auto lg:hyphens-none text-pretty">
            Hier finden Sie eine Übersicht über (noch) nicht publizierte und
            publizierte Open Government Data (OGD) des Kantons Basel-Stadt.
            Nicht publizierte Datensätze können sich in unterschiedlichen
            Bearbeitungsständen befinden. Sie werden erst publiziert, wenn
            uns eine unterzeichnete Einverständniserklärung des Herausgebers
            vorliegt.
        </p>

        <SearchFilterBar
            v-model:query="query"
            v-model:organization="organization"
            v-model:publisher="publisher"
            v-model:status="publicStatus"
            :organization-options="organizationOptions"
            :publisher-options="publisherOptions"
            :counts="countByStatus"
            class="mt-20 lg:mt-30"
        />

        <div v-if="status === 'pending'" class="mt-30 text-gray-500" role="status">
            Datensätze werden geladen …
        </div>

        <div v-else-if="error" class="load-error mt-30" role="alert">
            <p class="font-bold">Die Datensätze konnten nicht geladen werden.</p>
            <p class="mt-10">
                Bitte versuchen Sie es später erneut oder melden Sie das Problem
                an
                <a href="mailto:opendata@bs.ch" class="link">opendata@bs.ch</a>.
            </p>
            <button
                type="button"
                class="button is-strong mt-20"
                @click="refresh()"
            >
                Erneut versuchen
            </button>
        </div>

        <template v-else>
            <p class="result-count">
                <strong>{{ countLabel }}</strong>
            </p>

            <div v-if="filtered.length === 0" class="text-gray-600">
                Keine Datensätze gefunden. Bitte passen Sie Ihre Suche oder die
                Filter an.
            </div>

            <div v-else ref="datasetListRef" class="dataset-list">
                <template v-for="org in orgGroups" :key="org.name">
                    <h2 class="org-heading text-green-500">
                        {{ org.name }}
                    </h2>

                    <template v-for="pub in org.publishers" :key="pub.name">
                        <div class="pub-heading text-green-500">
                            <span class="breadcrumb-sep" aria-hidden="true">
                                <component
                                    :is="IconSymbolCaret"
                                    class="breadcrumb-caret"
                                />
                                <component
                                    :is="IconSymbolCaret"
                                    class="breadcrumb-caret breadcrumb-caret--nested"
                                />
                            </span>
                            <span>{{ pub.name }}</span>
                        </div>
                        <div class="pub-block">
                            <OgdDatasetAccordion
                                :items="pub.items"
                                :open-all="hasQuery"
                                :id-prefix="accordionPrefix(org.name, pub.name)"
                            />
                        </div>
                    </template>
                </template>

                <ScrollJumpButtons />
            </div>
        </template>

        <section class="contact">
            <h2 class="contact-heading text-primary-600">Kontakt</h2>
            <p class="mt-10">
                Fragen zum OGD-Radar oder zu den Datensätzen:
                <a href="mailto:opendata@bs.ch" class="link">opendata@bs.ch</a>
            </p>
        </section>
    </div>
</template>

<style scoped>
.result-count {
    margin-top: 30px;
    margin-bottom: 20px;
    font-size: 1.125rem;
}

.load-error {
    padding: 20px;
    border-left: 4px solid #32834a;
    background-color: #f2f7f3;
}

.contact-heading,
.org-heading,
.pub-heading {
    font-size: 1.125rem;
}

.org-heading,
.pub-heading {
    margin: 0 -12px;
    font-weight: 700;
    line-height: 1.35;
    background-color: #fff;
    box-shadow:
        -12px 0 0 #fff,
        12px 0 0 #fff;
    will-change: transform;
}

.org-heading {
    position: sticky;
    top: 0;
    z-index: 3;
    padding: 12px 12px 2px;
}

.pub-heading {
    position: sticky;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px 4px;
    margin-top: -2px;
    margin-bottom: 12px;
    box-shadow:
        -12px 0 0 #fff,
        12px 0 0 #fff,
        0 -2px 0 #fff;
}

.pub-block + .org-heading {
    margin-top: 40px;
}

.pub-block + .pub-heading {
    margin-top: 24px;
}

.breadcrumb-sep {
    position: relative;
    flex-shrink: 0;
    display: block;
    width: 1.05em;
    height: 0.7em;
}

.breadcrumb-caret {
    position: absolute;
    top: 50%;
    left: 0;
    width: 0.72em;
    height: 0.48em;
    transform: translateY(-50%) rotate(-90deg);
}

.breadcrumb-caret--nested {
    left: 0.34em;
}

.contact {
    margin-top: 50px;
    padding-top: 30px;
    border-top: 1px solid #e5e5e5;
}

.contact-heading {
    font-weight: 700;
}

@media (min-width: 768px) {
    .contact-heading,
    .org-heading,
    .pub-heading {
        font-size: 1.25rem;
    }
}
</style>
