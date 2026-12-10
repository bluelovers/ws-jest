export var EnumMaybe;
(function (EnumMaybe) {
    EnumMaybe["MAYBE"] = "maybe";
    EnumMaybe["FIXME"] = "fixme";
})(EnumMaybe || (EnumMaybe = {}));
/**
 * Tag used to mark a test as a "maybe" test.
 *
 * Machine-readable metadata consumed by reporters / tag filters.
 *
 * Both display variants (`maybe` and `fixme`) share this tag: the `fixme`
 * variant only changes the human-visible display, never the semantics.
 */
export const MAYBE_TAG = "maybe" /* EnumMaybe.MAYBE */;
/**
 * Human-readable prefix appended to the test name.
 *
 * Portable metadata: even the built-in Node reporter (which only shows
 * the test name) will display the `[maybe]` intent.
 */
export const MAYBE_PREFIX = `[${"maybe" /* EnumMaybe.MAYBE */}] `;
/**
 * Human-readable prefix used by the `fixme` display variant.
 *
 * Serves the same purpose as {@link MAYBE_PREFIX} — portable, human-visible
 * metadata — only the visible text differs; the runner semantics stay those
 * of a maybe test.
 */
export const FIXME_PREFIX = `[${"fixme" /* EnumMaybe.FIXME */}] `;
/**
 * Resolve the human-visible prefix for a display variant.
 *
 * `undefined` falls back to {@link MAYBE_PREFIX}; an unknown string throws so
 * a typo never silently falls back to the default display.
 */
export function resolveMaybePrefix(display) {
    if (display === undefined || display === "maybe" /* EnumMaybe.MAYBE */) {
        return MAYBE_PREFIX;
    }
    if (display === "fixme" /* EnumMaybe.FIXME */) {
        return FIXME_PREFIX;
    }
    throw new TypeError(`Unknown maybe display variant: ${String(display)} (expected 'maybe' or 'fixme')`);
}
/**
 * Detect the display variant encoded in a test name's prefix.
 *
 * The display is carried by the name alone, so reporters can recover it from
 * raw test names even when tags are unavailable.
 */
export function resolveMaybeDisplay(name) {
    return name.startsWith(FIXME_PREFIX) ? "fixme" /* EnumMaybe.FIXME */ : "maybe" /* EnumMaybe.MAYBE */;
}
//# sourceMappingURL=constants.js.map