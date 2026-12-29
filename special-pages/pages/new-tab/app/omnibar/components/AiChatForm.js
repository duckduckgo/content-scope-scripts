import { h } from 'preact';
import { useContext, useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { eventToTarget } from '../../../../../shared/handlers';
import { usePlatformName } from '../../settings.provider';
import { useTypedTranslationWith } from '../../types';
import { OmnibarContext } from './OmnibarProvider';
import { useAiChatsContext, VIEW_ALL_CHATS_ELEMENT_ID } from './AiChatsProvider';
import { getAiChatElementId } from './useAiChats';
import styles from './AiChatForm.module.css';

/**
 * @typedef {import('../strings.json')} Strings
 * @typedef {import('../../../types/new-tab.js').OpenTarget} OpenTarget
 *
 * @typedef {object} ComboboxOverride
 * @property {string} listboxId - Listbox the textarea is currently driving.
 * @property {string|null} activeDescendantId - Currently-highlighted item inside that listbox.
 */

/**
 * A simple form shell for the AI chat input. Renders a textarea plus two toolbar slots
 * (`toolbarLeft`, `toolbarRight`). The parent owns all submission UI (submit button,
 * voice button, etc.) and renders it via the right slot — this component only forwards
 * Enter-key submissions through `onSubmit({ chat, target })`.
 *
 * @param {object} props
 * @param {string} props.query
 * @param {boolean} [props.autoFocus]
 * @param {boolean} [props.collapsed] - shrinks the textarea to its first line, e.g. while focus is outside the omnibar.
 * @param {boolean} [props.disabled] - Blocks Enter/submit (e.g. empty query or attachment warnings).
 * @param {boolean} [props.readOnly] - Freezes the textarea (hard usage limit); typing and submit are blocked.
 * @param {(query: string, caret: number) => void} props.onChange
 * @param {(params: { chat: string, target: OpenTarget }) => void} props.onSubmit
 * @param {string} [props.placeholder]
 * @param {import('preact').ComponentChildren} [props.children]
 * @param {import('preact').ComponentChildren} [props.toolbarLeft]
 * @param {import('preact').ComponentChildren} [props.toolbarRight]
 * @param {(event: KeyboardEvent) => ({ handled: boolean } | void)} [props.onTextareaKeyDown]
 * @param {ComboboxOverride|null} [props.combobox]
 * @param {import('preact').RefObject<HTMLTextAreaElement | null>} props.textareaRef - Ref the parent owns and uses to drive focus/selection or measure layout.
 * @param {(event: ClipboardEvent) => void} [props.onPaste] - Clipboard intake (images, files, long text); call `preventDefault()` to stop the text paste.
 * @param {(event: DragEvent) => void} [props.onDragOver] - Also called on `dragenter`; call `preventDefault()` to accept the drag.
 * @param {(event: DragEvent) => void} [props.onDrop]
 */
export function AiChatForm({
    query,
    autoFocus,
    collapsed = false,
    disabled,
    readOnly = false,
    onChange,
    onSubmit,
    children,
    placeholder,
    toolbarLeft,
    toolbarRight,
    onTextareaKeyDown,
    combobox = null,
    textareaRef,
    onPaste,
    onDragOver,
    onDrop,
}) {
    const { t } = useTypedTranslationWith(/** @type {Strings} */ ({}));
    const platformName = usePlatformName();
    const { openAiChat, viewAllAiChats } = useContext(OmnibarContext);
    const { chats, selectedChat, viewAllChatsSelected, selectPreviousChat, selectNextChat, clearSelectedChat, aiChatsListId } =
        useAiChatsContext();

    const formRef = useRef(/** @type {HTMLFormElement|null} */ (null));

    useEffect(() => {
        if (autoFocus && textareaRef.current) {
            textareaRef.current.focus();
        }
    }, [autoFocus, textareaRef]);

    useLayoutEffect(() => {
        const textArea = textareaRef.current;
        const form = formRef.current;

        if (!textArea || !form) return;

        const { paddingTop, paddingBottom, lineHeight } = window.getComputedStyle(textArea);
        form.classList.toggle(styles.collapsed, collapsed);
        if (collapsed) {
            textArea.style.height = lineHeight;
            textArea.scrollTop = 0;
            form.classList.remove(styles.hasScroll);
            return;
        }

        textArea.style.height = 'auto';
        textArea.style.height = `calc(${textArea.scrollHeight}px - ${paddingTop} - ${paddingBottom})`;

        if (textArea.scrollHeight > textArea.clientHeight) {
            form.classList.add(styles.hasScroll);
        } else {
            form.classList.remove(styles.hasScroll);
        }
    }, [query, textareaRef, collapsed]);

    /** @type {(event: SubmitEvent) => void} */
    const handleSubmit = (event) => {
        event.preventDefault();
        if (disabled || readOnly) return;
        onSubmit({ chat: query, target: 'same-tab' });
    };

    /** @type {(event: KeyboardEvent) => void} */
    const handleKeyDown = (event) => {
        // Let the parent claim keys first (e.g. arrow keys → mention picker); skip ours if it does.
        const result = onTextareaKeyDown?.(event);
        if (result?.handled) return;

        switch (event.key) {
            case 'ArrowUp': {
                if (selectPreviousChat()) event.preventDefault();
                break;
            }
            case 'ArrowDown': {
                if (selectNextChat()) event.preventDefault();
                break;
            }
            case 'Escape':
                if (selectedChat || viewAllChatsSelected) {
                    event.preventDefault();
                    clearSelectedChat();
                }
                break;
            case 'Enter':
                if (event.shiftKey) {
                    break;
                }

                event.preventDefault();

                if (viewAllChatsSelected) {
                    viewAllAiChats({
                        target: eventToTarget(event, platformName),
                    });
                    break;
                }

                if (selectedChat) {
                    openAiChat({
                        chatId: selectedChat.chatId,
                        target: eventToTarget(event, platformName),
                        trigger: 'keyboard',
                        isPinned: Boolean(selectedChat.pinned),
                    });
                    break;
                }

                if (disabled || readOnly) {
                    break;
                }

                onSubmit({ chat: query, target: eventToTarget(event, platformName) });
                break;
        }
    };

    const getActiveDescendant = () => {
        if (combobox?.activeDescendantId) {
            return combobox.activeDescendantId;
        }

        if (selectedChat) {
            return getAiChatElementId(selectedChat.chatId);
        }

        if (viewAllChatsSelected && chats.length > 0) {
            return VIEW_ALL_CHATS_ELEMENT_ID;
        }

        return undefined;
    };

    /** @param {{ currentTarget: HTMLTextAreaElement }} event */
    const emitChange = (event) => {
        onChange(event.currentTarget.value, event.currentTarget.selectionStart ?? event.currentTarget.value.length);
    };

    const placeholderText = placeholder || t('omnibar_aiChatFormPlaceholder');

    return (
        <form
            ref={formRef}
            class={styles.form}
            onSubmit={handleSubmit}
            onDragEnter={onDragOver}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onClick={(e) => {
                if (e.target === e.currentTarget || e.target === textareaRef.current) {
                    textareaRef.current?.focus();
                }
            }}
        >
            {children}
            <textarea
                ref={textareaRef}
                class={styles.textarea}
                value={query}
                placeholder={placeholderText}
                aria-label={placeholderText}
                aria-expanded={combobox ? true : chats.length > 0}
                aria-haspopup="listbox"
                aria-controls={combobox?.listboxId ?? aiChatsListId}
                aria-activedescendant={getActiveDescendant()}
                autoComplete="off"
                rows={1}
                readOnly={readOnly}
                aria-disabled={readOnly || undefined}
                onKeyDown={handleKeyDown}
                onPaste={(event) => {
                    if (readOnly) return;
                    onPaste?.(event);
                }}
                // Emit caret with value so the mention flow can detect active `@` mentions.
                onInput={(event) => {
                    if (readOnly) return;
                    emitChange(event);
                    clearSelectedChat();
                }}
                onKeyUp={(event) => {
                    if (readOnly) return;
                    // Caret moves (arrows, Home/End) don't fire onInput but can enter/exit an `@`; re-emit.
                    if (event.key.startsWith('Arrow') || event.key === 'Home' || event.key === 'End') {
                        emitChange(event);
                    }
                }}
                onClick={emitChange}
            />
            <div tabIndex={-1} class={styles.buttons}>
                {toolbarLeft}
                <div class={styles.rightButtons}>{toolbarRight}</div>
            </div>
        </form>
    );
}
