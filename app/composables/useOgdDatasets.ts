import type { OgdDataset, OgdDatasetsResponse } from "#shared/types/ogdDataset";

export const NO_ORGANIZATION = "(Ohne publizierende Organisation)";
export const NO_PUBLISHER = "(Ohne Herausgeber)";

export function organizationOf(dataset: OgdDataset): string {
    return dataset.publishingOrganization || NO_ORGANIZATION;
}

export function publisherOf(dataset: OgdDataset): string {
    return dataset.publisher || NO_PUBLISHER;
}

function compareGroupNames(a: string, b: string, missing: string): number {
    if (a === b) return 0;
    if (a === missing) return 1;
    if (b === missing) return -1;
    return a.localeCompare(b, "de");
}

export function useOgdDatasets() {
    const {
        data: rawData,
        status,
        error,
        refresh,
    } = useFetch<OgdDatasetsResponse>("/api/ogd-datasets");

    const datasets = computed<OgdDataset[]>(() => {
        if (!rawData.value) return [];

        return [...rawData.value.draft, ...rawData.value.published].sort(
            (a, b) => {
                const orgDiff = compareGroupNames(
                    organizationOf(a),
                    organizationOf(b),
                    NO_ORGANIZATION,
                );
                if (orgDiff !== 0) return orgDiff;

                const pubDiff = compareGroupNames(
                    publisherOf(a),
                    publisherOf(b),
                    NO_PUBLISHER,
                );
                if (pubDiff !== 0) return pubDiff;

                return a.label.localeCompare(b.label, "de");
            },
        );
    });

    const organizationOptions = computed<string[]>(() => {
        const seen = new Set<string>();
        for (const dataset of datasets.value) {
            seen.add(organizationOf(dataset));
        }
        return [...seen].sort((a, b) =>
            compareGroupNames(a, b, NO_ORGANIZATION),
        );
    });

    function publishersFor(organization: string | null): string[] {
        const seen = new Set<string>();
        for (const dataset of datasets.value) {
            if (organization && organizationOf(dataset) !== organization)
                continue;
            seen.add(publisherOf(dataset));
        }
        return [...seen].sort((a, b) => compareGroupNames(a, b, NO_PUBLISHER));
    }

    return {
        datasets,
        status,
        error,
        refresh,
        organizationOptions,
        publishersFor,
    };
}
