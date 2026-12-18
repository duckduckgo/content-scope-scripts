import { h } from 'preact';
import { useTypedTranslationWith } from '../../../../types';
import { AttachmentChip } from '../attachments/AttachmentChip';
import { getDomainForDisplay } from '../attachments/attachmentText';
import { PdfFileChip } from '../file-attachment/PdfFileChip';
import { TabFavicon } from './TabFavicon';
import styles from './TabChips.module.css';

/**
 * @typedef {typeof import('../../../strings.json')} Strings
 * @typedef {import('./useTabAttachments').AttachedTab} AttachedTab
 */

/**
 * @param {object} props
 * @param {AttachedTab} props.tab
 * @param {() => void} props.onRemove
 * @param {string} props.removeLabel
 * @param {number} [props.enteringAnimationDelay]
 */
export function TabChip({ tab, onRemove, removeLabel, enteringAnimationDelay }) {
    const { t } = useTypedTranslationWith(/** @type {Strings} */ ({}));
    if (tab.pdfData) {
        // PdfFileChip strips the last extension, which would cut a title like "Report v1.2" without one.
        const fileName = tab.title.toLowerCase().endsWith('.pdf') ? tab.title : `${tab.title}.pdf`;
        const file = { fileName, data: tab.pdfData, mimeType: 'application/pdf', addedAtRelative: tab.addedAtRelative };
        return <PdfFileChip file={file} onRemove={onRemove} removeLabel={removeLabel} enteringAnimationDelay={enteringAnimationDelay} />;
    }
    return (
        <AttachmentChip
            attachmentKind="tab"
            icon={<TabFavicon favicon={tab.favicon} iconSize={16} className={styles.favicon} fallbackClassName={styles.faviconFallback} />}
            title={tab.title}
            typeLabel={t('omnibar_attachmentTypeWebpage')}
            metadata={getDomainForDisplay(tab.url)}
            onRemove={onRemove}
            removeLabel={removeLabel}
            enteringAnimationDelay={enteringAnimationDelay}
        />
    );
}
