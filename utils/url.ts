export const decodePathAnchor = (path: string): string | null => {
  const separator = path.indexOf('#');
  if (separator < 0 || separator === path.length - 1) return null;
  try {
    return decodeURIComponent(path.slice(separator + 1));
  } catch {
    return null;
  }
};
