function stylesheet(token, useActualHostSelector, useNativeDirPseudoclass) {
  var shadowSelector = token ? ("[" + token + "]") : "";
  var hostSelector = token ? ("[" + token + "-host]") : "";
  var suffixToken = token ? ("-" + token) : "";
  return "@keyframes slidein" + suffixToken + " {from {margin-left: 100%;}to {margin-left: 0%;}}@keyframes fadeout" + suffixToken + " {from {opacity: 1;}to {opacity: 0;}}div" + shadowSelector + " {animation-name: slidein" + suffixToken + ", fadeout" + suffixToken + ";}span" + shadowSelector + " {animation-name: slidein" + suffixToken + ",fadeout" + suffixToken + ",spin;}p" + shadowSelector + " {-webkit-animation-name: slidein" + suffixToken + ", fadeout" + suffixToken + ";animation: 3s ease-in slidein" + suffixToken + ", 2s fadeout" + suffixToken + ";}button" + shadowSelector + " {animation: slidein" + suffixToken + " 1s,spin 2s,fadeout" + suffixToken + " 3s;}section" + shadowSelector + " {animation: var(--my-var) slidein" + suffixToken + ", 1s fadeout" + suffixToken + ";}form" + shadowSelector + " {animation: 2s slidein" + suffixToken + ", 1s fadeout" + suffixToken + ";}";
  /*LWC compiler vX.X.X*/
}
export default [stylesheet];