function stylesheet(token, useActualHostSelector, useNativeDirPseudoclass) {
  var shadowSelector = token ? ("[" + token + "]") : "";
  var hostSelector = token ? ("[" + token + "-host]") : "";
  var suffixToken = token ? ("-" + token) : "";
  return "@keyframes fade" + suffixToken + " {to {opacity: 0;}}@keyframes slide" + suffixToken + " {to {transform: translateX(10px);}}div" + shadowSelector + " {-webkit-animation-name: fade" + suffixToken + ",slide" + suffixToken + ";animation-name: fade" + suffixToken + ", external, slide" + suffixToken + ";}span" + shadowSelector + " {-moz-animation: 1s fade" + suffixToken + ",slide" + suffixToken + " 2s;animation: 1s steps(2, end) fade" + suffixToken + ", slide" + suffixToken + " 2s cubic-bezier(0, 0, 1, 1), external 3s;}p" + shadowSelector + " {animation-name: var(--name, external), slide" + suffixToken + ";}";
  /*LWC compiler vX.X.X*/
}
export default [stylesheet];