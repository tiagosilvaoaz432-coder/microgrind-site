/**
 * Text files of the app checkout, read for scripts/check-app-parity.mjs with Windows line ends turned into "\n".
 * A Windows clone of the app (git core.autocrlf=true) has CRLF, and the checks look for fragments written with
 * "\n" (for example `200\n` in private.ads_clean_path): without this they failed on Windows and passed on the
 * Linux CI (auditoria da app, NOVO-48).
 */
import { readFileSync } from 'node:fs';

/** The text with every CRLF turned into LF. */
export function lf(text) {
  return text.replace(/\r\n/g, '\n');
}

/** A UTF-8 text file of the app, with LF line ends. */
export function readAppText(file) {
  return lf(readFileSync(file, 'utf8'));
}
