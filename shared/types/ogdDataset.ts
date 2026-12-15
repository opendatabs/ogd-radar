export type OgdPublicState = "DRAFT" | "PUBLIC";

export interface OgdDataset {
    id: string;
    label: string;
    description: string;
    publicState: OgdPublicState;
    odsDataportalLink: string | null;
    publishingOrganization: string;
    publisher: string;
}

export interface OgdDatasetsResponse {
    draft: OgdDataset[];
    published: OgdDataset[];
}
