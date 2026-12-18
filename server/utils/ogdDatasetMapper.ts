import type { OgdDataset, OgdPublicState } from "#shared/types/ogdDataset";
import type { QueryRow } from "~~/server/utils/dataspotQuery";

/**
 * Strip leading/trailing quotes from Query API custom-property values
 * (e.g. '"https://…"' → 'https://…').
 */
export function stripQuotes(value: string | null | undefined): string | null {
    if (value == null) {
        return null;
    }
    const trimmed = value.trim();
    if (
        (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
        (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
        return trimmed.slice(1, -1);
    }
    return trimmed;
}

function asString(value: unknown): string {
    if (typeof value === "string") {
        return value;
    }
    if (value == null) {
        return "";
    }
    return String(value);
}

function normalizeLink(raw: unknown): string | null {
    const stripped = stripQuotes(
        typeof raw === "string" ? raw : raw == null ? null : String(raw),
    );
    if (stripped == null) {
        return null;
    }
    const trimmed = stripped.trim();
    return trimmed.length > 0 ? trimmed : null;
}

function normalizePublicState(raw: unknown): OgdPublicState | null {
    const value = asString(raw).trim().toUpperCase();
    if (value === "DRAFT" || value === "PUBLIC") {
        return value;
    }
    return null;
}

export function mapOgdDatasetRow(row: QueryRow): OgdDataset | null {
    const id = asString(row.id).trim();
    const publicState = normalizePublicState(row.public_state);
    if (!id || publicState == null) {
        return null;
    }

    return {
        id,
        label: asString(row.label)
            .replace(/ \(OGD\)/g, "")
            .trim(),
        publicState,
        odsDataportalLink: normalizeLink(row.ods_dataportal_link),
        publishingOrganization:
            stripQuotes(asString(row.publishing_organization)) ?? "",
        publisher: stripQuotes(asString(row.publisher)) ?? "",
    };
}

export function mapOgdDatasetDescriptionRow(row: QueryRow): string {
    return asString(row.description).trim();
}

export function sortByLabel(datasets: OgdDataset[]): OgdDataset[] {
    return [...datasets].sort((a, b) =>
        a.label.localeCompare(b.label, "de", { sensitivity: "base" }),
    );
}
