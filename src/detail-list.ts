/** Builds a list from untrusted text without introducing HTML markup. */
export function renderDetailList(entries: readonly (readonly [string, string])[]): string {
    if (!entries.length) return '';
    const list = document.createElement('dl');
    for (const [label, value] of entries) {
        const term = document.createElement('dt');
        term.textContent = label;
        const detail = document.createElement('dd');
        detail.textContent = value;
        list.append(term, detail);
    }
    return list.outerHTML;
}
