"use strict";

function _handleHookNewValue(e, t) {
  return t && (t.skip || (e = t.newValue)), e;
}

function _handleHookFn(e) {
  return Array.isArray(e) ? (t, r) => {
    let n;
    for (const i of e) {
      const e = i(t, r);
      if (e && (n = e, t = _handleHookNewValue(t, e), e.stop)) break;
    }
    return {
      ...n,
      value: t
    };
  } : (t, r) => {
    const n = e(t, r);
    return {
      ...n,
      value: _handleHookNewValue(t, n)
    };
  };
}

function _regexpStringify(e) {
  return `/${e.source}/${e.flags}`;
}

function _uint8ArrayStringify(e, t) {
  const {lineBreak: r = 16, index: n = !1, array: i = !0} = null != t ? t : {}, a = [];
  for (let t = 0; t < e.length; t += r) {
    const i = Array.from(e.subarray(t, t + r), e => e.toString(16).padStart(2, "0")).join(" ");
    a.push(n ? `${t.toString(16).padStart(2, "0")}: ${i}` : i);
  }
  return i ? a : a.join("\n");
}

function _createUint8ArraySerializer(e) {
  return t => t instanceof Uint8Array ? _uint8ArrayStringify(t, e) : t;
}

Object.defineProperty(exports, "__esModule", {
  value: !0
});

const e = /*#__PURE__*/ _createUint8ArraySerializer();

function _createUint8ArraySerializeHook(e) {
  return t => {
    const r = function _uint8ArrayFromHookValue(e) {
      if (e instanceof Uint8Array) return e;
      if ("object" == typeof e && null !== e) {
        const t = e;
        if ("Buffer" === t.type && Array.isArray(t.data)) return Uint8Array.from(t.data);
      }
    }(t);
    if (r) return {
      newValue: _uint8ArrayStringify(r, e),
      stop: !0
    };
  };
}

const t = /*#__PURE__*/ _createUint8ArraySerializeHook();

function _nodeInspectResultNoOuterRef(e) {
  return e.replace(/^\<ref \*\d\> (?=\{)/, "");
}

function _nodeSnapshotInspectFnWrapper(e, t) {
  return t = _nodeInspectOptions(t), r => _nodeInspectResultNoOuterRef(e(r, t));
}

function _nodeInspectOptions(e) {
  return {
    depth: Infinity,
    compact: !1,
    sorted: !0,
    colors: !1,
    ...e
  };
}

function createSnapshotStringifyWithInspect(e) {
  var t, r;
  const n = _nodeSnapshotInspectFnWrapper(e.inspect, null == e ? void 0 : e.inspectOptions);
  return {
    serializers: [ ...null !== (t = null === (r = e.snapshotOptions) || void 0 === r ? void 0 : r.serializers) && void 0 !== t ? t : [], n ],
    inspectFn: n,
    _stringify: n
  };
}

function _isObjectNotNull(e) {
  return "object" == typeof e && null !== e;
}

function _handleCircularReferences(e, t) {
  const {seenCtx: r} = t;
  if (_isObjectNotNull(e)) {
    if (r.seenCache.has(e)) return t.fnLabel(r.seenCache.get(e));
    r.seenCache.set(e, ++r.seenIndex), r.seenCount++;
  }
  return e;
}

function _circularLabelWithIndex(e) {
  return `[Circular *${e}]`;
}

function _circularLabel(e) {
  return "[Circular]";
}

function _handleOptions(e) {
  var t;
  null != e || (e = {});
  const r = null !== (t = e.fnLabel) && void 0 !== t ? t : e.circularReferenceWithIndex ? _circularLabelWithIndex : _circularLabel;
  return {
    ...e,
    fnLabel: r
  };
}

function _createSerializer(e) {
  const t = new WeakMap, r = {
    seenCache: t,
    seenIndex: 0,
    seenCount: 0
  }, n = _handleOptions(e), i = n.fnLabel, a = n.hooks ? _handleHookFn(n.hooks) : void 0;
  return {
    seenCache: t,
    seenIndex: () => r.seenIndex,
    seenCount: () => r.seenCount,
    test: e => _isObjectNotNull(e),
    serialize: (e, t) => {
      if (a) {
        const r = a(t, e);
        r && (t = r.value);
      }
      return _handleCircularReferences(t, {
        fnLabel: i,
        seenCtx: r
      });
    }
  };
}

function createSnapshotStringify(e) {
  var t;
  const _stringify = t => {
    const r = _createSerializer(e);
    return JSON.stringify(t, r.serialize, 2);
  };
  return {
    serializers: [ ...null !== (t = null == e ? void 0 : e.serializers) && void 0 !== t ? t : [], _stringify ],
    _stringify
  };
}

exports._circularLabel = _circularLabel, exports._circularLabelWithIndex = _circularLabelWithIndex, 
exports._createSerializer = _createSerializer, exports._createUint8ArraySerializeHook = _createUint8ArraySerializeHook, 
exports._createUint8ArraySerializer = _createUint8ArraySerializer, exports._handleCircularReferences = _handleCircularReferences, 
exports._handleHookFn = _handleHookFn, exports._handleHookNewValue = _handleHookNewValue, 
exports._handleOptions = _handleOptions, exports._isObjectNotNull = _isObjectNotNull, 
exports._nodeInspectOptions = _nodeInspectOptions, exports._nodeInspectResultNoOuterRef = _nodeInspectResultNoOuterRef, 
exports._nodeSnapshotInspectFnWrapper = _nodeSnapshotInspectFnWrapper, exports._regexpSerializeHook = e => {
  if (e instanceof RegExp) return {
    newValue: _regexpStringify(e),
    stop: !0
  };
}, exports._regexpSerializer = function _regexpSerializer(e) {
  return e instanceof RegExp ? _regexpStringify(e) : e;
}, exports._regexpStringify = _regexpStringify, exports._uint8ArraySerializeHook = t, 
exports._uint8ArraySerializer = e, exports._uint8ArrayStringify = _uint8ArrayStringify, 
exports.assertSnapshot = function assertSnapshot(e, t) {
  const r = createSnapshotStringify(t);
  return (t, n) => e.assert.snapshot(t, n ? createSnapshotStringify(n) : r);
}, exports.assertSnapshotWithInspect = function assertSnapshotWithInspect(e, t) {
  const r = createSnapshotStringifyWithInspect(t);
  return (n, i) => e.assert.snapshot(n, i ? createSnapshotStringifyWithInspect({
    ...t,
    ...i
  }) : r);
}, exports.createSnapshotStringify = createSnapshotStringify, exports.createSnapshotStringifyWithInspect = createSnapshotStringifyWithInspect, 
exports.default = createSnapshotStringify, exports.setGlobalSnapshotSerializers = function setGlobalSnapshotSerializers(e) {
  const t = createSnapshotStringify(e.snapshotOptions);
  return e.snapshot.setDefaultSnapshotSerializers(t.serializers), t;
}, exports.setGlobalSnapshotSerializersWithInspect = function setGlobalSnapshotSerializersWithInspect(e) {
  const t = createSnapshotStringifyWithInspect(e);
  return e.snapshot.setDefaultSnapshotSerializers(t.serializers), t;
};
//# sourceMappingURL=index.cjs.production.min.cjs.map
