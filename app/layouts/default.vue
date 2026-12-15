<template>
    <div class="flex flex-col h-dvh overflow-hidden">
        <div class="shrink-0 border-b border-default">
            <NavigationBar
                :show-system-status="false"
                :show-language-select="false"
                :show-onboarding-restart="false"
            />
        </div>
        <div class="flex-1 min-h-0 overflow-y-auto overscroll-contain">
            <main class="w-full max-w-5xl mx-auto px-4 py-6">
                <slot />
            </main>
        </div>
        <div class="shrink-0 border-t border-default py-2 bg-default">
            <DataBsFooter size="sm">
                <template #center>
                    <div />
                </template>
                <template #right>
                    <div />
                </template>
            </DataBsFooter>
        </div>
    </div>
</template>
