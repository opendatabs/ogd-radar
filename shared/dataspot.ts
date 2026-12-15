export const DATASPOT_BASE_URL = "https://datenkatalog.bs.ch";
export const DATASPOT_DATABASE = "prod";

/** Prod UUID of collection "OGD-Datensätze aus Huwise (intern)". */
export const DEFAULT_INTERN_COLLECTION_UUID =
    "1e9f0cf8-fd72-4a87-9209-7cf3b2ec6cd4";

export type DataspotErrorCode =
    | "DATASPOT_AUTH_FAILED"
    | "DATASPOT_TIMEOUT"
    | "DATASPOT_QUERY_FAILED";
