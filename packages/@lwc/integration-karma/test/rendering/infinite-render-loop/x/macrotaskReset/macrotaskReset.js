import { LightningElement, api } from 'lwc';

export default class MacrotaskReset extends LightningElement {
    count = 0;
    @api target = 600;

    renderedCallback() {
        if (this.count < this.target) {
            this.count++;
        }
    }
}
