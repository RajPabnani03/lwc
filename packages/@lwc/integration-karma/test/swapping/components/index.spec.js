import { createElement, swapComponent } from 'lwc';

import Container from 'base/container';
import A from 'base/a';
import B from 'base/b';
import C from 'base/c';
import D from 'base/d';
import E from 'base/e';

// Swapping is only enabled in dev mode
if (process.env.NODE_ENV !== 'production') {
    describe('component swapping', () => {
        it('should work before and after instantiation', async () => {
            expect(swapComponent(A, B)).toBe(true);
            const elm = createElement('x-container', { is: Container });
            document.body.appendChild(elm);
            expect(elm.shadowRoot.firstChild.shadowRoot.firstChild.outerHTML).toBe(
                '<p class="b">b</p>'
            );
            expect(swapComponent(B, C)).toBe(true);
            await Promise.resolve();
            expect(elm.shadowRoot.firstChild.shadowRoot.firstChild.outerHTML).toBe(
                '<p class="c">c</p>'
            );
            expect(swapComponent(C, B)).toBe(true);
            await Promise.resolve();
            expect(elm.shadowRoot.firstChild.shadowRoot.firstChild.outerHTML).toBe(
                '<p class="b">b</p>'
            );
            expect(swapComponent(B, C)).toBe(true);
            await Promise.resolve();
            expect(elm.shadowRoot.firstChild.shadowRoot.firstChild.outerHTML).toBe(
                '<p class="c">c</p>'
            );

            // 20-cycle swap stress test
            const ctors = [
                [C, 'c'],
                [B, 'b'],
                [A, 'a'],
            ];
            let current = ctors[0][0];
            for (let i = 1; i <= 20; i++) {
                const [next, label] = ctors[i % ctors.length];
                expect(swapComponent(current, next)).toBe(true);
                await Promise.resolve();
                expect(elm.shadowRoot.firstChild.shadowRoot.firstChild.outerHTML).toBe(
                    `<p class="${label}">${label}</p>`
                );
                current = next;
            }
        });

        it('should return false for root elements', () => {
            const elm = createElement('x-d', { is: D });
            document.body.appendChild(elm);
            expect(swapComponent(D, E)).toBe(false); // meaning you can reload the page
        });

        it('should throw for invalid old component', () => {
            expect(() => {
                swapComponent(function () {}, D);
            }).toThrow();
        });

        it('should throw for invalid new componeont', () => {
            expect(() => {
                swapComponent(D, function () {});
            }).toThrow();
        });
    });
}
