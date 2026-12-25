// JSON Schema (draft 2020-12) from sample JSON, and a checker for the everyday keywords (#T2385). No DOM, no eval.
export type Schema = Record<string, any>;
const FORMATS: [string, RegExp][] = [
  ['date-time', /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/i], ['date', /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/],
  ['email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/], ['uuid', /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i], ['uri', /^[a-z][a-z0-9+.-]*:\/\/\S+$/i],
];
const typeOf = (v: unknown) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'number' ? (Number.isInteger(v) ? 'integer' : 'number') : typeof v);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
export type Opts = { required?: boolean; formats?: boolean; closed?: boolean };
/** One schema that fits every sample value. Keys present in all sample objects are required. */
export function infer(samples: unknown[], o: Opts = {}): Schema {
  let types = [...new Set(samples.map(typeOf))];
  if (types.includes('number')) types = types.filter((t) => t !== 'integer');
  types.sort((a, b) => +(a === 'null') - +(b === 'null'));
  const s: Schema = {};
  if (types.length) s.type = types.length === 1 ? types[0] : types;
  const strs = samples.filter((v): v is string => typeof v === 'string');
  if (o.formats && strs.length) { const f = FORMATS.find(([, re]) => strs.every((v) => re.test(v))); if (f) s.format = f[0]; }
  const objs = samples.filter(isObj);
  if (objs.length) {
    const keys = [...new Set(objs.flatMap((v) => Object.keys(v)))];
    const props = Object.create(null) as Schema;
    for (const k of keys) props[k] = infer(objs.filter((v) => Object.hasOwn(v, k)).map((v) => v[k]), o);
    s.properties = props;
    const req = keys.filter((k) => objs.every((v) => Object.hasOwn(v, k)));
    if (o.required && req.length) s.required = req;
    if (o.closed) s.additionalProperties = false;
  }
  const arrs = samples.filter(Array.isArray) as unknown[][];
  if (arrs.length) { const all = arrs.flat(1); if (all.length) s.items = infer(all, o); }
  return s;
}
export const makeSchema = (sample: unknown, title: string, o: Opts): Schema => ({ $schema: 'https://json-schema.org/draft/2020-12/schema', ...(title ? { title } : {}), ...infer([sample], o) });

