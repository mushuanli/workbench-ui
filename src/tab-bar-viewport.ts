/** Reveal the active tab without scrolling the document or retained editor panels. */
export class TabBarViewport {
    private activeId?: string;
    private frame?: number;
    private observer?: ResizeObserver;
    private lastWidth = 0;
    private closed = false;
    private readonly onWheel = (event: WheelEvent): void => {
        if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
        if (this.bar.scrollWidth <= this.bar.clientWidth + 1) return;
        this.bar.scrollLeft += event.deltaY;
        event.preventDefault();
    };
    constructor(private readonly bar: HTMLElement) {
        this.lastWidth = bar.clientWidth;
        bar.addEventListener('wheel', this.onWheel, {passive: false});
        if (typeof ResizeObserver !== 'undefined') {
            this.observer = new ResizeObserver(() => {
                const width = this.bar.clientWidth;
                if (!width || width === this.lastWidth) return;
                this.lastWidth = width;
                this.reveal();
            });
            this.observer.observe(bar);
        }
    }
    /** Keep the horizontal scroll position across full tab-bar rerenders. */
    preserveScroll<T>(render: () => T): T {
        const previous = this.bar.scrollLeft;
        const result = render();
        const max = Math.max(0, this.bar.scrollWidth - this.bar.clientWidth);
        if (previous > 0) this.bar.scrollLeft = Math.min(previous, max);
        return result;
    }
    update(): void {
        const id = this.bar.querySelector<HTMLElement>('.is-active[data-tab-id]')?.dataset.tabId;
        if (id === this.activeId) return;
        this.activeId = id; this.reveal();
    }
    reveal(): void {
        if (this.closed) return;
        if (this.frame !== undefined) cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => {this.frame = undefined; if (!this.closed) this.scroll();});
    }
    private scroll(): void {
        const tab = this.bar.querySelector<HTMLElement>('.is-active[data-tab-id]');
        if (!tab || !this.bar.isConnected || !this.bar.clientWidth) return;
        const viewport = this.bar.getBoundingClientRect(), target = tab.getBoundingClientRect();
        const pinnedWidth = this.bar.querySelector<HTMLElement>('.workbench-tabs__sidebar-toggle')?.offsetWidth ?? 0;
        const trailingWidth = this.bar.querySelector<HTMLElement>('.workbench-tabs__bar-windows')?.offsetWidth ?? 0;
        const left = viewport.left + this.bar.clientLeft + pinnedWidth, right = viewport.left + this.bar.clientLeft + this.bar.clientWidth - trailingWidth;
        const delta = target.left < left || target.width > right - left ? target.left - left
            : target.right > right ? target.right - right : 0;
        if (Math.abs(delta) < 1) return;
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        this.bar.scrollBy({left: delta, behavior: reduced ? 'instant' : 'smooth'});
    }
    destroy(): void {
        this.closed = true; this.observer?.disconnect();
        this.bar.removeEventListener('wheel', this.onWheel);
        if (this.frame !== undefined) cancelAnimationFrame(this.frame); this.frame = undefined;
    }
}
