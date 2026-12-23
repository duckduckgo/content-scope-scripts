import ContentFeature from '../content-feature.js';
import { isBeingFramed } from '../utils.js';
import { classify } from './selection-tools/classify.js';
import {
    editorOffsets,
    isEditingFocused,
    isInCodeBlock,
    isInTopLayer,
    isSelectionCollapsed,
    markedLanguageOf,
    readSelection,
    selectionEnds,
} from './selection-tools/selection.js';
import { selectedTextKey } from './selection-tools/text-key.js';

/**
 * @typedef {import('../types/selection-tools.js').SelectionRect} Rect
 * @typedef {{ rect: Rect, devicePixelRatio: number }} SelectionGeometry
 * @typedef {import('../types/selection-tools.js').SelectionToolsConfig} Config
 * @typedef {import('./selection-tools/selection.js').SelectionSnapshot} SelectionSnapshot
 */

const DEFAULT_MIN_CHARS = 2;

/**
 * Reports the user's text selection to native, which draws the Duck.ai selection toolbar and offers the actions: what
 * was selected, what kind of text it is and where it is on screen. Also reports the selection when the context menu
 * opens, for native's menu. Draws nothing and knows nothing of the actions. Whether the tools are on and the toolbar
 * shows comes with the feature's config, which native sets for the user, and changes while the page is open come with
 * selectionToolsConfigChanged. Top frame only.
 */
export default class SelectionTools extends ContentFeature {
    /** @type {Config} */
    _config = { enabled: true, showToolbar: true };

    /** @type {SelectionSnapshot | null} the selection native was last told about, until it's cleared */
    _reported = null;

    /** @type {{ ends: unknown[], selected: boolean } | null} the selection when the primary button went down, and whether it changed */
    _press = null;

    /** Tells native whether a report is the selection it was last told about, reported again, or another one. */
    _selectionId = 0;

    /** @type {unknown[] | null} where the selection was when last reported, kept after it's cleared */
    _reportedEnds = null;

    /** @type {unknown[] | null} editorOffsets of _reportedEnds, taken while its nodes were in the editor */
    _reportedOffsets = null;

    /** The selection has left _reportedEnds since, even if it's back: collapsing and selecting the same text selects it again. */
    _selectionLeft = false;

    /** Select-all went down and no key has come up since. */
    _selectAllDown = false;

    _minChars = DEFAULT_MIN_CHARS;
    _moveFrame = 0;

    init() {
        if (isBeingFramed()) return;
        // The feature only runs while its config has it on.
        this._config = { enabled: true, showToolbar: this.getFeatureSetting('showToolbar') !== false };
        const minChars = this.getFeatureSetting('minChars');
        if (typeof minChars === 'number' && minChars >= 1) this._minChars = Math.floor(minChars);

        this.subscribe('selectionToolsConfigChanged', (value) => {
            const config = toConfig(value);
            if (!config || (config.enabled === this._config.enabled && config.showToolbar === this._config.showToolbar)) return;
            this._config = config;
            if (!config.enabled || !config.showToolbar) this._clear();
        });
        for (const type of ['mousedown', 'mouseup', 'dragend', 'keyup', 'contextmenu']) {
            document.addEventListener(type, this, true);
        }
        document.addEventListener('selectionchange', this);
        window.addEventListener('keydown', this, true);
        window.addEventListener('scroll', this, { capture: true, passive: true });
        window.addEventListener('resize', this);
        window.addEventListener('pagehide', this);
        window.addEventListener('blur', this);
    }

