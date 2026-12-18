import { consola } from "consola";
import type { OgdDatasetDescriptionResponse } from "#shared/types/ogdDataset";
import {
    getInternCollectionUuid,
    OGD_DATASET_DESCRIPTION_QUERY,
} from "~~/server/utils/dataspotQueries";
import { executeQuery } from "~~/server/utils/dataspotQuery";
import { mapOgdDatasetDescriptionRow } from "~~/server/utils/ogdDatasetMapper";

export default defineEventHandler(
    async (event): Promise<OgdDatasetDescriptionResponse> => {
        const id = getRouterParam(event, "id") ?? "";

        const rows = await executeQuery(OGD_DATASET_DESCRIPTION_QUERY, {
            dataset_id: id,
            intern_collection_uuid: getInternCollectionUuid(),
        });

        const row = rows[0];
        if (!row) {
            consola.error(`OGD dataset ${id} not found for description`);
            throw createError({
                statusCode: 404,
                statusMessage: "Not Found",
            });
        }

        consola.debug(`Loaded description for OGD dataset ${id}`);
        return { description: mapOgdDatasetDescriptionRow(row) };
    },
);
