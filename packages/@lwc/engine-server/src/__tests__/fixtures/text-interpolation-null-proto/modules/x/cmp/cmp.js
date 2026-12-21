import { LightningElement } from 'lwc';

export default class TextInterpolationNullProto extends LightningElement {
    nullProtoObj = Object.create(null);
    taggedNullProtoObj = Object.assign(Object.create(null), {
        [Symbol.toStringTag]: 'Custom',
    });
    customToStringNullProtoObj = Object.assign(Object.create(null), {
        toString: () => 'custom-to-string',
    });
}
