import { LightningElement, api } from 'lwc';

export default class ErrorBoundary extends LightningElement {
    @api errorCaught = false;

    errorCallback() {
        this.errorCaught = true;
    }
}
