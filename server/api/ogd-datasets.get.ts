import { consola } from "consola";
import type { OgdDataset, OgdDatasetsResponse } from "#shared/types/ogdDataset";
import {
    getInternCollectionUuid,
    OGD_DATASETS_QUERY,
} from "~~/server/utils/dataspotQueries";
import { executeQuery } from "~~/server/utils/dataspotQuery";
import {
    mapOgdDatasetRow,
    sortByLabel,
} from "~~/server/utils/ogdDatasetMapper";

export default defineEventHandler(async (): Promise<OgdDatasetsResponse> => {
    const rows = await executeQuery(OGD_DATASETS_QUERY, {
        intern_collection_uuid: getInternCollectionUuid(),
    });

    const draft: OgdDataset[] = [];
    const published: OgdDataset[] = [];

    for (const row of rows) {
        const dataset = mapOgdDatasetRow(row);
        if (dataset == null) {
            continue;
        }
        if (dataset.publicState === "DRAFT") {
            draft.push(dataset);
        } else {
            published.push(dataset);
        }
    }

    const response: OgdDatasetsResponse = {
        draft: sortByLabel(draft),
        published: sortByLabel(published),
    };

    consola.info(
        `Loaded OGD radar datasets: ${response.draft.length} draft, ${response.published.length} published`,
    );

    return response;
});
