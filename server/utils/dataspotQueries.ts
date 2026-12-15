/**
 * OGD radar listing: DRAFT + PUBLIC stereotype OGD datasets, excluding the
 * intern collection and all nested descendant collections.
 * `{intern_collection_uuid}` is substituted by executeQuery() after UUID validation.
 */
export const OGD_DATASETS_QUERY = `
WITH RECURSIVE intern_tree AS (
  SELECT c.id
  FROM collection_view c
  WHERE c.id = '{intern_collection_uuid}'

  UNION ALL

  SELECT child.id
  FROM collection_view child
  JOIN intern_tree parent ON child.parent_id = parent.id
),
ogd_props AS (
  SELECT
    cp.resource_id,
    MAX(CASE WHEN cp.name = 'odsDataportalLink' THEN cp.value END) AS ods_dataportal_link,
    MAX(CASE WHEN cp.name = 'publishingOrganization' THEN cp.value END) AS publishing_organization,
    MAX(CASE WHEN cp.name = 'publisher' THEN cp.value END) AS publisher
  FROM customproperties_view cp
  WHERE cp.name IN ('odsDataportalLink', 'publishingOrganization', 'publisher')
  GROUP BY cp.resource_id
)
SELECT
  d.id,
  d.label,
  d.description,
  d.public_state,
  props.ods_dataportal_link,
  props.publishing_organization,
  props.publisher
FROM dataset_view d
LEFT JOIN ogd_props props ON props.resource_id = d.id
WHERE d._type = 'Dataset'
  AND d.stereotype = 'OGD'
  AND d.public_state IN ('DRAFT', 'PUBLIC')
  AND (d.in_collection IS NULL OR d.in_collection NOT IN (SELECT id FROM intern_tree))
`;
