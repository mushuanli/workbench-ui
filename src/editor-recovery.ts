export interface RecoverableEditor {
    captureRecovery?(): unknown;
    restoreRecovery?(snapshot: unknown): void;
    suspendForRecovery?(): void;
}

export interface EditorRecoveryState { data?: unknown; scroll: Array<{path: number[]; top: number; left: number}>; }

/** Missing editor support must retain the original view, including programmatic edits. */
export function captureEditor(editor: RecoverableEditor, panel: HTMLElement, unsupported: string): EditorRecoveryState {
    if (!editor.captureRecovery || !editor.restoreRecovery || !editor.suspendForRecovery)
        throw Object.assign(new Error(unsupported), {code: 'RECOVERY_UNSUPPORTED_EDITOR'});
    return {data: editor.captureRecovery(), scroll: captureScroll(panel)};
}

export function restoreEditor(editor: RecoverableEditor, panel: HTMLElement, state: EditorRecoveryState, unsupported: string): void {
    if (!editor.restoreRecovery) throw new Error(unsupported);
    editor.restoreRecovery(state.data);
    const restore = () => {
        for (const position of state.scroll) {
            let node: Element | undefined = panel;
            for (const index of position.path) node = node?.children[index];
            if (node) {node.scrollTop = position.top; node.scrollLeft = position.left;}
        }
    };
    restore(); requestAnimationFrame(restore);
}

function captureScroll(panel: HTMLElement): EditorRecoveryState['scroll'] {
    const result: EditorRecoveryState['scroll'] = [];
    const visit = (node: Element, path: number[]) => {
        if (node.scrollTop || node.scrollLeft) result.push({path, top: node.scrollTop, left: node.scrollLeft});
        Array.from(node.children).forEach((child, index) => visit(child, [...path, index]));
    };
    visit(panel, []); return result;
}
