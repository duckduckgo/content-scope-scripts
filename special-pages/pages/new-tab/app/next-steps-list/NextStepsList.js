import { h } from 'preact';
import { NextStepsListContext, NextStepsListProvider } from './NextStepsListProvider.js';
import { useContext } from 'preact/hooks';
import { NextStepsListCard } from './components/NextStepsListCard.js';
import { variants, getIconPath } from './next-steps-list.data.js';
import { useTypedTranslationWith } from '../types.js';
import { CustomizerThemesContext } from '../customizer/CustomizerProvider.js';
import { useNewTabPageRebranding } from '../settings.provider.js';

/**
 * @import enStrings from './strings.json';
 */

/**
 * Use this when rendered within a widget list.
 *
 * It reaches out to access this widget's global visibility, and chooses
 * whether to incur the side effects (data fetching).
 */
export function NextStepsListCustomized() {
    return (
        <NextStepsListProvider>
            <NextStepsListConsumer />
        </NextStepsListProvider>
    );
}

/**
 * Use this when you want to render the UI from a context where
 * the service is available.
 *
 * for example:
 *
 * ```jsx
 * <NextStepsListProvider>
 *     <NextStepsListConsumer />
 * </NextStepsListProvider>
 * ```
 */
export function NextStepsListConsumer() {
    const { t } = useTypedTranslationWith(/** @type {enStrings} */ ({}));
    const { state, action, dismiss } = useContext(NextStepsListContext);
    const { main: themeSignal } = useContext(CustomizerThemesContext);
    const theme = themeSignal.value;
    const useRebrandAssets = useNewTabPageRebranding();

    if (state.status === 'ready' && state.data.content && state.data.content.length > 0) {
        // Filter to only known IDs (skip unknown ones), and skip the install card when its title's placeholders can't be filled
        const items = state.data.content.filter(
            (x) =>
                x.id in variants && (x.id !== 'passwordManagerInstall' || (x.replacements?.extensionName && x.replacements?.browserName)),
        );

        // If no known items, don't render
        if (items.length === 0) return null;

        // A card's own replacements fill the placeholders in its copy
        /** @param {typeof items[number]} item */
        const translatorFor = (item) => (/** @type {keyof enStrings} */ id) => t(id, item.replacements);

        const displayedItemId = items[0].id;
        const { title, summary, actionText, icon, imageSize } = variants[displayedItemId](translatorFor(items[0]));
        const iconPath = getIconPath(icon, theme, useRebrandAssets);

        // Get the next card data if there is one (for the stacked card behind)
        let nextCard = null;
        if (items.length > 1) {
            const nextItemId = items[1].id;
            const nextVariant = variants[nextItemId](translatorFor(items[1]));
            const nextIconPath = getIconPath(nextVariant.icon, theme, useRebrandAssets);
            nextCard = {
                itemId: nextItemId,
                title: nextVariant.title,
                description: nextVariant.summary,
                primaryButtonText: nextVariant.actionText,
                secondaryButtonText: t('nextStepsList_maybeLater'),
                imageSrc: items[1].iconUri || nextIconPath,
                fallbackImageSrc: nextIconPath,
                imageSize: nextVariant.imageSize,
            };
        }

        return (
            <NextStepsListCard
                itemId={displayedItemId}
                title={title}
                description={summary}
                primaryButtonText={actionText}
                secondaryButtonText={t('nextStepsList_maybeLater')}
                imageSrc={items[0].iconUri || iconPath}
                fallbackImageSrc={iconPath}
                imageSize={imageSize}
                nextCard={nextCard}
                onPrimaryAction={() => action(displayedItemId)}
                onSecondaryAction={() => dismiss(displayedItemId)}
            />
        );
    }
    return null;
}
