import { registerDecorators as _registerDecorators, registerComponent as _registerComponent, LightningElement } from "lwc";
import _tmpl from "./test.html";
import { getFoo } from "data-service";
const sym = Symbol("foo");
class Test extends LightningElement {
  sym = "nope";
  [sym];
  ["computedStr"];
  [Symbol.for("method")]() {}
  /*LWC compiler vX.X.X*/
}
_registerDecorators(Test, {
  wire: {
    [sym]: {
      adapter: getFoo,
      config: function ($cmp) {
        return {};
      }
    },
    ["computedStr"]: {
      adapter: getFoo,
      config: function ($cmp) {
        return {};
      }
    },
    [Symbol.for("method")]: {
      adapter: getFoo,
      method: 1,
      config: function ($cmp) {
        return {};
      }
    }
  },
  fields: ["sym"]
});
export default _registerComponent(Test, {
  tmpl: _tmpl,
  sel: "lwc-test",
  apiVersion: 9999999
});