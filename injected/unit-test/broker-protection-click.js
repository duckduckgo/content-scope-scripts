import { JSDOM } from 'jsdom';
import { click } from '../src/features/broker-protection/actions/click.js';
import { ErrorResponse, SuccessResponse } from '../src/features/broker-protection/types.js';
import { recordClick } from '../src/features/broker-protection/assist/visualizer.js';

describe('click', () => {
    it('does not report a disabled control it skips silently as clicked', () => {
        const doc = new JSDOM('<button id="go" disabled>Remove</button>').window.document;
        const onClick = jasmine.createSpy('onClick');
        const action = { id: 'c', actionType: 'click', elements: [{ type: 'button', selector: '#go', failSilently: true }] };

        const response = click(action, {}, doc, onClick);

        expect('success' in response).toBe(true);
        expect(onClick).not.toHaveBeenCalled();
    });

    it('reports an enabled control it clicks', () => {
        const doc = new JSDOM('<button id="go">Remove</button>').window.document;
        const onClick = jasmine.createSpy('onClick');
        const action = { id: 'c', actionType: 'click', elements: [{ type: 'button', selector: '#go' }] };

        click(action, {}, doc, onClick);

        expect(onClick).toHaveBeenCalledOnceWith(doc.getElementById('go'));
    });

    it('reports a control before clicking it, so a control its click removes is still reported in place', () => {
        const doc = new JSDOM('<button id="go">Close</button>').window.document;
        const go = /** @type {HTMLElement} */ (doc.getElementById('go'));
        go.addEventListener('click', () => go.remove());
        /** @type {boolean[]} */
        const connected = [];
        const action = { id: 'c', actionType: 'click', elements: [{ type: 'button', selector: '#go' }] };

        click(action, {}, doc, (element) => connected.push(element.isConnected));

        expect(connected).toEqual([true]);
        expect(go.isConnected).toBe(false);
    });

    it('still clicks a control whose box the visualizer cannot read', () => {
        const doc = new JSDOM('<button id="go">Remove</button>').window.document;
        const go = /** @type {HTMLElement} */ (doc.getElementById('go'));
        go.getBoundingClientRect = () => {
            throw new Error('page broke getBoundingClientRect');
        };
        const clickSpy = spyOn(go, 'click').and.callThrough();
        /** @type {ReturnType<typeof recordClick>[]} */
        const clicked = [];
        const action = { id: 'c', actionType: 'click', elements: [{ type: 'button', selector: '#go' }] };

        const response = click(action, {}, doc, (element) => clicked.push(recordClick(element)));

        expect(clickSpy).toHaveBeenCalledTimes(1);
        expect(response).toEqual(new SuccessResponse({ actionID: 'c', actionType: 'click', response: null }));
        expect(clicked).toEqual([{ element: go, box: null }]);
    });

    describe('without onClick', () => {
        function setup(html) {
            const doc = new JSDOM(html).window.document;
            const target = doc.getElementById('go');
            if (!target) {
                throw new Error('missing #go');
            }
            const clickSpy = spyOn(target, 'click').and.callThrough();
            return { doc, clickSpy };
        }

        it('clicks an enabled control once and succeeds', () => {
            const { doc, clickSpy } = setup('<button id="go">Remove</button>');
            const action = { id: 'c', actionType: 'click', elements: [{ type: 'button', selector: '#go' }] };

            const response = click(action, {}, doc);

            expect(clickSpy).toHaveBeenCalledTimes(1);
            expect(response).toEqual(new SuccessResponse({ actionID: 'c', actionType: 'click', response: null }));
        });

        it('clicks an element without a disabled property once and succeeds', () => {
            const { doc, clickSpy } = setup('<a id="go" href="#">Remove</a>');
            const action = { id: 'c', actionType: 'click', elements: [{ type: 'button', selector: '#go' }] };

            const response = click(action, {}, doc);

            expect(clickSpy).toHaveBeenCalledTimes(1);
            expect(response).toEqual(new SuccessResponse({ actionID: 'c', actionType: 'click', response: null }));
        });

        it('returns an error for a disabled control without failSilently and does not click it', () => {
            const { doc, clickSpy } = setup('<button id="go" disabled>Remove</button>');
            const action = { id: 'c', actionType: 'click', elements: [{ type: 'button', selector: '#go' }] };

            const response = click(action, {}, doc);

            expect(clickSpy).not.toHaveBeenCalled();
            expect(response).toEqual(new ErrorResponse({ actionID: 'c', message: "could not click disabled element #go'!" }));
        });

        it('still calls click on a disabled control with failSilently and succeeds', () => {
            const { doc, clickSpy } = setup('<button id="go" disabled>Remove</button>');
            const action = { id: 'c', actionType: 'click', elements: [{ type: 'button', selector: '#go', failSilently: true }] };

            const response = click(action, {}, doc);

            expect(clickSpy).toHaveBeenCalledTimes(1);
            expect(response).toEqual(new SuccessResponse({ actionID: 'c', actionType: 'click', response: null }));
        });
    });
});
