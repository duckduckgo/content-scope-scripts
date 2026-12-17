import { h, Fragment } from 'preact';
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { useMediaQuery } from '../../../../../shared/hooks/useMediaQuery.js';
import cn from 'classnames';
import { DismissButton } from '../../components/DismissButton';
import { ChevronSmall, InfoIcon, ShieldCheckIcon } from '../../components/Icons';
import { useMessaging, useTypedTranslationWith } from '../../types';
import { Dropdown } from './chat-tools/dropdown/Dropdown';
import { DropdownItem } from './chat-tools/dropdown/DropdownItem';
import { useDropdown } from './chat-tools/useDropdown';
import { getModelIcon } from './chat-tools/model-selector/Icons';
import { useCreateImageModelSwitchNotice } from './useCreateImageModelSwitchNotice';
import { useReservedHeight } from './useReservedHeight';
import { useTermsDisclaimerNotice } from './useTermsDisclaimerNotice';
import { useUsageLimitsDrawer } from './useUsageLimitsDrawer';
import { useAttachmentPrivacyNotice } from './useAttachmentPrivacyNotice';
import { useLauncherPromoNotice } from './useLauncherPromoNotice';
import { OmnibarContext } from './OmnibarProvider';
import { useAttachmentsContext } from './chat-tools/attachments/AttachmentsProvider';
import { ATTACHMENT_ERROR_DURATION, visibleAttachmentError } from './chat-tools/attachments/attachmentErrors';
import { getImageErrorMessage } from './chat-tools/image-attachment/useImageAttachments';
import styles from './NoticeDrawer.module.css';

/** @typedef {typeof import('../strings.json')} Strings */

/** Duck.ai messaging framework types, highest first. */
const NOTICE_TYPES = /** @type {const} */ (['required', 'action', 'informational']);

const ATTACHMENT_ERROR_REASONS = /** @type {const} */ ({
    attachmentsUnavailable: 'unavailable',
    characterLimit: 'length_exceeded',
    fileLimit: 'count_exceeded',
    fileTooLarge: 'size_exceeded',
    fileTooManyPages: 'count_exceeded',
    fileUnreadable: 'unreadable',
    fileEncrypted: 'unreadable',
    fileUnsupported: 'unsupported_type',
    imageLimit: 'count_exceeded',
    imageRead: 'unreadable',
    messageTooLong: 'length_exceeded',
    pageFileTooLarge: 'size_exceeded',
    pageRead: 'unreadable',
    promptLength: 'length_exceeded',
    screenshot: 'capture_failed',
    tabLimit: 'count_exceeded',
});

/**
 * @typedef {typeof NOTICE_TYPES[number]} NoticeType
 * @typedef {'info' | 'ring' | 'alert' | 'convert' | 'shield' | 'announce'} NoticeIcon
 * @typedef {'neutral' | 'warning' | 'critical'} NoticeSeverity
 * @typedef {'none' | 'convert'} UsageLimitsCtaLeadingIcon
 * @typedef {{ id: string, name: string, variant?: string }} UsageLimitsCtaAlternative
 * @typedef {{
 *   label: string,
 *   leadingIcon?: UsageLimitsCtaLeadingIcon,
 *   primaryModelId?: string,
 *   showMenu: boolean,
 *   menuHeader?: string,
 *   alternatives?: UsageLimitsCtaAlternative[],
 * }} UsageLimitsCta
 * @typedef {{
 *   type: NoticeType,
 *   message: import('preact').ComponentChildren,
 *   messageId?: string,
 *   isError?: boolean,
 *   secondaryText: import('preact').ComponentChildren,
 *   secondaryOnNewLine?: boolean,
 *   muted?: boolean,
 *   icon: NoticeIcon,
 *   percent?: number,
 *   severity?: NoticeSeverity,
 *   cta?: UsageLimitsCta | null,
 *   onDismiss?: (() => void) | undefined,
 *   onSelectCta?: ((modelId?: string) => void) | undefined,
 * }} NoticePresentation
 */

