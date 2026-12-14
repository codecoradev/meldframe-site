import tokensCss from '../styles/tokens.css?raw';

const DECLARATION = /(--[a-z0-9-]+)\s*:\s*([^;]+);/g;

/**
 * The custom properties declared in `src/styles/tokens.css`, flattened.
 * Lets build-time code (OG image, hero swatch labels) read token values
 * without a second copy of them.
 */
export const tokens: Readonly<Record<string, string>> = Object.freeze(
  Object.fromEntries(
    [...tokensCss.matchAll(DECLARATION)].map(([, name, value]) => [
      name,
      value.trim().replace(/\s+/g, ' '),
    ])
  )
);

export const token = (name: string): string => {
  const value = tokens[name];
  if (value === undefined) {
    throw new Error(`Token ${name} is not declared in src/styles/tokens.css`);
  }
  return value;
};