    /** @param {Event} event */
    handleEvent(event) {
        // Page script can't fire these to make the page report a selection, and so place the toolbar.
        if (!event.isTrusted) return;
        switch (event.type) {
            case 'mousedown': {
                const { button } = /** @type {MouseEvent} */ (event);
                const ends = selectionEnds();
                this._noteSelectionLeft(ends);
                // A right-click opens the context menu on the selection rather than replacing it.
                if (button !== 2) this._clear();
                if (button === 0) this._press = { ends, selected: false };
                break;
            }
            case 'mouseup': {
                // Only a primary-button release can finish a selection. The selection settles after mouseup.
                if (/** @type {MouseEvent} */ (event).button !== 0) break;
                const press = this._press;
                // A click that leaves the selection as it was, such as on an editor's menu button, didn't select it: the
                // toolbar stays away rather than coming back over the menu the click opened. Read once the selection has
                // settled, so selectionchange events still queued from the press count.
                setTimeout(() => {
                    if (this._press === press) this._press = null;
                    if (!press || press.selected || !sameEnds(selectionEnds(), press.ends)) this._refresh();
                }, 0);
                break;
            }
            case 'dragend':
                // Dragging the selected text ends without a mouseup.
                this._press = null;
                break;
            case 'keyup': {
                const key = /** @type {KeyboardEvent} */ (event);
                // The first key up after select-all ends it. On macOS that's Command, since A sends no keyup while Command is down.
                const selectAll = this._selectAllDown || isSelectAll(key);
                this._selectAllDown = false;
                // Select-all on the page takes everything, which no action fits, and would pin the toolbar to a corner.
                if (selectAll && !isEditingFocused()) this._clear();
                else if (key.shiftKey || key.key === 'Shift' || selectAll) this._refresh();
                break;
            }
            case 'contextmenu':
                this._contextMenu();
                break;
            case 'selectionchange': {
                const ends = selectionEnds();
                // A drag that ends on the selection it started from, such as reselecting the same text, still selected it.
                if (this._press && !this._press.selected && !sameEnds(ends, this._press.ends)) this._press.selected = true;
                this._noteSelectionLeft(ends);
                if (this._reported && isSelectionCollapsed()) this._clear();
                break;
            }
            case 'keydown': {
                const key = /** @type {KeyboardEvent} */ (event);
                this._noteSelectionLeft(selectionEnds());
                if (key.key === 'Escape') this._clear();
                if (isSelectAll(key)) this._selectAllDown = true;
                break;
            }
            case 'blur':
                // Keys held as the page loses focus come up wherever focus went, so the page never sees them.
                this._selectAllDown = false;
                break;
            case 'scroll':
            case 'resize':
                this._scheduleMove();
                break;
            case 'pagehide':
                this._clear();
                break;
        }
    }

    _refresh() {
        const snapshot = readSelection(this._minChars);
        if (!snapshot || !this._toolbarMayShow(snapshot)) {
            this._clear();
            return;
        }
        if (!hasUserActivation()) return;
        // Sent again for a selection native was already told about, with the same id.
        this._reported = snapshot;
        this.notify('selectionChanged', { ...describe(snapshot), ...geometryOf(snapshot), selectionId: this._nextSelectionId() });
        this.addDebugFlag();
    }

    /**
     * Covers right-click as well as the Menu key and Shift+F10, while the tools are on, whatever showToolbar says. One
     * report serves native's menu and, through its rect, the toolbar native shows collapsed once the menu closes.
     */
    _contextMenu() {
        if (!this._config.enabled || !hasUserActivation()) return;
        const snapshot = readSelection(this._minChars);
        if (!snapshot) {
            // An explicit empty report, so native knows the page has no selection rather than that it said nothing.
            this.notify('contextMenuOpened', { text: '' });
            return;
        }
        const toolbar = this._toolbarMayShow(snapshot);
        // Native hides its toolbar while its menu is open, so the menu leaves the report in place, or starts one.
        if (toolbar) this._reported = snapshot;
        this.notify('contextMenuOpened', {
            ...describe(snapshot),
            selectedTextKey: selectedTextKey(snapshot.browserText),
            ...(toolbar ? { ...geometryOf(snapshot), selectionId: this._nextSelectionId() } : {}),
        });
    }

    /**
     * Notes that the selection left where it was last reported. Checked as input arrives as well as on selectionchange,
     * which engines fire once for a collapse and a reselect that come together, as in a double-click on the selected word.
     * @param {unknown[]} ends
     */
    _noteSelectionLeft(ends) {
        // Once left, checking again could only cost a walk over the editor's text.
        if (this._reportedEnds && !this._selectionLeft && !this._isReported(ends, this._reportedEnds)) this._selectionLeft = true;
    }

