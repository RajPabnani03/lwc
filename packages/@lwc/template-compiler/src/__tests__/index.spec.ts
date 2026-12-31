/*
 * Copyright (c) 2018, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: MIT
 * For full license text, see the LICENSE file in the repo root or https://opensource.org/licenses/MIT
 */
import { DiagnosticLevel } from '@lwc/errors';
import compile, { Config, parse } from '../index';

describe('option validation', () => {
    it('validated presence of options', () => {
        expect(() => {
            // @ts-ignore
            compile(`<template></template>`);
        }).toThrow(/Compiler options must be an object/);
    });

    it('throws for unknown compiler option', () => {
        expect(() => {
            compile(`<template></template>`, { foo: true } as any);
        }).toThrow(/Unknown option property foo/);
    });
});

describe('parse', () => {
    it('returns the AST root on successful invocation', () => {
        const res = parse(`<template>Hello world!</template>`);

        expect(res.root).toBeDefined();
        expect(res.warnings).toHaveLength(0);
    });

    it('returns diagnostics on failed invocation', () => {
        const res = parse(`<template>Hello world!`);

        expect(res.root).not.toBeDefined();
        expect(res.warnings).toHaveLength(1);
    });

    describe('apiVersion', () => {
        const configs: { name: string; config: Config }[] = [
            { name: '58', config: { apiVersion: 58 } },
            { name: '59', config: { apiVersion: 59 } },
            { name: 'undefined', config: { apiVersion: undefined } },
            // someone may pass us null despite the types
            { name: 'null', config: { apiVersion: null } as unknown as Config },
            { name: 'unspecified', config: {} },
        ];
        configs.forEach(({ name, config }) => {
            it(`parse() with double </template> with config=${name}`, () => {
                const result = parse('<template></template></template>', config);
                const expectWarning = config.apiVersion === 58; // null/undefined/unspecified is treated as latest
                expect(result.warnings.length).toBe(1);
                expect(result.warnings[0].level).toBe(
                    expectWarning ? DiagnosticLevel.Warning : DiagnosticLevel.Error
                );
                expect(result.warnings[0].code).toBe(expectWarning ? 1148 : 1058);
                expect(result.warnings[0].message).toContain(
                    'end-tag-without-matching-open-element'
                );
            });
        });
    });

    describe('enableStaticContentOptimization: ', () => {
        const configs: { name: string; config: Config; expected: boolean }[] = [
            {
                name: 'undefined',
                config: { enableStaticContentOptimization: undefined },
                expected: false,
            },
            { name: 'false', config: { enableStaticContentOptimization: false }, expected: false },
            { name: 'true', config: { enableStaticContentOptimization: true }, expected: true },
            { name: 'unspecified', config: {}, expected: true },
        ];
        configs.forEach(({ name, config, expected }) => {
            it(name, () => {
                const template = `<template><img src="http://example.com/img.png" crossorigin="anonymous"></template>`;
                const { code, warnings } = compile(template, config);
                expect(warnings.length).toBe(0);
                if (expected) {
                    expect(code).toContain('<img');
                } else {
                    expect(code).not.toContain('<img');
                }
            });
        });
    });

    describe('complex expressions on static nodes (#3618)', () => {
        it('does not double-bind $cmp on event handlers of static elements', () => {
            const template = `
                <template>
                    <template for:each={rows} for:item="row">
                        <div key={row.id}>
                            <a onclick={() => one(row)}>{row.label}</a>
                            <a onclick={() => two(row)}>two</a>
                        </div>
                    </template>
                </template>
            `;
            const { code, warnings } = compile(template, {
                experimentalComplexExpressions: true,
                enableStaticContentOptimization: true,
            });
            expect(warnings.length).toBe(0);
            expect(code).not.toContain('$cmp.$cmp');
            expect(code).toContain('$cmp.one(row)');
            expect(code).toContain('$cmp.two(row)');
        });

        it('handles nested for:each, shadowed params, static siblings, and executes cleanly', () => {
            const template = `
                <template>
                    <template for:each={groups} for:item="group">
                        <section key={group.id}>
                            <template for:each={group.rows} for:item="row">
                                <div key={row.id}>
                                    <a onclick={() => one(group, row)}>{row.label}</a>
                                    <a onclick={() => two(group, row)} ondblclick={() => three(row)}>static</a>
                                    <button onclick={(row) => four(row)}>shadow</button>
                                </div>
                            </template>
                        </section>
                    </template>
                </template>
            `;
            const { code, warnings } = compile(template, {
                experimentalComplexExpressions: true,
                enableStaticContentOptimization: true,
            });
            expect(warnings.length).toBe(0);
            expect(code).not.toContain('$cmp.$cmp');
            expect(code).toContain('$cmp.one(group, row)');
            expect(code).toContain('$cmp.two(group, row)');
            expect(code).toContain('$cmp.three(row)');
            expect(code).toContain('$cmp.four(row)');
            expect(code).not.toContain('$cmp.four($cmp.row)');
        });

        it('compiles repeated template invocations without mutating shared AST', () => {
            const template = `
                <template>
                    <div lwc:if={show}>
                        <button onclick={() => act(value)}>go</button>
                    </div>
                </template>
            `;
            const first = compile(template, {
                experimentalComplexExpressions: true,
                enableStaticContentOptimization: true,
            });
            const second = compile(template, {
                experimentalComplexExpressions: true,
                enableStaticContentOptimization: false,
            });
            expect(first.warnings.length).toBe(0);
            expect(second.warnings.length).toBe(0);
            expect(first.code).not.toContain('$cmp.$cmp');
            expect(second.code).not.toContain('$cmp.$cmp');
            expect(first.code).toContain('$cmp.act($cmp.value)');
            expect(second.code).toContain('$cmp.act($cmp.value)');
        });
    });
});
