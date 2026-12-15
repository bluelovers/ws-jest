function _handleHookNewValue(e, n) {
  return n && (n.skip || (e = n.newValue)), e;
}

function _handleHookFn(e) {
  return Array.isArray(e) ? (n, r) => {
    let t;
    for (const i of e) {
      const e = i(n, r);
      if (e && (t = e, n = _handleHookNewValue(n, e), e.stop)) break;
    }
    return {
      ...t,
      value: n
    };
  } : (n, r) => {
    const t = e(n, r);
    return {
      ...t,
      value: _handleHookNewValue(n, t)
    };
  };
}

function _regexpStringify(e) {
  return `/${e.source}/${e.flags}`;
}

function _regexpSerializer(e) {
  return e instanceof RegExp ? _regexpStringify(e) : e;
}

const _regexpSerializeHook = e => {
  if (e instanceof RegExp) return {
    newValue: _regexpStringify(e),
    stop: !0
  };
};

function _uint8ArrayStringify(e, n) {
  const {lineBreak: r = 16, index: t = !1, array: i = !0} = null != n ? n : {}, a = [];
  for (let n = 0; n < e.length; n += r) {
    const i = Array.from(e.subarray(n, n + r), e => e.toString(16).padStart(2, "0")).join(" ");
    a.push(t ? `${n.toString(16).padStart(2, "0")}: ${i}` : i);
  }
  return i ? a : a.join("\n");
}

function _createUint8ArraySerializer(e) {
  return n => n instanceof Uint8Array ? _uint8ArrayStringify(n, e) : n;
}

const e = /*#__PURE__*/ _createUint8ArraySerializer();

function _createUint8ArraySerializeHook(e) {
  return n => {
    const r = function _uint8ArrayFromHookValue(e) {
      if (e instanceof Uint8Array) return e;
      if ("object" == typeof e && null !== e) {
        const n = e;
        if ("Buffer" === n.type && Array.isArray(n.data)) return Uint8Array.from(n.data);
      }
    }(n);
    if (r) return {
      newValue: _uint8ArrayStringify(r, e),
      stop: !0
    };
  };
}

const n = /*#__PURE__*/ _createUint8ArraySerializeHook();

function _nodeInspectResultNoOuterRef(e) {
  return e.replace(/^\<ref \*\d\> (?=\{)/, "");
}

function _nodeSnapshotInspectFnWrapper(e, n) {
  return n = _nodeInspectOptions(n), r => _nodeInspectResultNoOuterRef(e(r, n));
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

function _handleCircularReferences(e, n) {
  const {seenCtx: r} = n;
  if (_isObjectNotNull(e)) {
    if (r.seenCache.has(e)) return n.fnLabel(r.seenCache.get(e));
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
  var n;
  null != e || (e = {});
  const r = null !== (n = e.fnLabel) && void 0 !== n ? n : e.circularReferenceWithIndex ? _circularLabelWithIndex : _circularLabel;
  return {
    ...e,
    fnLabel: r
  };
}

function _createSerializer(e) {
  const n = new WeakMap, r = {
    seenCache: n,
    seenIndex: 0,
    seenCount: 0
  }, t = _handleOptions(e), i = t.fnLabel, a = t.hooks ? _handleHookFn(t.hooks) : void 0;
  return {
    seenCache: n,
    seenIndex: () => r.seenIndex,
    seenCount: () => r.seenCount,
    test: e => _isObjectNotNull(e),
    serialize: (e, n) => {
      if (a) {
        const r = a(n, e);
        r && (n = r.value);
      }
      return _handleCircularReferences(n, {
        fnLabel: i,
        seenCtx: r
      });
    }
  };
}

function createSnapshotStringify(e) {
  var n;
  const _stringify = n => {
    const r = _createSerializer(e);
    return JSON.stringify(n, r.serialize, 2);
  };
  return {
    serializers: [ ...null !== (n = null == e ? void 0 : e.serializers) && void 0 !== n ? n : [], _stringify ],
    _stringify
  };
}

function assertSnapshot(e, n) {
  const r = createSnapshotStringify(n);
  return (n, t) => e.assert.snapshot(n, t ? createSnapshotStringify(t) : r);
}

function setGlobalSnapshotSerializers(e) {
  const n = createSnapshotStringify(e.snapshotOptions);
  return e.snapshot.setDefaultSnapshotSerializers(n.serializers), n;
}

function setGlobalSnapshotSerializersWithInspect(e) {
  var n, r;
  const t = _nodeSnapshotInspectFnWrapper(e.inspect, null == e ? void 0 : e.inspectOptions), i = [ ...null !== (n = null === (r = e.snapshotOptions) || void 0 === r ? void 0 : r.serializers) && void 0 !== n ? n : [], t ];
  return e.snapshot.setDefaultSnapshotSerializers(i), {
    serializers: i,
    inspectFn: t
  };
}

export { _circularLabel, _circularLabelWithIndex, _createSerializer, _createUint8ArraySerializeHook, _createUint8ArraySerializer, _handleCircularReferences, _handleHookFn, _handleHookNewValue, _handleOptions, _isObjectNotNull, _nodeInspectOptions, _nodeInspectResultNoOuterRef, _nodeSnapshotInspectFnWrapper, _regexpSerializeHook, _regexpSerializer, _regexpStringify, n as _uint8ArraySerializeHook, e as _uint8ArraySerializer, _uint8ArrayStringify, assertSnapshot, createSnapshotStringify, createSnapshotStringify as default, setGlobalSnapshotSerializers, setGlobalSnapshotSerializersWithInspect };
//# sourceMappingURL=index.esm.mjs.map
