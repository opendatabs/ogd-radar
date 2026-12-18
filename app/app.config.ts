export default defineAppConfig({
    dashboard: {
        showNavBar: false,
        logoHref: "https://www.bs.ch",
        aboutLink: "https://www.bs.ch/daten/databs/dcc",
        aboutLabel: "Über uns",
        footer: {
            contactLinks: [
                {
                    href: "https://www.bs.ch/daten/databs/dcc",
                    label: "DCC Data Competence Center",
                },
                { href: "https://data.bs.ch", label: "Datenportal" },
                {
                    href: "https://github.com/opendatabs/ogd-radar",
                    label: "Code auf Github",
                    showGithubIcon: true,
                },
            ],
            metaLinks: [
                { href: "https://www.bs.ch/", label: "Startseite" },
                {
                    href: "https://www.bs.ch/datenschutzerklaerung",
                    label: "Datenschutz",
                },
            ],
            copyrightYear: new Date().getFullYear(),
        },
    },
});
