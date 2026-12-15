<script setup lang="ts">
import { withBase } from "ufo";

const baseURL = useRuntimeConfig().app.baseURL;

useHead({
    link: [
        {
            rel: "icon",
            type: "image/png",
            href: withBase("/icons/favicon.png", baseURL),
        },
    ],
});
</script>

<template>
    <UApp>
        <NuxtLayout>
            <NuxtPage />
        </NuxtLayout>
    </UApp>
</template>