/**
 * 16×16 usage ring matching native ProgressRing (thickness 1.25).
 * radius = 16/2 − 1.25/2 = 7.375 so the stroke outer edge is 16px.
 * @param {object} props
 * @param {number} props.percent
 * @param {NoticeSeverity} props.severity
 */
function UsageLimitsRing({ percent, severity }) {
    const radius = 7.375;
    const circumference = 2 * Math.PI * radius;
    // WPF cannot paint a true 1.0 arc — track is a near-closed 0.99999 sweep.
    const trackDash = 0.99999 * circumference;
    const valueDash = Math.min(0.9999, Math.max(0, percent / 100)) * circumference;

    return (
        <svg
            class={cn(styles.glyph, styles.ring, styles[`severity_${severity}`])}
            viewBox="0 0 16 16"
            overflow="visible"
            aria-hidden="true"
        >
            <circle
                class={styles.ringTrack}
                cx="8"
                cy="8"
                r={radius}
                fill="none"
                stroke-width="1.25"
                stroke-dasharray={`${trackDash} ${circumference}`}
                stroke-linecap="round"
                transform="rotate(-90 8 8)"
            />
            <circle
                class={styles.ringValue}
                cx="8"
                cy="8"
                r={radius}
                fill="none"
                stroke-width="1.25"
                stroke-dasharray={`${valueDash} ${circumference}`}
                stroke-linecap="round"
                transform="rotate(-90 8 8)"
            />
        </svg>
    );
}

/** Alert-Recolorable-16 — same geometry as address-bar usage drawer. */
function UsageLimitsAlertIcon() {
    return (
        <svg class={cn(styles.glyph, styles.alert)} viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
                class={styles.alertTriangle}
                d="M11.0577 1.82645C9.72299 -0.568293 6.27798 -0.568287 4.94327 1.82645L0.501422 9.79603C-0.798841 12.129 0.887818 15 3.55864 15H12.4423C15.1132 15 16.7998 12.129 15.4996 9.79602L11.0577 1.82645Z"
            />
            <path
                class={styles.alertMark}
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M7.52562 4C7.23968 4 7.01197 4.23938 7.02625 4.52497L7.22625 8.52497C7.23955 8.79107 7.45919 9 7.72562 9H8.27438C8.54081 9 8.76045 8.79107 8.77375 8.52497L8.97375 4.52497C8.98803 4.23938 8.76032 4 8.47438 4H7.52562ZM8 12C8.55228 12 9 11.5523 9 11C9 10.4477 8.55228 10 8 10C7.44772 10 7 10.4477 7 11C7 11.5523 7.44772 12 8 12Z"
            />
        </svg>
    );
}

/**
 * @param {object} props
 * @param {NoticeIcon} props.icon
 * @param {number} props.percent
 * @param {NoticeSeverity} props.severity
 */
function NoticeGlyph({ icon, percent, severity }) {
    const infoIcon = <InfoIcon class={cn(styles.glyph, styles.info)} aria-hidden="true" />;

    switch (icon) {
        case 'ring':
            return <UsageLimitsRing percent={percent} severity={severity} />;
        case 'alert':
            return <UsageLimitsAlertIcon />;
        case 'convert':
            return <ConvertIcon />;
        case 'shield':
            return <ShieldCheckIcon class={cn(styles.glyph, styles.shield)} aria-hidden="true" />;
        case 'announce':
            return <AnnounceIcon />;
        case 'info':
            return infoIcon;
        default: {
            /** @type {never} */
            const _exhaustiveCheck = icon;
            console.error(`Unknown notice icon: ${_exhaustiveCheck}`);
            return infoIcon;
        }
    }
}

