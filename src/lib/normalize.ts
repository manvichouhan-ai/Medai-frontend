/** Maps MongoDB _id to id on any plain object or array of objects. */
export function normalizeId<T extends Record<string, any>>(item: T): T {
  if (!item || typeof item !== 'object') return item;
  const _id = (item as any)._id;
  if (_id && !item.id) {
    return { ...item, id: String(_id) } as T;
  }
  return item;
}

export function normalizeIds<T extends Record<string, any>>(items: T[]): T[] {
  return items.map(normalizeId);
}
