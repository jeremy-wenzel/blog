export type ArchiveEntry = { tags: string[]; text: string };
export const PAGE_SIZE = 10;

export function filterArchive<T extends ArchiveEntry>(entries: T[], query: string, tag: string): T[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter(entry => (!tag || entry.tags.includes(tag)) &&
    terms.every(term => entry.text.toLowerCase().includes(term)));
}

export function paginateArchive<T>(entries: T[], requestedPage: number, pageSize = PAGE_SIZE) {
  const pageCount = Math.max(1, Math.ceil(entries.length / pageSize));
  const page = Math.min(pageCount, Math.max(1, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1));
  return { page, pageCount, items: entries.slice((page - 1) * pageSize, page * pageSize) };
}