/** Announce-16 from DDG Icons. */
function AnnounceIcon() {
    return (
        <svg class={cn(styles.glyph, styles.announce)} viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
                fill="currentColor"
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M12 2.625a.625.625 0 1 0-1.25 0V3L1.243 5.907A.625.625 0 0 0 0 6v4a.625.625 0 0 0 1.243.092l2.382.728v.574a2.59 2.59 0 0 0 4.76 1.418l.293-.449 2.072.633v.379a.625.625 0 1 0 1.25 0V2.625ZM1.25 8.787V7.212l9.497-2.904-.022 7.373L1.25 8.787Zm3.625 2.415 2.558.78-.095.146a1.34 1.34 0 0 1-2.463-.734v-.192Z"
            />
            <path
                fill="currentColor"
                d="M15.107 4.205a.625.625 0 0 0-.464-1.16l-1.25.5a.625.625 0 0 0 .464 1.16l1.25-.5Zm-.982 3.045a.625.625 0 1 0 0 1.25h1.25a.625.625 0 1 0 0-1.25h-1.25Zm-.268 4.045a.625.625 0 1 0-.464 1.16l1.25.5a.625.625 0 1 0 .464-1.16l-1.25-.5Z"
            />
        </svg>
    );
}

/** Convert / switch-model glyph (Convert-16 from DDG Icons). */
function ConvertIcon() {
    return (
        <svg class={styles.convertIcon} viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
            <path
                fill="currentColor"
                d="M4.19193 1.30806C4.43601 1.55214 4.43601 1.94786 4.19193 2.19194L2.75887 3.625H11.875C14.0841 3.625 15.875 5.41586 15.875 7.625C15.875 7.97018 15.5952 8.25 15.25 8.25C14.9048 8.25 14.625 7.97018 14.625 7.625C14.625 6.10622 13.3938 4.875 11.875 4.875H2.75887L4.19193 6.30806C4.43601 6.55214 4.43601 6.94786 4.19193 7.19194C3.94785 7.43602 3.55213 7.43602 3.30805 7.19194L1.42677 5.31066C0.840981 4.72487 0.840979 3.77513 1.42677 3.18934L3.30805 1.30806C3.55213 1.06398 3.94785 1.06398 4.19193 1.30806Z"
            />
            <path
                fill="currentColor"
                d="M13.2411 11.125L11.8081 9.69194C11.564 9.44786 11.564 9.05214 11.8081 8.80806C12.0521 8.56398 12.4479 8.56398 12.692 8.80806L14.5732 10.6893C15.159 11.2751 15.159 12.2249 14.5732 12.8107L12.692 14.6919C12.4479 14.936 12.0521 14.936 11.8081 14.6919C11.564 14.4479 11.564 14.0521 11.8081 13.8081L13.2411 12.375L4 12.375C1.79086 12.375 0 10.5841 0 8.375C0 8.02982 0.279823 7.75 0.625 7.75C0.970178 7.75 1.25 8.02982 1.25 8.375C1.25 9.89378 2.48122 11.125 4 11.125L13.2411 11.125Z"
            />
        </svg>
    );
}

/**
 * @param {object} props
 * @param {UsageLimitsCta} props.cta
 * @param {(modelId?: string) => void} props.onSelectCta
 */
