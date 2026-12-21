/**
 * Zero-dependency JSON Schema validator supporting the subset used by
 * src/data/archivalRecords.schema.json ($ref, type, const, enum, minLength,
 * pattern, minimum, maximum, minItems, items, required, properties,
 * additionalProperties, not, allOf, if/then/else).
 */

function resolveRef(ref, rootSchema) {
  if (!ref.startsWith('#/')) {
    throw new Error(`Unsupported $ref "${ref}"`);
  }
  const parts = ref.slice(2).split('/');
  let current = rootSchema;
  for (const part of parts) {
    if (current == null || typeof current !== 'object' || !(part in current)) {
      throw new Error(`Unresolvable $ref "${ref}"`);
    }
    current = current[part];
  }
  return current;
}

function matchesType(value, expectedType) {
  if (expectedType === 'array') return Array.isArray(value);
  if (expectedType === 'object') {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }
  if (expectedType === 'integer') return typeof value === 'number' && Number.isInteger(value);
  if (expectedType === 'number') return typeof value === 'number' && !Number.isNaN(value);
  if (expectedType === 'null') return value === null;
  return typeof value === expectedType;
}

const PATTERN_REGEX_CACHE = new Map();

function getCachedPatternRegex(pattern) {
  let re = PATTERN_REGEX_CACHE.get(pattern);
  if (!re) {
    re = new RegExp(pattern);
    PATTERN_REGEX_CACHE.set(pattern, re);
  }
  return re;
}

export function validateAgainstSchema(value, schemaNode, rootSchema, instancePath = '$') {
  const errors = [];
  if (!schemaNode || typeof schemaNode !== 'object') return errors;

  const node = schemaNode.$ref ? resolveRef(schemaNode.$ref, rootSchema) : schemaNode;

  if (node.type !== undefined) {
    const allowedTypes = Array.isArray(node.type) ? node.type : [node.type];
    if (!allowedTypes.some((t) => matchesType(value, t))) {
      errors.push(
        `${instancePath}: expected type ${allowedTypes.join(' | ')}, got ${Array.isArray(value) ? 'array' : typeof value}`
      );
      return errors;
    }
  }

  if ('const' in node && value !== node.const) {
    errors.push(
      `${instancePath}: expected constant value ${JSON.stringify(node.const)}, got ${JSON.stringify(value)}`
    );
  }

  if (Array.isArray(node.enum) && !node.enum.includes(value)) {
    errors.push(
      `${instancePath}: value ${JSON.stringify(value)} is not in enum [${node.enum.join(', ')}]`
    );
  }

  if (typeof value === 'string') {
    if (typeof node.minLength === 'number' && value.length < node.minLength) {
      errors.push(
        `${instancePath}: string length ${value.length} is shorter than minLength ${node.minLength}`
      );
    }
    if (typeof node.pattern === 'string') {
      const re = getCachedPatternRegex(node.pattern);
      if (!re.test(value)) {
        errors.push(
          `${instancePath}: string ${JSON.stringify(value)} does not match pattern ${node.pattern}`
        );
      }
    }
  }

  if (typeof value === 'number') {
    if (typeof node.minimum === 'number' && value < node.minimum) {
      errors.push(`${instancePath}: value ${value} is less than minimum ${node.minimum}`);
    }
    if (typeof node.maximum === 'number' && value > node.maximum) {
      errors.push(`${instancePath}: value ${value} exceeds maximum ${node.maximum}`);
    }
  }

  if (Array.isArray(value)) {
    if (typeof node.minItems === 'number' && value.length < node.minItems) {
      errors.push(
        `${instancePath}: array length ${value.length} is less than minItems ${node.minItems}`
      );
    }
    if (node.items) {
      value.forEach((item, idx) => {
        errors.push(
          ...validateAgainstSchema(item, node.items, rootSchema, `${instancePath}[${idx}]`)
        );
      });
    }
  }

  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    if (Array.isArray(node.required)) {
      for (const reqKey of node.required) {
        if (!(reqKey in value)) {
          errors.push(`${instancePath}: missing required property "${reqKey}"`);
        }
      }
    }

    if (node.properties) {
      for (const [propKey, propSchema] of Object.entries(node.properties)) {
        if (propKey in value) {
          errors.push(
            ...validateAgainstSchema(
              value[propKey],
              propSchema,
              rootSchema,
              `${instancePath}.${propKey}`
            )
          );
        }
      }
    }

    if (node.additionalProperties === false && node.properties) {
      for (const actualKey of Object.keys(value)) {
        if (!(actualKey in node.properties)) {
          errors.push(`${instancePath}: unexpected additional property "${actualKey}"`);
        }
      }
    }
  }

  if (node.not) {
    const subErrors = validateAgainstSchema(value, node.not, rootSchema, instancePath);
    if (subErrors.length === 0) {
      errors.push(
        `${instancePath}: value ${JSON.stringify(value)} matched disallowed "not" schema`
      );
    }
  }

  if (Array.isArray(node.allOf)) {
    for (const subSchema of node.allOf) {
      errors.push(...validateAgainstSchema(value, subSchema, rootSchema, instancePath));
    }
  }

  if (Array.isArray(node.anyOf)) {
    const matched = node.anyOf.some(
      (subSchema) => validateAgainstSchema(value, subSchema, rootSchema, instancePath).length === 0
    );
    if (!matched) {
      errors.push(`${instancePath}: value did not match any branch of "anyOf"`);
    }
  }

  if (node.if) {
    const ifErrors = validateAgainstSchema(value, node.if, rootSchema, instancePath);
    if (ifErrors.length === 0 && node.then) {
      errors.push(...validateAgainstSchema(value, node.then, rootSchema, instancePath));
    } else if (ifErrors.length > 0 && node.else) {
      errors.push(...validateAgainstSchema(value, node.else, rootSchema, instancePath));
    }
  }

  return errors;
}
