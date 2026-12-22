import { LightningElement } from 'lwc';

export default class BoundedLoop extends LightningElement {
    count = 0;

    renderedCallback() {
        if (this.count < 5) {
            this.count++;
        }
    }
}
