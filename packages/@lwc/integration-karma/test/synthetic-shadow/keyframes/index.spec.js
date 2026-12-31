import { createElement } from 'lwc';
import A from 'x/a';
import B from 'x/b';
import Multiple from 'x/multiple';

describe('keyframes', () => {
    it('animation applies to element with local keyframes', () => {
        const el = createElement('x-a', { is: A });
        document.body.appendChild(el);

        const div = el.shadowRoot.querySelector('div');

        // if the div is actually animating, then its opacity will be between 0 and 0.9
        expect(parseFloat(getComputedStyle(div).opacity)).toBeLessThan(1);
    });

    it('animation does not apply to element with keyframes from outside element', () => {
        const el = createElement('x-b', { is: B });
        document.body.appendChild(el);

        const div = el.shadowRoot.querySelector('div');

        expect(parseFloat(getComputedStyle(div).opacity)).toEqual(1);
    });

    it('multiple local animations apply to element via shorthand and animation-name (#4112)', () => {
        const el = createElement('x-multiple', { is: Multiple });
        document.body.appendChild(el);

        for (const selector of ['.shorthand', '.longhand']) {
            const div = el.shadowRoot.querySelector(selector);
            const style = getComputedStyle(div);
            const names = style.animationName.split(',').map((s) => s.trim());
            expect(names.length).toBe(2);
            expect(parseFloat(style.opacity)).toBeLessThan(1);
            if (typeof div.getAnimations === 'function') {
                expect(div.getAnimations().length).toBe(2);
            }
        }
    });
});
