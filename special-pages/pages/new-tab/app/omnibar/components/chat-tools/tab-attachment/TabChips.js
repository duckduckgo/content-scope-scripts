import { h } from 'preact';
import { useTypedTranslationWith } from '../../../../types';
import { DocumentPdfColorIcon } from '../../../../components/Icons';
import { AttachmentChip } from '../attachments/AttachmentChip';
import { base64ByteLength, formatFileSize, getDomainForDisplay, splitFileName } from '../attachments/attachmentText';
import { TabFavicon } from './TabFavicon';
import styles from './TabChips.module.css';

/**
 * @typedef {typeof import('../../../strings.json')} Strings
 * @typedef {import('./useTabAttachments').AttachedTab} AttachedTab
 */

/**
 * A tab whose read found a PDF looks like a picked PDF. Both states render the same AttachmentChip,
 * so the chip keeps its node, focus and entry animation when the read finishes.
 *
 * @param {object} props
 * @param {AttachedTab} props.tab
 * @param {() => void} props.onRemove
 * @param {string} props.removeLabel
 * @param {number} [props.enteringAnimationDelay]
 */
export function TabChip({ tab, onRemove, removeLabel, enteringAnimationDelay }) {
    const { t } = useTypedTranslationWith(/** @type {Strings} */ ({}));
    const shared = { onRemove, removeLabel, enteringAnimationDelay };
    if (tab.pdfData) {
        const name = tab.title || tab.url;
        // splitFileName strips the last extension, which would cut a title like "Report v1.2" without one.
        const fileName = name.toLowerCase().endsWith('.pdf') ? name : `${name}.pdf`;
        return (
            <AttachmentChip
                attachmentKind="file"
                icon={<DocumentPdfColorIcon width={16} height={16} aria-hidden="true" />}
                title={splitFileName(fileName).stem}
                typeLabel="PDF"
                metadata={formatFileSize(base64ByteLength(tab.pdfData))}
                tooltipLabel={fileName}
                {...shared}
            />
        );
    }
    return (
        <AttachmentChip
            attachmentKind="tab"
            icon={<TabFavicon favicon={tab.favicon} iconSize={16} className={styles.favicon} fallbackClassName={styles.faviconFallback} />}
            title={tab.title}
            typeLabel={t('omnibar_attachmentTypeWebpage')}
            metadata={getDomainForDisplay(tab.url)}
            {...shared}
        />
    );
}
