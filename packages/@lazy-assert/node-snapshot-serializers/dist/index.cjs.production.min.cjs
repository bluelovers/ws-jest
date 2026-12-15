"use strict";

function _handleHookNewValue(e, r) {
  return r && (r.skip || (e = r.newValue)), e;
}

function _handleHookFn(e) {
  return Array.isArray(e) ? (r, n) => {
    let t;
    for (const i of e) {
      const e = i(r, n);
      if (e && (t = e, r = _handleHookNewValue(r, e), e.stop)) break;
    }
    return {
      ...t,
      value: r
    };
  } : (r, n) => {
    const t = e(r, n);
    return {
      ...t,
      value: _handleHookNewValue(r, t)
    };
  };
}

function _regexpStringify(e) {
  return `/${e.source}/${e.flags}`;
}

function _uint8ArrayStringify(e, r) {
  const {lineBreak: n = 16, index: t = !1, array: i = !0} = null != r ? r : {}, a = [];
  for (let r = 0; r < e.length; r += n) {
    const i = Array.from(e.subarray(r, r + n), e => e.toString(16).padStart(2, "0")).join(" ");
    a.push(t ? `${r.toString(16).padStart(2, "0")}: ${i}` : i);
  }
  return i ? a : a.join("\n");
}

function _createUint8ArraySerializer(e) {
  return r => r instanceof Uint8Array ? _uint8ArrayStringify(r, e) : r;
}

Object.defineProperty(exports, "__esModule", {
  value: !0
});

const e = /*#__PURE__*/ _createUint8ArraySerializer();

function _createUint8ArraySerializeHook(e) {
  return r => {
    const n = function _uint8ArrayFromHookValue(e) {
      if (e instanceof Uint8Array) return e;
      if ("object" == typeof e && null !== e) {
        const r = e;
        if ("Buffer" === r.type && Array.isArray(r.data)) return Uint8Array.from(r.data);
      }
    }(r);
    if (n) return {
      newValue: _uint8ArrayStringify(n, e),
      stop: !0
    };
  };
}

const r = /*#__PURE__*/ _createUint8ArraySerializeHook();

function _nodeInspectResultNoOuterRef(e) {
  return e.replace(/^\<ref \*\d\> (?=\{)/, "");
}

function _nodeSnapshotInspectFnWrapper(e, r) {
  return r = _nodeInspectOptions(r), n => _nodeInspectResultNoOuterRef(e(n, r));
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

function _isObjectNotNull(e) {
  return "object" == typeof e && null !== e;
}

function _handleCircularReferences(e, r) {
  const {seenCtx: n} = r;
  if (_isObjectNotNull(e)) {
    if (n.seenCache.has(e)) return r.fnLabel(n.seenCache.get(e));
    n.seenCache.set(e, ++n.seenIndex), n.seenCount++;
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
  var r;
  null != e || (e = {});
  const n = null !== (r = e.fnLabel) && void 0 !== r ? r : e.circularReferenceWithIndex ? _circularLabelWithIndex : _circularLabel;
  return {
    ...e,
    fnLabel: n
  };
}

function _createSerializer(e) {
  const r = new WeakMap, n = {
    seenCache: r,
    seenIndex: 0,
    seenCount: 0
  }, t = _handleOptions(e), i = t.fnLabel, a = t.hooks ? _handleHookFn(t.hooks) : void 0;
  return {
    seenCache: r,
    seenIndex: () => n.seenIndex,
    seenCount: () => n.seenCount,
    test: e => _isObjectNotNull(e),
    serialize: (e, r) => {
      if (a) {
        const n = a(r, e);
        n && (r = n.value);
      }
      return _handleCircularReferences(r, {
        fnLabel: i,
        seenCtx: n
      });
    }
  };
}

function createSnapshotStringify(e) {
  var r;
  const _stringify = r => {
    const n = _createSerializer(e);
    return JSON.stringify(r, n.serialize, 2);
  };
  return {
    serializers: [ ...null !== (r = null == e ? void 0 : e.serializers) && void 0 !== r ? r : [], _stringify ],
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
}, exports._regexpStringify = _regexpStringify, exports._uint8ArraySerializeHook = r, 
exports._uint8ArraySerializer = e, exports._uint8ArrayStringify = _uint8ArrayStringify, 
exports.assertSnapshot = function assertSnapshot(e, r) {
  const n = createSnapshotStringify(r);
  return (r, t) => e.assert.snapshot(r, t ? createSnapshotStringify(t) : n);
}, exports.createSnapshotStringify = createSnapshotStringify, exports.default = createSnapshotStringify, 
exports.setGlobalSnapshotSerializers = function setGlobalSnapshotSerializers(e) {
  const r = createSnapshotStringify(e.snapshotOptions);
  return e.snapshot.setDefaultSnapshotSerializers(r.serializers), r;
}, exports.setGlobalSnapshotSerializersWithInspect = function setGlobalSnapshotSerializersWithInspect(e) {
  var r, n;
  const t = _nodeSnapshotInspectFnWrapper(e.inspect, null == e ? void 0 : e.inspectOptions), i = [ ...null !== (r = null === (n = e.snapshotOptions) || void 0 === n ? void 0 : n.serializers) && void 0 !== r ? r : [], t ];
  return e.snapshot.setDefaultSnapshotSerializers(i), {
    serializers: i,
    inspectFn: t
  };
};
//# sourceMappingURL=index.cjs.production.min.cjs.map
