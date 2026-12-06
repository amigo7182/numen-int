// Article types and categories are fixed lists in the admin form, so they are translated
// like interface text. A value without a translation (added later, say) is shown as stored.
export function dataLabel(t: (key: string) => any, group: 'types' | 'categories', value: string): string {
  const key = `labels.${group}.${value}`;
  const label = t(`labels.${group}.${value}`);
  return typeof label === 'string' && label !== key ? label : value;
}
