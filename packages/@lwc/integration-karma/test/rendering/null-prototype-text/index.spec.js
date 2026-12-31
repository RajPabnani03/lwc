import { createElement } from 'lwc';
import Cmp from 'x/cmp';

describe('null-prototype objects in dynamic text (#4785)', () => {
    it('renders Object.create(null), nested chains, @track proxies, and arrays', async () => {
        const elm = createElement('x-cmp', { is: Cmp });
        document.body.appendChild(elm);

        const text = (sel) => elm.shadowRoot.querySelector(sel).textContent;

        expect(text('.plain')).toBe('[object Object]');
        expect(text('.nested')).toBe('[object Object]');
        expect(text('.tracked')).toBe('[object Object]');
        expect(text('.arr')).toBe('[object Object],ok,[object Object]');
        expect(text('.dynamic')).toBe('[object Object]');

        const transitions = [
            ['hello', 'hello'],
            [null, ''],
            [Object.assign(Object.create(null), { [Symbol.toStringTag]: 'Tag' }), '[object Tag]'],
            [undefined, ''],
            [Object.create(null), '[object Object]'],
            [42, '42'],
        ];
        for (const [val, expected] of transitions) {
            elm.dynamic = val;
            await Promise.resolve();
            expect(text('.dynamic')).toBe(expected);
        }
    });
});
