export interface SegmentedControlItem<T extends string> {
    id: T;
    label: string;
    hidden?: boolean;
}

export interface SegmentedControlOptions<T extends string> {
    label: string;
    items: readonly SegmentedControlItem<T>[];
    value: T;
    className?: string;
    itemClassName?: string;
    datasetKey?: string;
    onChange(value: T): void;
}

/** Compact segmented control for switching between mutually exclusive sidebar views. */
export class SegmentedControl<T extends string> {
    readonly element = document.createElement('div');
    private current: T;
    private readonly buttons = new Map<T, HTMLButtonElement>();
    private readonly order: T[] = [];

    constructor(private readonly options: SegmentedControlOptions<T>) {
        this.current = options.value;
        this.element.className = options.className ? `workbench-segmented ${options.className}` : 'workbench-segmented';
        this.element.setAttribute('role', 'group');
        this.element.setAttribute('aria-label', options.label);
        for (const item of options.items) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = options.itemClassName ? `workbench-segmented__item ${options.itemClassName}` : 'workbench-segmented__item';
            if (options.datasetKey) button.dataset[options.datasetKey] = item.id;
            button.textContent = item.label;
            button.hidden = !!item.hidden;
            button.addEventListener('click', () => this.select(item.id));
            button.addEventListener('keydown', event => this.onKeyDown(event, item.id));
            this.buttons.set(item.id, button);
            this.order.push(item.id);
            this.element.append(button);
        }
        this.syncState();
    }

    get value(): T { return this.current; }

    select(value: T, notify = true): void {
        if (!this.buttons.has(value) || this.current === value) return;
        this.current = value;
        this.syncState();
        if (notify) this.options.onChange(value);
    }

    setItemHidden(id: T, hidden: boolean): void {
        const button = this.buttons.get(id);
        if (button) button.hidden = hidden;
    }

    setVisible(visible: boolean): void {
        this.element.hidden = !visible;
    }

    destroy(): void {
        this.element.remove();
    }

    private onKeyDown(event: KeyboardEvent, id: T): void {
        const visible = this.order.filter(item => !this.buttons.get(item)?.hidden);
        const index = visible.indexOf(id);
        if (index < 0 || visible.length <= 1) return;
        const nextIndex = event.key === 'Home' ? 0
            : event.key === 'End' ? visible.length - 1
            : event.key === 'ArrowRight' ? (index + 1) % visible.length
            : event.key === 'ArrowLeft' ? (index + visible.length - 1) % visible.length : -1;
        if (nextIndex < 0) return;
        event.preventDefault();
        const next = visible[nextIndex]!;
        this.select(next);
        this.buttons.get(next)?.focus();
    }

    private syncState(): void {
        for (const [id, button] of this.buttons) {
            const active = id === this.current;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        }
    }
}
