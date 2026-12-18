const UMLAUT_MAP: Record<string, string> = {
    ä: "ae",
    ö: "oe",
    ü: "ue",
    Ä: "Ae",
    Ö: "Oe",
    Ü: "Ue",
    ß: "ss",
};

export function slugify(text: string): string {
    let slug = text;
    for (const [char, replacement] of Object.entries(UMLAUT_MAP)) {
        slug = slug.replaceAll(char, replacement);
    }
    return slug
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}