function UsageLimitsCtaControl({ cta, onSelectCta }) {
    const { t } = useTypedTranslationWith(/** @type {Strings} */ ({}));
    const splitRef = useRef(/** @type {HTMLDivElement|null} */ (null));
    // Seat against the CTA bottom (native VerticalOffset -9 ≈ flush under the split).
    const menu = useDropdown({ align: 'right', offsetY: 0, anchorRef: splitRef });
    const showConvert = cta.leadingIcon === 'convert';
    const alternatives = cta.alternatives ?? [];
    const showMenu = cta.showMenu === true && alternatives.length > 0;
    const menuHeader = typeof cta.menuHeader === 'string' && cta.menuHeader.length > 0 ? cta.menuHeader : null;

    const handlePrimary = () => {
        onSelectCta(cta.primaryModelId);
        menu.close();
    };

    return (
        <div ref={splitRef} class={styles.ctaSplit}>
            <button
                type="button"
                class={cn(styles.ctaPrimary, showMenu ? styles.ctaPrimarySplit : styles.ctaPrimarySolo)}
                onClick={handlePrimary}
            >
                {showConvert ? <ConvertIcon /> : null}
                <span class={styles.ctaLabel}>{cta.label}</span>
            </button>
            {showMenu ? (
                <Fragment>
                    <button
                        ref={menu.buttonRef}
                        type="button"
                        class={styles.ctaMenu}
                        aria-label={t('omnibar_usageLimitsCtaMenuLabel')}
                        aria-expanded={menu.isOpen}
                        aria-haspopup="menu"
                        onClick={menu.toggle}
                    >
                        <ChevronSmall />
                    </button>
                    {menu.isOpen && menu.dropdownPos ? (
                        <Dropdown
                            role="menu"
                            ariaLabel={menuHeader ?? t('omnibar_usageLimitsCtaMenuFallback')}
                            header={menuHeader}
                            headerClassName={styles.ctaMenuHeader}
                            className={styles.ctaDropdown}
                            position={menu.dropdownPos}
                            dropdownRef={menu.dropdownRef}
                            onClose={({ restoreFocus }) => {
                                menu.close();
                                if (restoreFocus) menu.buttonRef.current?.focus();
                            }}
                            idPrefix="usage-limits-cta"
                        >
                            {alternatives.map((alt) => {
                                const Icon = getModelIcon(alt.id);
                                return (
                                    <DropdownItem
                                        key={alt.id}
                                        role="menuitem"
                                        name={
                                            <Fragment>
                                                <span class={styles.ctaModelName}>{alt.name}</span>
                                                {alt.variant ? <span class={styles.ctaModelVariant}> {alt.variant}</span> : null}
                                            </Fragment>
                                        }
                                        showCheckGutter={false}
                                        icon={Icon ? <Icon /> : undefined}
                                        onSelect={() => {
                                            onSelectCta(alt.id);
                                            menu.close();
                                        }}
                                    />
                                );
                            })}
                        </Dropdown>
                    ) : null}
                </Fragment>
            ) : null}
        </div>
    );
}

/**
 * The highest type that applies wins. Two Required notices show together; nothing else stacks.
 *
 * @param {(NoticePresentation | null)[]} notices
 * @returns {NoticePresentation[]}
 */
function visibleNotices(notices) {
    for (const type of NOTICE_TYPES) {
        /** @type {NoticePresentation[]} */
        const ofType = [];
        for (const notice of notices) {
            if (notice?.type === type) ofType.push(notice);
        }
        if (ofType.length > 0) return ofType.slice(0, type === 'required' ? 2 : 1);
    }
    return [];
}

/**
 * @param {object} props
 * @param {NoticePresentation} props.presentation
 */
function NoticeRow({ presentation }) {
    const {
        message,
        messageId,
        secondaryText,
        secondaryOnNewLine = false,
        muted = false,
        icon,
        percent = 0,
        severity = 'neutral',
        cta = null,
        onSelectCta,
        onDismiss,
    } = presentation;

    const emphasize = !presentation.isError && (icon === 'ring' || icon === 'alert' || icon === 'convert' || icon === 'announce');

    return (
        <div class={cn(styles.content, presentation.isError && styles.error)} role={presentation.isError ? 'alert' : undefined}>
            <span class={styles.leading}>
                <NoticeGlyph icon={icon} percent={percent} severity={severity} />
            </span>
            <p
                id={messageId}
                class={cn(
                    styles.message,
                    emphasize && styles.messageEmphasized,
                    secondaryOnNewLine && styles.messageStacked,
                    muted && styles.messageMuted,
                )}
            >
                <span class={styles.primary}>{message}</span>
                {secondaryOnNewLine && secondaryText ? ' ' : null}
                {secondaryText ? <span class={styles.secondary}>{secondaryText}</span> : null}
            </p>
            {cta && onSelectCta ? <UsageLimitsCtaControl cta={cta} onSelectCta={onSelectCta} /> : null}
            {onDismiss ? <DismissButton className={styles.dismiss} onClick={onDismiss} /> : null}
        </div>
    );
}

