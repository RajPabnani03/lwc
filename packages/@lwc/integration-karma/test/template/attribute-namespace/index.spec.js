import { createElement } from 'lwc';
import Component from 'x/component';

describe('attribute with namespace', () => {
    it('correctly renders xml:* and xlink:* attributes', async () => {
        const elm = createElement('x-component', { is: Component });
        elm.title = 'foo';
        elm.lang = 'en-US';
        document.body.appendChild(elm);
        await Promise.resolve();

        // svg namespace
        expect(elm.shadowRoot.querySelector('image').getAttribute('xlink:title')).toBe('foo');
        // xml namespace
        expect(elm.shadowRoot.querySelector('label').getAttribute('xml:lang')).toBe('en-US');
        // xmlns:xlink on dynamic svg (#3779)
        const dynamicSvg = elm.shadowRoot.querySelector('svg[data-dynamic]');
        expect(dynamicSvg.getAttribute('xmlns:xlink')).toBe('http://www.w3.org/1999/xlink');
        expect(dynamicSvg.getAttributeNS('http://www.w3.org/2000/xmlns/', 'xlink')).toBe(
            'http://www.w3.org/1999/xlink'
        );

        // Toggle dynamic values repeatedly without losing xmlns:xlink or throwing
        for (let i = 0; i < 10; i++) {
            elm.title = `title-${i}`;
            elm.lang = `lang-${i}`;
            await Promise.resolve();
            expect(dynamicSvg.getAttribute('data-dynamic')).toBe(`title-${i}`);
            expect(dynamicSvg.getAttribute('xmlns:xlink')).toBe('http://www.w3.org/1999/xlink');
            expect(dynamicSvg.getAttributeNS('http://www.w3.org/2000/xmlns/', 'xlink')).toBe(
                'http://www.w3.org/1999/xlink'
            );
            expect(elm.shadowRoot.querySelector('image').getAttribute('xlink:title')).toBe(
                `title-${i}`
            );
            expect(elm.shadowRoot.querySelector('label').getAttribute('xml:lang')).toBe(
                `lang-${i}`
            );
        }
    });
});
