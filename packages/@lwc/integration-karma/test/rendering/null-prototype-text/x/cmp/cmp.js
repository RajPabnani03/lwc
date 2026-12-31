import { LightningElement, api, track } from 'lwc';

export default class extends LightningElement {
    plain = Object.create(null);
    nested = Object.create(Object.create(null));
    @track tracked = Object.create(null);
    arr = [Object.create(null), 'ok', Object.create(Object.create(null))];
    @api dynamic = Object.create(null);
}
