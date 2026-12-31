import { createElement, swapStyle } from 'lwc';
import Simple from 'base/simple';
import Dual from 'base/dual';

const { blockStyle, inlineStyle, noneStyle } = Simple;
const { redStyle, blueStyle, flexStyle, gridStyle } = Dual;

// Swapping is only enabled in dev mode
if (process.env.NODE_ENV !== 'production') {
    describe('style swapping', () => {
        it('should work with components with implicit style definition and cyclic stress swaps', async () => {
            const elm = createElement('x-simple', { is: Simple });
            document.body.appendChild(elm);
            const p = () => elm.shadowRoot.querySelector('.simple');

            expect(getComputedStyle(p()).display).toBe(
                'block',
                'the default display should be block'
            );

            swapStyle(blockStyle[0], inlineStyle[0]);
            await Promise.resolve();
            expect(getComputedStyle(p()).display).toBe('inline');

            swapStyle(inlineStyle[0], noneStyle[0]);
            await Promise.resolve();
            expect(getComputedStyle(p()).display).toBe('none');

            swapStyle(noneStyle[0], blockStyle[0]);
            await Promise.resolve();
            expect(getComputedStyle(p()).display).toBe('block');

            swapStyle(blockStyle[0], inlineStyle[0]);
            await Promise.resolve();
            expect(getComputedStyle(p()).display).toBe('inline');

            // 30-step cyclic swap stress test
            const styles = [
                [inlineStyle[0], 'inline'],
                [noneStyle[0], 'none'],
                [blockStyle[0], 'block'],
            ];
            let current = styles[0][0];
            for (let i = 1; i <= 30; i++) {
                const [next, expected] = styles[i % styles.length];
                swapStyle(current, next);
                await Promise.resolve();
                expect(getComputedStyle(p()).display).toBe(expected);
                current = next;
            }

            // Synchronous chain before flushing microtasks
            swapStyle(current, inlineStyle[0]);
            swapStyle(inlineStyle[0], noneStyle[0]);
            swapStyle(noneStyle[0], blockStyle[0]);
            swapStyle(blockStyle[0], inlineStyle[0]);
            await Promise.resolve();
            expect(getComputedStyle(p()).display).toBe('inline');
        });

        it('should handle swapping two distinct stylesheets synchronously on the same component', async () => {
            const elm = createElement('x-dual', { is: Dual });
            document.body.appendChild(elm);
            const p = () => elm.shadowRoot.querySelector('.dual');

            expect(getComputedStyle(p()).color).toBe('rgb(255, 0, 0)');
            expect(getComputedStyle(p()).display).toBe('flex');

            swapStyle(redStyle[0], blueStyle[0]);
            swapStyle(flexStyle[0], gridStyle[0]);
            await Promise.resolve();

            expect(getComputedStyle(p()).color).toBe('rgb(0, 0, 255)');
            expect(getComputedStyle(p()).display).toBe('grid');

            // Swap both back synchronously
            swapStyle(blueStyle[0], redStyle[0]);
            swapStyle(gridStyle[0], flexStyle[0]);
            await Promise.resolve();

            expect(getComputedStyle(p()).color).toBe('rgb(255, 0, 0)');
            expect(getComputedStyle(p()).display).toBe('flex');
        });
    });
}
