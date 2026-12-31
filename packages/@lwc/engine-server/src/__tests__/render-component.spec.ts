/*
 * Copyright (c) 2020, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: MIT
 * For full license text, see the LICENSE file in the repo root or https://opensource.org/licenses/MIT
 */

import { renderComponent, LightningElement, registerTemplate } from '../index';

class Test extends LightningElement {}

describe('renderComponent', () => {
    it('returns the rendered tree as string', () => {
        expect(renderComponent('x-test', Test)).toBe(
            '<x-test><template shadowroot="open"></template></x-test>'
        );
    });

    it.each([undefined, null, 1, {}, () => {}])(
        'asserts the first parameter is a string (type: %p)',
        (value) => {
            expect(() => renderComponent(value as any, Test, {})).toThrow(
                `"renderComponent" expects a string as the first parameter but instead received ${value}.`
            );
        }
    );

    it.each([undefined, null, 1, 'test', {}])(
        'asserts the seconds parameter is a function (type: %p)',
        (value) => {
            expect(() => renderComponent('x-test', value as any, {})).toThrow(
                `"renderComponent" expects a valid component constructor as the second parameter but instead received ${value}.`
            );
        }
    );

    it.each([null, 1, 'test', () => {}])(
        'asserts the third parameter is an object (type: %p)',
        (value) => {
            expect(() => renderComponent('x-test', Test, value as any)).toThrow(
                `"renderComponent" expects an object as the third parameter but instead received ${value}.`
            );
        }
    );

    it('removes only the matching attribute and namespace with removeAttributeNS', () => {
        class RemoveAttrNs extends LightningElement {
            connectedCallback() {
                this.setAttribute('data-a', '1');
                this.setAttribute('data-b', '2');
                this.setAttribute('data-c', '3');
                this.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#foo');
                this.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:title', 'bar');
                this.setAttributeNS(null, 'xlink:href', 'plain');

                this.removeAttributeNS(null, 'data-b');
                this.removeAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href');
            }
        }

        expect(renderComponent('x-remove-attr-ns', RemoveAttrNs)).toBe(
            '<x-remove-attr-ns data-a="1" data-c="3" xlink:title="bar" xlink:href="plain">' +
                '<template shadowroot="open"></template>' +
                '</x-remove-attr-ns>'
        );
    });

    it('stringifies updated attribute values in setAttribute', () => {
        class UpdateAttr extends LightningElement {
            connectedCallback() {
                this.setAttribute('data-num', 1 as any);
                this.setAttribute('data-num', 2 as any);
            }
        }

        expect(renderComponent('x-update-attr', UpdateAttr)).toBe(
            '<x-update-attr data-num="2"><template shadowroot="open"></template></x-update-attr>'
        );
    });

    it('renders Object.create(null) and related edge cases in dynamic text (#4785)', () => {
        const makeCmp = (value: any) => {
            const tmpl = registerTemplate(($api: any) => [$api.t($api.d(value))]);
            tmpl.stylesheets = [];
            return class DynamicTextCmp extends LightningElement {
                render() {
                    return tmpl;
                }
            };
        };

        const renderValue = (value: any) =>
            renderComponent('x-dyn', makeCmp(value)).replace(
                /^<x-dyn><template shadowroot="open">(.*)<\/template><\/x-dyn>$/,
                '$1'
            );

        expect(renderValue(Object.create(null))).toBe('[object Object]');
        expect(renderValue([Object.create(null), 'a'])).toBe('[object Object],a');
        expect(renderValue(Object.assign(Object.create(null), { toString: () => 'custom' }))).toBe(
            'custom'
        );
        expect(
            renderValue(Object.assign(Object.create(null), { [Symbol.toPrimitive]: () => 'prim' }))
        ).toBe('prim');
        expect(
            renderValue(Object.assign(Object.create(null), { [Symbol.toStringTag]: 'CustomTag' }))
        ).toBe('[object CustomTag]');
        expect(renderValue(null)).toBe(renderValue(''));
        expect(renderValue(undefined)).toBe(renderValue(''));
        expect(renderValue(Symbol('foo'))).toBe('Symbol(foo)');

        const boom = new Error('boom');
        expect(() =>
            renderValue({
                toString() {
                    throw boom;
                },
            })
        ).toThrow(boom);
        expect(() =>
            renderValue({
                [Symbol.toPrimitive]() {
                    throw boom;
                },
            })
        ).toThrow(boom);
        expect(() =>
            renderValue(
                Object.assign(Object.create(null), {
                    toString() {
                        throw boom;
                    },
                })
            )
        ).toThrow(boom);
    });
});