/**
 * @param {object} props
 * @param {boolean} props.revealed - Whether focus-gated notices should be shown.
 * @param {(height: number) => void} props.onReservedHeightChange - Room the page must keep below the omnibar for a notice that stays open at rest.
 * @param {boolean} [props.reserveSpace] - Also reserve room for focus-revealed notices, so they push content below down instead of covering it.
 * @param {{ current: boolean }} props.launcherPromoVisibleRef - Whether the launcher promo drawer is on screen, for submitChat.
 */
export function NoticeDrawer({ revealed, onReservedHeightChange, reserveSpace = false, launcherPromoVisibleRef }) {
    const termsDisclaimer = useTermsDisclaimerNotice();
    const {
        errors,
        hasBlockingError,
        fileState,
        supportedAttachmentTypeLabels,
        tabAttachments,
        imageState,
        maxPromptCharacters,
        currentPromptLength,
    } = useAttachmentsContext();
    const { t } = useTypedTranslationWith(/** @type {Strings} */ ({}));
    const lastSupportedType = supportedAttachmentTypeLabels[supportedAttachmentTypeLabels.length - 1];
    const supportedTypes =
        supportedAttachmentTypeLabels.length > 1 && lastSupportedType
            ? t('omnibar_attachmentFileSupportedTypes', {
                  types: supportedAttachmentTypeLabels.slice(0, -1).join(', '),
                  last: lastSupportedType,
              })
            : lastSupportedType;
    const { state } = useContext(OmnibarContext);
    const attachmentPrivacy = useAttachmentPrivacyNotice(hasBlockingError);
    const messaging = useMessaging();
    const usageLimits = useUsageLimitsDrawer();
    const createImageModelSwitch = useCreateImageModelSwitchNotice();
    const launcherPromo = useLauncherPromoNotice();
    const { launcherPromoShown } = useContext(OmnibarContext);
    const error = state.config?.usageLimits?.blocksPrompt
        ? undefined
        : visibleAttachmentError(errors, !!(termsDisclaimer || attachmentPrivacy || usageLimits?.type === 'required'), performance.now());
    const reason =
        error?.id === 'imageRead' && imageState.imageError?.type === 'imageTooLarge'
            ? 'size_exceeded'
            : error && ATTACHMENT_ERROR_REASONS[error.id];
    useEffect(() => {
        if (!error || !reason) return;
        const id = error.id === 'pageFileTooLarge' ? 'fileTooLarge' : error.id === 'fileEncrypted' ? 'fileUnreadable' : error.id;
        messaging.messaging.notify('omnibar_attachmentErrorShown', { error: id, reason });
    }, [error, reason, messaging]);

    const messages = {
        pageRead: t('omnibar_tabReadError'),
        pageFileTooLarge: t('omnibar_attachmentFileTooLarge', { limit: String(fileState.maxFileSizeMB) }),
        imageRead: getImageErrorMessage(imageState.imageError, {
            imageTooLarge: t('omnibar_imageTooLargeError'),
            processingFailed: t('omnibar_imageProcessingError'),
        }),
        screenshot: t('omnibar_screenshotCaptureError'),
        fileTooLarge: t('omnibar_attachmentFileTooLarge', { limit: String(fileState.maxFileSizeMB) }),
        fileLimit: t('omnibar_attachmentFileLimit', { limit: String(fileState.maxFiles) }),
        tabLimit: t('omnibar_tabAttachmentLimitWarning', { limit: String(tabAttachments.maxTabs) }),
        imageLimit: t('omnibar_imageAttachmentLimitWarning', { limit: String(imageState.maxImages) }),
        promptLength: t('omnibar_attachmentShorterMessage', { used: String(currentPromptLength), limit: String(maxPromptCharacters) }),
        characterLimit: t('omnibar_attachmentCharacterLimit', { over: String(currentPromptLength - maxPromptCharacters) }),
        messageTooLong: t('omnibar_attachmentMessageTooLong'),
        fileTooManyPages: t('omnibar_attachmentFileTooManyPages', { limit: String(fileState.maxPagesPerFile) }),
        fileUnreadable: t('omnibar_attachmentFileUnreadable'),
        fileEncrypted: t('omnibar_attachmentFileEncrypted'),
        fileUnsupported: supportedTypes
            ? t('omnibar_attachmentFileUnsupported', { types: supportedTypes })
            : t('omnibar_attachmentFileUnsupportedGeneric'),
        attachmentsUnavailable: t('omnibar_featureUnavailable'),
    };
    const errorMessage = error ? messages[error.id] : undefined;
    const [lastErrorMessage, setLastErrorMessage] = useState(errorMessage);
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
    useLayoutEffect(() => {
        if (errorMessage !== undefined || reducedMotion) setLastErrorMessage(errorMessage);
    }, [errorMessage, reducedMotion]);
    const exiting = !error && !reducedMotion && lastErrorMessage !== undefined;

    const regularNotices = visibleNotices([termsDisclaimer, usageLimits, attachmentPrivacy, createImageModelSwitch, launcherPromo]);
    const requiredNotices = regularNotices[0]?.type === 'required' && !hasBlockingError ? regularNotices : [];
    /** @type {NoticePresentation[]} */
    const notices = error
        ? [...requiredNotices, { type: 'action', icon: 'alert', isError: true, message: errorMessage, secondaryText: null }]
        : regularNotices;
    const topType = notices[0]?.type ?? (exiting ? 'action' : undefined);

    // A hidden drawer measures 0, so reserving for focus-revealed notices only takes room while they show.
    const drawerRef = useReservedHeight(topType === 'required' || (reserveSpace && topType !== undefined), onReservedHeightChange);

    const showNotices = topType !== undefined && (revealed || topType !== 'informational');
    const isRevealed = showNotices || exiting;
    const { tabReadError, clearTabReadError } = tabAttachments;
    const visibleTabReadError = isRevealed && error?.active === tabReadError ? tabReadError : null;
    useEffect(() => {
        if (!visibleTabReadError) return;
        const timer = setTimeout(() => clearTabReadError(visibleTabReadError), ATTACHMENT_ERROR_DURATION);
        return () => clearTimeout(timer);
    }, [visibleTabReadError, clearTabReadError]);

    const [shownAtMount] = useState(isRevealed);

    const launcherPromoVisible = showNotices && launcherPromo !== null && notices.includes(launcherPromo);
    useEffect(() => {
        if (launcherPromoVisible) launcherPromoShown();
        launcherPromoVisibleRef.current = launcherPromoVisible;
        return () => {
            launcherPromoVisibleRef.current = false;
        };
    }, [launcherPromoVisible, launcherPromoShown, launcherPromoVisibleRef]);

    if (!topType) return null;

    const keepComposerFocus = (event) => {
        // Keep the caret in the composer so clicking CTA/dismiss does not hide the drawer first.
        event.preventDefault();
    };

    return (
        <div
            ref={drawerRef}
            class={cn(styles.drawer, shownAtMount && styles.noSlideIn, !isRevealed && styles.hidden)}
            data-testid="notice-drawer"
            role={error ? undefined : 'status'}
            onMouseDown={keepComposerFocus}
        >
            <div class={styles.card}>
                {showNotices && notices.map((presentation, index) => <NoticeRow key={index} presentation={presentation} />)}
                {exiting && (
                    <div
                        class={styles.exitingError}
                        aria-hidden="true"
                        data-notice-exiting=""
                        onAnimationEnd={(event) => {
                            if (event.target === event.currentTarget) setLastErrorMessage(undefined);
                        }}
                    >
                        <div class={styles.exitingErrorClip}>
                            <NoticeRow
                                presentation={{
                                    type: 'action',
                                    icon: 'alert',
                                    isError: true,
                                    message: lastErrorMessage,
                                    secondaryText: null,
                                }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
