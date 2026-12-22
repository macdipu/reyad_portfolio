/** Adds the base path, so files resolve on a domain root or a GitHub Pages subfolder. */
export const withBase = (path: string) =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
