import { DEFAULT_INTERN_COLLECTION_UUID } from "#shared/dataspot";

export function getInternCollectionUuid(): string {
    return (
        process.env.DATASPOT_INTERN_COLLECTION_UUID?.trim() ||
        DEFAULT_INTERN_COLLECTION_UUID
    );
}

const INTERN_TREE_CTE = `
intern_tree AS (
  SELECT c.id
  FROM collection_view c
  WHERE c.id = '{intern_collection_uuid}'

  UNION ALL

  SELECT child.id
  FROM collection_view child
  JOIN intern_tree parent ON child.parent_id = parent.id
)`;

const OGD_DATASET_FILTER = `
  d._type = 'Dataset'
  AND d.stereotype = 'OGD'
  AND d.public_state IN ('DRAFT', 'PUBLIC')
  AND (d.in_collection IS NULL OR d.in_collection NOT IN (SELECT id FROM intern_tree))`;

/**
 * OGD radar listing: DRAFT + PUBLIC stereotype OGD datasets, excluding the
 * intern collection and all nested descendant collections. Descriptions are
 * loaded separately per dataset (OGD_DATASET_DESCRIPTION_QUERY).
 * Custom properties are looked up per dataset; aggregating the whole
 * customproperties_view and joining it is ~100x slower.
 * `{intern_collection_uuid}` is substituted by executeQuery() after UUID validation.
 */
export const OGD_DATASETS_QUERY = `
WITH RECURSIVE ${INTERN_TREE_CTE}
SELECT
  d.id,
  d.label,
  d.public_state,
  (SELECT MAX(cp.value) FROM customproperties_view cp
   WHERE cp.resource_id = d.id AND cp.name = 'odsDataportalLink') AS ods_dataportal_link,
  (SELECT MAX(cp.value) FROM customproperties_view cp
   WHERE cp.resource_id = d.id AND cp.name = 'publishingOrganization') AS publishing_organization,
  (SELECT MAX(cp.value) FROM customproperties_view cp
   WHERE cp.resource_id = d.id AND cp.name = 'publisher') AS publisher
FROM dataset_view d
WHERE ${OGD_DATASET_FILTER}
`;

/**
 * Description of a single dataset, restricted to the same datasets as
 * OGD_DATASETS_QUERY. `{dataset_id}` and `{intern_collection_uuid}` are
 * substituted by executeQuery() after UUID validation.
 */
export const OGD_DATASET_DESCRIPTION_QUERY = `
WITH RECURSIVE ${INTERN_TREE_CTE}
SELECT d.description
FROM dataset_view d
WHERE d.id = '{dataset_id}'
  AND ${OGD_DATASET_FILTER}
`;
