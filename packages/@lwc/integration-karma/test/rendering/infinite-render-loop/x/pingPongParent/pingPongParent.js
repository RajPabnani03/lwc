import { LightningElement } from 'lwc';

export default class PingPongParent extends LightningElement {
    value = 0;

    handlePing() {
        this.value++;
    }
}
