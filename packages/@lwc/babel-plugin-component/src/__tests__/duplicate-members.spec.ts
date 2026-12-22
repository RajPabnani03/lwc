/*
 * Copyright (c) 2023, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: MIT
 * For full license text, see the LICENSE file in the repo root or https://opensource.org/licenses/MIT
 */
import { transformSync } from '@babel/core';
import plugin from '../index';

function compile(source: string, filename = 'test.js') {
    transformSync(source, {
        babelrc: false,
        configFile: false,
        filename,
        compact: false,
        plugins: [[plugin, { namespace: 'x', name: 'test' }]],
    });
}

describe('duplicate class member warnings (#5029)', () => {
    let warnSpy: jest.SpyInstance;

    beforeEach(() => {
        warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
        warnSpy.mockRestore();
    });

    it('warns on duplicate property and method', () => {
        compile(`
            import { LightningElement } from 'lwc';
            export default class Test extends LightningElement {
                foo = 1;
                foo() {}
            }
        `);
        expect(warnSpy).toHaveBeenCalledTimes(1);
        expect(warnSpy.mock.calls[0][0]).toContain('LWC1199');
        expect(warnSpy.mock.calls[0][0]).toContain('property and method "foo"');
        expect(warnSpy.mock.calls[0][0]).toContain('test.js)');
    });

    it('warns on duplicate property and getter', () => {
        compile(`
            import { LightningElement } from 'lwc';
            export default class Test extends LightningElement {
                foo;
                get foo() { return 1; }
            }
        `);
        expect(warnSpy).toHaveBeenCalledTimes(1);
        expect(warnSpy.mock.calls[0][0]).toContain('LWC1199');
        expect(warnSpy.mock.calls[0][0]).toContain('property and getter/setter "foo"');
    });

    it('warns on duplicate property and setter', () => {
        compile(`
            import { LightningElement } from 'lwc';
            export default class Test extends LightningElement {
                foo;
                set foo(v) {}
            }
        `);
        expect(warnSpy).toHaveBeenCalledTimes(1);
        expect(warnSpy.mock.calls[0][0]).toContain('LWC1199');
        expect(warnSpy.mock.calls[0][0]).toContain('property and getter/setter "foo"');
    });

    it('warns on duplicate method and getter/setter', () => {
        compile(`
            import { LightningElement } from 'lwc';
            export default class Test extends LightningElement {
                get foo() { return 1; }
                foo() {}
            }
        `);
        expect(warnSpy).toHaveBeenCalledTimes(1);
        expect(warnSpy.mock.calls[0][0]).toContain('LWC1199');
        expect(warnSpy.mock.calls[0][0]).toContain('getter/setter and method "foo"');
    });

    it('does not warn on matching getter and setter pair', () => {
        compile(`
            import { LightningElement } from 'lwc';
            export default class Test extends LightningElement {
                get foo() { return 1; }
                set foo(v) {}
            }
        `);
        expect(warnSpy).not.toHaveBeenCalled();
    });

    it('does not warn on classes without a superclass', () => {
        compile(`
            export class Helper {
                foo = 1;
                foo() {}
            }
        `);
        expect(warnSpy).not.toHaveBeenCalled();
    });

    it('does not warn on static vs instance members with the same name', () => {
        compile(`
            import { LightningElement } from 'lwc';
            export default class Test extends LightningElement {
                static foo = 1;
                foo() {}
            }
        `);
        expect(warnSpy).not.toHaveBeenCalled();
    });

    it('does not warn on computed members or private fields with the same name', () => {
        compile(`
            import { LightningElement } from 'lwc';
            const foo = Symbol('foo');
            export default class Test extends LightningElement {
                #foo = 1;
                [foo]() {}
                foo = 2;
            }
        `);
        expect(warnSpy).not.toHaveBeenCalled();
    });
});
