import type { OgdDatasetDescriptionResponse } from "#shared/types/ogdDataset";

export type DescriptionState = "idle" | "loading" | "loaded" | "error";

const cache = new Map<string, Promise<string>>();

function fetchDescription(id: string): Promise<string> {
    let request = cache.get(id);
    if (!request) {
        request = $fetch<OgdDatasetDescriptionResponse>(
            `/api/ogd-datasets/${id}/description`,
        ).then((response) => response.description);
        request.catch(() => cache.delete(id));
        cache.set(id, request);
    }
    return request;
}

/** Loads the description of a dataset once `load()` is called; requests are cached per dataset. */
export function useOgdDatasetDescription(id: string) {
    const description = ref("");
    const state = ref<DescriptionState>("idle");

    async function load() {
        if (state.value !== "idle") return;
        state.value = "loading";
        try {
            description.value = await fetchDescription(id);
            state.value = "loaded";
        } catch (error) {
            console.error(`Failed to load description for ${id}`, error);
            state.value = "error";
        }
    }

    return { description, state, load };
}