    /**
     * The id for reporting the selection now: a new one unless the selection is where it was last reported and hasn't
     * left since.
     */
    _nextSelectionId() {
        const ends = selectionEnds();
        if (this._selectionLeft || !this._reportedEnds || !this._isReported(ends, this._reportedEnds)) this._selectionId++;
        this._reportedEnds = ends;
        this._reportedOffsets = editorOffsets(ends);
        this._selectionLeft = false;
        return this._selectionId;
    }

    /**
     * Whether the selection is where it was last reported: at the same ends, or over the same characters of the same
     * editor, as after the editor's Bold button rewraps the selected text in new nodes.
     * @param {unknown[]} ends
     * @param {unknown[]} reportedEnds
     */
    _isReported(ends, reportedEnds) {
        if (sameEnds(ends, reportedEnds)) return true;
        const offsets = this._reportedOffsets && editorOffsets(ends);
        return offsets !== null && this._reportedOffsets !== null && sameEnds(offsets, this._reportedOffsets);
    }

    /**
     * Whether native may show its toolbar for a selection: not with the tools or the toolbar off, nor in a modal dialog,
     * popover or fullscreen element, where it would sit behind.
     * @param {SelectionSnapshot} snapshot
     */
    _toolbarMayShow(snapshot) {
        return this._config.enabled && this._config.showToolbar && !isInTopLayer(snapshot.element);
    }

    _scheduleMove() {
        if (!this._reported || this._moveFrame) return;
        this._moveFrame = requestAnimationFrame(() => {
            this._moveFrame = 0;
            if (!this._reported) return;
            const { rect, lines } = this._reported.measure();
            this.notify('selectionMoved', { rect, devicePixelRatio: window.devicePixelRatio, occluded: this._reported.occluded(lines) });
        });
    }

    _clear() {
        if (!this._reported) return;
        this._reported = null;
        cancelAnimationFrame(this._moveFrame);
        this._moveFrame = 0;
        this.notify('selectionCleared', {});
    }
}

/**
 * Whether the page is acting on a user gesture right now. Reports that can show the toolbar or fill the menu need one,
 * on top of a trusted event; clearing doesn't. Engines without the API rely on trusted events alone.
 */
function hasUserActivation() {
    return navigator.userActivation?.isActive ?? true;
}

/**
 * Select-all is Command+A on Apple platforms and Control+A elsewhere. On macOS, Control+A moves to the line start.
 * @param {KeyboardEvent} key
 */
function isSelectAll(key) {
    const modifier = /Mac|iPhone|iPad|iPod/.test(navigator.platform) ? key.metaKey : key.ctrlKey;
    return modifier && key.key.toLowerCase() === 'a';
}

/**
 * @param {unknown[]} a
 * @param {unknown[]} b
 */
function sameEnds(a, b) {
    return a.length === b.length && a.every((value, i) => value === b[i]);
}

/**
 * What every report says about a selection.
 * @param {SelectionSnapshot} snapshot
 */
function describe(snapshot) {
    const { shape, language } = classify(snapshot.text, {
        inCodeBlock: isInCodeBlock(snapshot.element),
        markedLanguage: markedLanguageOf(snapshot.element),
    });
    return {
        text: snapshot.text,
        editable: snapshot.editable,
        selectionType: shape,
        ...(language ? { language } : {}),
    };
}

/**
 * @param {SelectionSnapshot} snapshot
 * @returns {SelectionGeometry}
 */
function geometryOf(snapshot) {
    return { rect: snapshot.measure().rect, devicePixelRatio: window.devicePixelRatio };
}

/**
 * Only the fields this feature reads, so nothing native adds is passed on.
 * @param {unknown} value
 * @returns {Config | null}
 */
function toConfig(value) {
    if (typeof value !== 'object' || value === null) return null;
    const { enabled, showToolbar } = /** @type {Record<string, unknown>} */ (value);
    if (typeof enabled !== 'boolean' || typeof showToolbar !== 'boolean') return null;
    return { enabled, showToolbar };
}
