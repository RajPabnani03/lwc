import { createElement } from 'lwc';

import DirectLoop from 'x/directLoop';
import BoundedLoop from 'x/boundedLoop';
import MacrotaskReset from 'x/macrotaskReset';
import PingPongParent from 'x/pingPongParent';
import ErrorBoundary from 'x/errorBoundary';

const nextMacrotask = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('infinite render loop detection', () => {
    it('allows bounded loops inside renderedCallback', async () => {
        const elm = createElement('x-bounded-loop', { is: BoundedLoop });
        document.body.appendChild(elm);

        await nextMacrotask();

        expect(elm.shadowRoot.textContent).toBe('5');
        elm.remove();
    });

    if (process.env.NODE_ENV !== 'production') {
        let originalOnError;
        let caughtErrors;
        let onError;
        let onRejection;

        beforeEach(() => {
            originalOnError = window.onerror;
            window.onerror = () => {};
            caughtErrors = [];
            onError = (event) => {
                event.preventDefault();
                caughtErrors.push(event.error || event);
            };
            onRejection = (event) => {
                event.preventDefault();
                caughtErrors.push(event.reason);
            };
            window.addEventListener('error', onError);
            window.addEventListener('unhandledrejection', onRejection);
        });

        afterEach(async () => {
            await nextMacrotask();
            await nextMacrotask();
            window.removeEventListener('error', onError);
            window.removeEventListener('unhandledrejection', onRejection);
            window.onerror = originalOnError;
        });

        it('throws on direct infinite loop in renderedCallback', async () => {
            const elm = createElement('x-direct-loop', { is: DirectLoop });
            document.body.appendChild(elm);

            await nextMacrotask();
            await nextMacrotask();

            expect(caughtErrors.length).toBeGreaterThanOrEqual(1);
            const error = caughtErrors[0];
            expect(error.message).toMatch(/Maximum re-render depth \(1000\) exceeded/);
            expect(error.message).toContain('renderedCallback()');
            expect(error.wcStack).toContain('<x-direct-loop>');

            elm.remove();
        });

        it('throws on parent-child ping-pong infinite loop', async () => {
            const elm = createElement('x-ping-pong-parent', { is: PingPongParent });
            document.body.appendChild(elm);

            await nextMacrotask();
            await nextMacrotask();

            expect(caughtErrors.length).toBeGreaterThanOrEqual(1);
            const error = caughtErrors[0];
            expect(error.message).toMatch(/Maximum re-render depth \(1000\) exceeded/);
            expect(error.wcStack).toContain('<x-ping-pong-parent>');

            elm.remove();
        });

        it('resets per-VM render count across separate macrotasks', async () => {
            const elm = createElement('x-macrotask-reset', { is: MacrotaskReset });
            document.body.appendChild(elm);

            await nextMacrotask();
            await nextMacrotask();

            expect(elm.shadowRoot.textContent).toBe('600/600');
            expect(caughtErrors.length).toBe(0);

            elm.target = 1200;

            await nextMacrotask();
            await nextMacrotask();

            expect(elm.shadowRoot.textContent).toBe('1200/1200');
            expect(caughtErrors.length).toBe(0);

            elm.remove();
        });

        it('is not swallowed by an ancestor errorCallback', async () => {
            const elm = createElement('x-error-boundary', { is: ErrorBoundary });
            document.body.appendChild(elm);

            await nextMacrotask();
            await nextMacrotask();

            expect(elm.errorCaught).toBe(false);
            expect(caughtErrors.length).toBeGreaterThanOrEqual(1);
            const error = caughtErrors[0];
            expect(error.message).toMatch(/Maximum re-render depth \(1000\) exceeded/);
            expect(error.wcStack).toContain('<x-error-boundary>');
            expect(error.wcStack).toContain('<x-direct-loop>');

            elm.remove();
        });
    }
});
