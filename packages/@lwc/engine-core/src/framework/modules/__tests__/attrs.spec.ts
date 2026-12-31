/*
 * Copyright (c) 2023, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: MIT
 * For full license text, see the LICENSE file in the repo root or https://opensource.org/licenses/MIT
 */
import { XML_NAMESPACE, XLINK_NAMESPACE } from '@lwc/shared';
import { patchAttributes } from '../attrs';
import type { RendererAPI } from '../../renderer';
import type { VBaseElement } from '../../vnodes';

function createMockRenderer() {
    return {
        setAttribute: jest.fn(),
        removeAttribute: jest.fn(),
        setProperty: jest.fn(),
    } as unknown as RendererAPI;
}

function createVNode(
    attrs: Record<string, string | null | undefined>,
    elm: any = {}
): VBaseElement {
    return {
        elm,
        data: { attrs },
    } as unknown as VBaseElement;
}

describe('patchAttributes namespaces', () => {
    it('sets XML_NAMESPACE for xml:* attributes', () => {
        const renderer = createMockRenderer();
        const vnode = createVNode({ 'xml:lang': 'en-US' });

        patchAttributes(null, vnode, renderer);

        expect(renderer.setAttribute).toHaveBeenCalledWith(
            vnode.elm,
            'xml:lang',
            'en-US',
            XML_NAMESPACE
        );
    });

    it('sets XLINK_NAMESPACE for xlink:* attributes', () => {
        const renderer = createMockRenderer();
        const vnode = createVNode({ 'xlink:href': '#icon' });

        patchAttributes(null, vnode, renderer);

        expect(renderer.setAttribute).toHaveBeenCalledWith(
            vnode.elm,
            'xlink:href',
            '#icon',
            XLINK_NAMESPACE
        );
    });

    it('sets XMLNS_NAMESPACE for xmlns:xlink and other xmlns:* attributes', () => {
        const renderer = createMockRenderer();
        const vnode = createVNode({
            'xmlns:xlink': 'http://www.w3.org/1999/xlink',
            'xmlns:custom': 'http://example.com/custom',
        });

        patchAttributes(null, vnode, renderer);

        expect(renderer.setAttribute).toHaveBeenCalledWith(
            vnode.elm,
            'xmlns:xlink',
            'http://www.w3.org/1999/xlink',
            'http://www.w3.org/2000/xmlns/'
        );
        expect(renderer.setAttribute).toHaveBeenCalledWith(
            vnode.elm,
            'xmlns:custom',
            'http://example.com/custom',
            'http://www.w3.org/2000/xmlns/'
        );
    });

    it('does not misclassify non-xml/xlink attributes that happen to have a colon at index 3 or 5', () => {
        const renderer = createMockRenderer();
        const vnode = createVNode({
            'foo:bar': '1',
            'abcde:f': '2',
        });

        patchAttributes(null, vnode, renderer);

        expect(renderer.setAttribute).toHaveBeenCalledWith(vnode.elm, 'foo:bar', '1');
        expect(renderer.setAttribute).toHaveBeenCalledWith(vnode.elm, 'abcde:f', '2');
    });
});
