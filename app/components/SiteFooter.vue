<script setup lang="ts">
import { withBase } from "ufo";

const { dashboard } = useAppConfig();
const githubIconSrc = withBase(
    "/icons/github-mark.svg",
    useRuntimeConfig().app.baseURL,
);

const contactLinks = computed(() => dashboard.footer.contactLinks);
const metaLinks = computed(() => dashboard.footer.metaLinks);
const copyrightYear = computed(() => dashboard.footer.copyrightYear);
</script>

<template>
    <hr style="height: 4px; border: none; background-color: #32834a" />
    <footer class="footer print:hidden">
        <h1 class="sr-only">Fusszeile</h1>
        <div class="footer-container container">
            <nav
                v-if="contactLinks.length"
                aria-label="Kontakt & Datenquellen"
            >
                <ul class="links list-none m-0 p-0 gap-5">
                    <li
                        v-for="link in contactLinks"
                        :key="`${link.href}-${link.label}`"
                    >
                        <a
                            class="button is-sm"
                            :class="link.showGithubIcon ? 'group' : 'is-link'"
                            :href="link.href"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {{ link.label }}
                            <img
                                v-if="link.showGithubIcon"
                                :src="githubIconSrc"
                                alt=""
                                aria-hidden="true"
                                style="width: 16px; height: 16px"
                                class="github-icon transition-all group-hover:brightness-0 group-hover:invert group-hover:animate-jump-scale"
                            />
                        </a>
                    </li>
                </ul>
            </nav>
            <nav v-if="metaLinks.length" aria-label="Metadatenmenü">
                <ul class="links links--spaced">
                    <li
                        v-for="link in metaLinks"
                        :key="`${link.href}-${link.label}`"
                    >
                        <a
                            class="link link--tall"
                            :href="link.href"
                            target="_blank"
                        >{{ link.label }}</a>
                    </li>
                </ul>
            </nav>
            <div class="footer-copyright">
                &copy; {{ copyrightYear }} Basel-Stadt
            </div>
        </div>
    </footer>
</template>
