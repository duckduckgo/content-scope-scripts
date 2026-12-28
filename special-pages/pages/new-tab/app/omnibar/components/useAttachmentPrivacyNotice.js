import { h } from 'preact';
import { useContext, useEffect } from 'preact/hooks';
import { Trans } from '../../../../../shared/components/TranslationsProvider.js';
import { useTypedTranslationWith } from '../../types';
import { OmnibarContext } from './OmnibarProvider';
import { AttachmentPrivacyGrant } from './PersistentOmnibarValuesProvider.js';
import { useAttachmentsContext } from './chat-tools/attachments/AttachmentsProvider';

/** @typedef {typeof import('../strings.json')} Strings */

/** @param {boolean} [suppressed] @returns {import('./NoticeDrawer.js').NoticePresentation | null} */
export function useAttachmentPrivacyNotice(suppressed = false) {
    const { t } = useTypedTranslationWith(/** @type {Strings} */ ({}));
    const { state, attachmentPrivacyDisclaimerShown, openAttachmentPrivacyLearnMore } = useContext(OmnibarContext);
    const { imageState, fileState, tabId } = useAttachmentsContext();
    const allowed = state.config?.showAttachmentPrivacyDisclaimer === true;
    const blocked = state.config?.usageLimits?.blocksPrompt === true;
    const [granted, setGranted] = AttachmentPrivacyGrant.useStateWithLocalPersistence(tabId);
    /** @type {'image' | 'file' | null} */
    let attachmentKind = null;
    if (imageState.attachedImages.length > 0) {
        attachmentKind = 'image';
    } else if (fileState.attachedFiles.length > 0) {
        attachmentKind = 'file';
    }

    useEffect(() => {
        if (attachmentKind === null) {
            if (granted) setGranted(false);
            return;
        }
        if (granted || !allowed || blocked || suppressed) return;
        setGranted(true);
        attachmentPrivacyDisclaimerShown(attachmentKind);
    }, [attachmentKind, granted, allowed, blocked, suppressed, setGranted, attachmentPrivacyDisclaimerShown]);

    const messageValues = {
        button: {
            click: () => {
                if (attachmentKind) openAttachmentPrivacyLearnMore(attachmentKind);
            },
        },
    };

    // Keep the final allowed display visible after native disables future ones.
    const presentation =
        attachmentKind && (granted || allowed) && !blocked && !suppressed
            ? {
                  type: /** @type {const} */ ('required'),
                  message: <Trans str={t('omnibar_attachmentPrivacyDisclaimer')} values={messageValues} />,
                  secondaryText: '',
                  messageId: 'omnibar-attachment-privacy-disclaimer',
                  muted: true,
                  icon: /** @type {const} */ ('info'),
              }
            : null;

    return presentation;
}
