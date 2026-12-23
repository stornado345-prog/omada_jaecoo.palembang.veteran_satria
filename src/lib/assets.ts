export function withBasePath(path: string): string {
  if (!path || !path.startsWith('/')) {
    return path;
  }

  if (/^(https?:)?\/\//i.test(path)) {
    return path;
  }

  const base = import.meta.env.BASE_URL || '/';
  return `${base}${path.replace(/^\/+/, '')}`;
}
