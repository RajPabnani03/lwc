import { LightningElement } from 'lwc';

export default class DirectLoop extends LightningElement {
    count = 0;

    renderedCallback() {
        this.count++;
    }
}
