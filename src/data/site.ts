/*
 * Site-wide constants. Everything that points outside this repository lives here,
 * so a moved URL is a one-line change.
 */

export const SITE_URL = 'https://meldframe.dev';

/** The Meldframe product repository (the app itself lives in app.meldframe.dev). */
export const REPO_URL = 'https://github.com/codecoradev/meldframe';

export const RELEASES_URL = `${REPO_URL}/releases`;
export const ROADMAP_URL = `${REPO_URL}/blob/develop/docs/roadmap.md`;
export const GLOSSARY_URL = `${REPO_URL}/blob/develop/GLOSSARY.md`;

export const QUICKSTART_URL = '/docs/quickstart/claude-code/';

/** Community invite. Empty until an invite exists; the footer then hides the link. */
export const DISCORD_URL: string = import.meta.env.PUBLIC_DISCORD_URL ?? '';

/** Form handler for the early-access form. Empty until one is configured;
 * the section then shows call-to-action buttons instead of a form that cannot submit. */
export const EARLY_ACCESS_ENDPOINT: string = import.meta.env.PUBLIC_EARLY_ACCESS_ENDPOINT ?? '';
