import { LightningElement, wire } from 'lwc';

import { adapter } from './adapter';

const symbol = Symbol('please');
const methodSymbol = Symbol('method');

export default class WireComputedKey extends LightningElement {
    symbol = 'nope';
    methodValue = 'unset';

    @wire(adapter, { value: '123' })
    [symbol];

    @wire(adapter, { value: '456' })
    [methodSymbol](val) {
        this.methodValue = val;
    }

    get symbolIdentifier() {
        return this.symbol ?? 'unset';
    }

    get symbolValue() {
        return this[symbol] ?? 'unset';
    }
}
