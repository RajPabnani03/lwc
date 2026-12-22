import { LightningElement, api } from 'lwc';

export default class PingPongChild extends LightningElement {
    @api value = 0;

    renderedCallback() {
        this.dispatchEvent(new CustomEvent('ping'));
    }
}