export type Fault = { path: string; message: string };
const KNOWN = new Set(['$schema', '$id', '$ref', '$defs', 'definitions', '$comment', 'title', 'description', 'default', 'examples', 'type', 'enum', 'const', 'properties', 'required', 'additionalProperties', 'items', 'prefixItems', 'minItems', 'maxItems', 'uniqueItems', 'minLength', 'maxLength', 'pattern', 'format', 'minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'multipleOf', 'minProperties', 'maxProperties', 'allOf', 'anyOf', 'oneOf', 'not', 'readOnly', 'writeOnly', 'deprecated']);
const canon = (v: unknown): string => (Array.isArray(v) ? `[${v.map(canon).join()}]` : isObj(v) ? `{${Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join()}}` : JSON.stringify(v));
/** Checks data against a schema. `skipped` lists keywords it does not check, so a pass is never claimed for them. */
export function validate(schema: unknown, data: unknown): { faults: Fault[]; skipped: string[] } {
  const skipped = new Set<string>();
  const go = (s: any, v: unknown, path: string, depth: number): Fault[] => {
    if (s === true) return [];
    if (s === false) return [{ path, message: 'is not allowed here' }];
    if (!isObj(s)) return [{ path, message: 'the schema here is not an object or true/false' }];
    if (depth > 200) return [{ path, message: 'the schema refers to itself without end' }];
    const f: Fault[] = [], add = (message: string, p = path) => { f.push({ path: p, message }); }, sc = s as Schema, t = typeOf(v);
    for (const k of Object.keys(sc)) if (!KNOWN.has(k)) skipped.add(k);
    if (typeof sc.$ref === 'string') {
      if (!sc.$ref.startsWith('#')) skipped.add('$ref to another file');
      else {
        let to: any = schema;
        for (const part of sc.$ref.slice(1).split('/').filter(Boolean)) { const k = decodeURIComponent(part).replace(/~1/g, '/').replace(/~0/g, '~'); to = to != null && Object.hasOwn(Object(to), k) ? to[k] : undefined; }
        if (to === undefined) add(`the schema points to ${sc.$ref}, which does not exist`); else f.push(...go(to, v, path, depth + 1));
      }
    }
    if (sc.type !== undefined) { const ok = ([] as string[]).concat(sc.type); if (!ok.some((x) => x === t || (x === 'number' && t === 'integer'))) { add(`should be ${ok.join(' or ')}, but is ${t}`); return f; } }
    if ('const' in sc && canon(sc.const) !== canon(v)) add(`should be exactly ${JSON.stringify(sc.const)}`);
    if (Array.isArray(sc.enum) && !sc.enum.some((x: unknown) => canon(x) === canon(v))) add(`should be one of ${sc.enum.map((x: unknown) => JSON.stringify(x)).join(', ')}`);
    if (typeof v === 'number') {
      if (v < sc.minimum) add(`should be at least ${sc.minimum}`); if (v > sc.maximum) add(`should be at most ${sc.maximum}`);
      if (v <= sc.exclusiveMinimum) add(`should be more than ${sc.exclusiveMinimum}`); if (v >= sc.exclusiveMaximum) add(`should be less than ${sc.exclusiveMaximum}`);
      if (sc.multipleOf > 0) { const q = v / sc.multipleOf; if (Math.abs(q - Math.round(q)) > 1e-9 * Math.max(1, Math.abs(q))) add(`should be a multiple of ${sc.multipleOf}`); }
    }
    if (typeof v === 'string') {
      const n = [...v].length;
      if (n < sc.minLength) add(`should have at least ${sc.minLength} characters`); if (n > sc.maxLength) add(`should have at most ${sc.maxLength} characters`);
      if (typeof sc.pattern === 'string') { let re: RegExp | null = null; try { re = new RegExp(sc.pattern, 'u'); } catch { add(`the schema's pattern ${sc.pattern} is not valid`); } if (re && !re.test(v)) add(`should match the pattern ${sc.pattern}`); }
      if (typeof sc.format === 'string') { const r = FORMATS.find(([k]) => k === sc.format); if (!r) skipped.add(`format "${sc.format}"`); else if (!r[1].test(v)) add(`should be a valid ${sc.format}`); }
    }
    if (Array.isArray(v)) {
      if (v.length < sc.minItems) add(`should have at least ${sc.minItems} items`); if (v.length > sc.maxItems) add(`should have at most ${sc.maxItems} items`);
      if (sc.uniqueItems === true && new Set(v.map(canon)).size !== v.length) add('should not repeat an item');
      const pre: unknown[] = Array.isArray(sc.prefixItems) ? sc.prefixItems : [];
      v.forEach((x, i) => { if (i < pre.length) f.push(...go(pre[i], x, `${path}[${i}]`, depth + 1)); else if (sc.items !== undefined) f.push(...go(sc.items, x, `${path}[${i}]`, depth + 1)); });
    }
    if (isObj(v)) {
      const keys = Object.keys(v), props: Schema = isObj(sc.properties) ? sc.properties : {};
      for (const k of Array.isArray(sc.required) ? sc.required : []) if (!Object.hasOwn(v, k)) add(`is missing "${k}"`);
      if (keys.length < sc.minProperties) add(`should have at least ${sc.minProperties} keys`); if (keys.length > sc.maxProperties) add(`should have at most ${sc.maxProperties} keys`);
      for (const k of keys) { const p = /^[A-Za-z_$][\w$]*$/.test(k) ? `${path}.${k}` : `${path}[${JSON.stringify(k)}]`; if (Object.hasOwn(props, k)) f.push(...go(props[k], v[k], p, depth + 1)); else if (sc.additionalProperties === false) add('is not in the schema', p); else if (sc.additionalProperties !== undefined) f.push(...go(sc.additionalProperties, v[k], p, depth + 1)); }
    }
    for (const x of Array.isArray(sc.allOf) ? sc.allOf : []) f.push(...go(x, v, path, depth + 1));
    const pass = (l: unknown[]) => l.filter((x) => !go(x, v, path, depth + 1).length).length;
    if (Array.isArray(sc.anyOf) && !pass(sc.anyOf)) add('fits none of the choices in anyOf');
    if (Array.isArray(sc.oneOf)) { const n = pass(sc.oneOf); if (n !== 1) add(`should fit exactly one choice in oneOf, but fits ${n}`); }
    if (sc.not !== undefined && !go(sc.not, v, path, depth + 1).length) add('fits what the schema says it must not be');
    return f;
  };
  return { faults: go(schema, data, '$', 0), skipped: [...skipped] };
}
