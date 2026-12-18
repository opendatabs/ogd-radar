import type { Ref } from "vue";
import type { OgdDataset, OgdPublicState } from "#shared/types/ogdDataset";

export type OgdStatus = "draft" | "published";

const DEFAULT_STATUS: OgdStatus = "draft";

const PUBLIC_STATE_BY_STATUS: Record<OgdStatus, OgdPublicState> = {
    draft: "DRAFT",
    published: "PUBLIC",
};

const UMLAUT_MAP: Record<string, string> = {
    ä: "ae",
    ö: "oe",
    ü: "ue",
    ß: "ss",
};

function normalize(text: string): string {
    let value = text.toLowerCase();
    for (const [char, replacement] of Object.entries(UMLAUT_MAP)) {
        value = value.replaceAll(char, replacement);
    }
    return value.normalize("NFD").replace(/\p{M}/gu, "").trim();
}

function haystack(dataset: OgdDataset): string {
    return normalize(
        [dataset.label, dataset.publishingOrganization, dataset.publisher].join(
            " ",
        ),
    );
}

function parseStatus(value: unknown): OgdStatus {
    return value === "published" ? "published" : DEFAULT_STATUS;
}

export function useOgdDatasetFilter(datasets: Ref<OgdDataset[]>) {
    const route = useRoute();
    const router = useRouter();

    const query = ref<string>(
        typeof route.query.q === "string" ? route.query.q : "",
    );
    const organization = ref<string>(
        typeof route.query.org === "string" ? route.query.org : "",
    );
    const publisher = ref<string>(
        typeof route.query.pub === "string" ? route.query.pub : "",
    );
    const status = ref<OgdStatus>(parseStatus(route.query.status));

    watch(organization, () => {
        publisher.value = "";
    });

    watch([query, organization, publisher, status], ([q, org, pub, s]) => {
        router.replace({
            query: {
                ...(q ? { q } : {}),
                ...(org ? { org } : {}),
                ...(pub ? { pub } : {}),
                ...(s !== DEFAULT_STATUS ? { status: s } : {}),
            },
        });
    });

    const indexed = computed(() =>
        datasets.value.map((dataset) => ({ dataset, hay: haystack(dataset) })),
    );

    const matching = computed<OgdDataset[]>(() => {
        const terms = normalize(query.value).split(/\s+/).filter(Boolean);

        return indexed.value
            .filter(({ dataset, hay }) => {
                if (
                    organization.value &&
                    organizationOf(dataset) !== organization.value
                )
                    return false;
                if (publisher.value && publisherOf(dataset) !== publisher.value)
                    return false;

                return terms.every((term) => hay.includes(term));
            })
            .map(({ dataset }) => dataset);
    });

    const countByStatus = computed<Record<OgdStatus, number>>(() => {
        const counts: Record<OgdStatus, number> = { draft: 0, published: 0 };
        for (const dataset of matching.value) {
            if (dataset.publicState === "DRAFT") counts.draft += 1;
            else counts.published += 1;
        }
        return counts;
    });

    const filtered = computed<OgdDataset[]>(() =>
        matching.value.filter(
            (dataset) =>
                dataset.publicState === PUBLIC_STATE_BY_STATUS[status.value],
        ),
    );

    return {
        query,
        organization,
        publisher,
        status,
        filtered,
        countByStatus,
    };
}
