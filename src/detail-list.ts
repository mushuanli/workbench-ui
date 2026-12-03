/** Builds a list from untrusted text without introducing HTML markup. */
export function renderDetailList(entries: readonly (readonly [string, string])[]): string {
    if (!entries.length) return '';
    const list = document.createElement('dl');
    list.className = 'workbench-detail-list';
    for (const [label, value] of entries) {
        const term = document.createElement('dt');
        term.className = 'workbench-detail-list__term';
        term.textContent = label;
        const detail = document.createElement('dd');
        detail.className = 'workbench-detail-list__value';
        detail.textContent = value;
        list.append(term, detail);
    }
    return list.outerHTML;
}
