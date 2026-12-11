import { h } from 'preact';
import { useRef } from 'preact/hooks';
import { knownReasons } from '../../paths.js';
import { useGlobalState } from '../../global';
import { Button } from './Button';
import { Container } from './Container';

/**
 * Stand-in labels until the Download reason screen brings the design and translated copy.
 * @type {Record<import('../../types').DownloadReason, string>}
 */
const PLACEHOLDER_LABELS = {
    browserPrivately: 'Browse privately',
    privateAIChat: 'Private AI chat',
    noAI: 'Search without AI',
    blockAds: 'Block ads',
};

/**
 * Bottom bubble content for the downloadReason step: one button per reason native sent, in the page's order.
 * Picking one adds that reason's steps and moves on.
 *
 * @param {object} props
 * @param {(reason: import('../../types').DownloadReason) => void} props.chooseDownloadReason
 * @param {() => void} props.advance
 */
export function DownloadReasonContent({ chooseDownloadReason, advance }) {
    const { reasonPaths } = useGlobalState();
    const chosen = useRef(false);

    /** @param {import('../../types').DownloadReason} reason */
    const choose = (reason) => {
        if (chosen.current) return;
        chosen.current = true;
        chooseDownloadReason(reason);
        advance();
    };

    return (
        <Container>
            {knownReasons(reasonPaths).map((reason) => (
                <Button key={reason} variant="secondary" onClick={() => choose(reason)}>
                    {PLACEHOLDER_LABELS[reason]}
                </Button>
            ))}
        </Container>
    );
}
