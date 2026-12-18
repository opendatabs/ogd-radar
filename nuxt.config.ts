import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    extends: [join(__dirname, "node_modules/bs-dashboard-base")],
    compatibilityDate: "2024-11-01",
    devtools: { enabled: true },
    app: {
        baseURL: "/ogd-radar/",
        head: {
            title: "OGD-Radar",
            htmlAttrs: {
                lang: "de",
            },
            meta: [
                { charset: "utf-8" },
                {
                    name: "viewport",
                    content: "width=device-width, initial-scale=1",
                },
            ],
        },
    },
    typescript: {
        typeCheck: false,
        strict: true,
    },
});
