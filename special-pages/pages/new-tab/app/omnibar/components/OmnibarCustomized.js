import { useTypedTranslationWith } from '../../types.js';
import { useVisibility } from '../../widget-list/widget-config.provider.js';
import { useCustomizer } from '../../customizer/components/CustomizerMenu.js';
import { OmnibarProvider } from './OmnibarProvider.js';
import { h } from 'preact';

import { OmnibarConsumer } from './OmnibarConsumer.js';
import { ModelPicksProvider } from './TabModelPick.js';
import { SearchIcon } from '../../components/Icons.js';
import {
    AttachmentPrivacyGrant,
    FileAttachments,
    ImageAttachments,
    TextPastedAttachments,
    OpenTabsList,
    PersistentModeProvider,
    PersistentTextInputProvider,
    PromptSuggestionOrigins,
    TabAttachments,
} from './PersistentOmnibarValuesProvider.js';

const { Provider: TabAttachmentsProvider } = TabAttachments;
const { Provider: FileAttachmentsProvider } = FileAttachments;
const { Provider: ImageAttachmentsProvider } = ImageAttachments;
const { Provider: TextPastedAttachmentsProvider } = TextPastedAttachments;
const { Provider: OpenTabsListProvider } = OpenTabsList;
const { Provider: AttachmentPrivacyGrantProvider } = AttachmentPrivacyGrant;
const { Provider: PromptSuggestionOriginsProvider } = PromptSuggestionOrigins;

/**
 * @import enStrings from "../strings.json"
 * @typedef {enStrings} Strings
 */

/**
 * Use this when rendered within a widget list.
 *
 * It reaches out to access this widget's global visibility, and chooses
 * whether to incur the side effects (data fetching).
 */
export function OmnibarCustomized() {
    const { t } = useTypedTranslationWith(/** @type {Strings} */ ({}));

    /**
     * The menu title for the omnibar widget.
     */
    const sectionTitle = t('omnibar_menuTitle');

    const { visibility, id, toggle, index } = useVisibility();

    useCustomizer({ title: sectionTitle, id, icon: <SearchIcon />, toggle, visibility: visibility.value, index, enabled: true });

    return (
        <PersistentTextInputProvider>
            <PersistentModeProvider>
                <TabAttachmentsProvider>
                    <OpenTabsListProvider>
                        <FileAttachmentsProvider>
                            <ImageAttachmentsProvider>
                                <TextPastedAttachmentsProvider>
                                    <AttachmentPrivacyGrantProvider>
                                        <PromptSuggestionOriginsProvider>
                                            <OmnibarProvider>
                                                <ModelPicksProvider>
                                                    <OmnibarConsumer />
                                                </ModelPicksProvider>
                                            </OmnibarProvider>
                                        </PromptSuggestionOriginsProvider>
                                    </AttachmentPrivacyGrantProvider>
                                </TextPastedAttachmentsProvider>
                            </ImageAttachmentsProvider>
                        </FileAttachmentsProvider>
                    </OpenTabsListProvider>
                </TabAttachmentsProvider>
            </PersistentModeProvider>
        </PersistentTextInputProvider>
    );
}
