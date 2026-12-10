export function emptySpecAttributes(): BasicData.SpecAttributesDto {
  return { sph: null, cyl: null, eyeType: null, diameter: null, base: null, add: null };
}

export function getSpecAttributeValue(attrs: BasicData.SpecAttributesDto | null | undefined, code: string | null | undefined): number | string | null {
  switch ((code ?? '').toUpperCase()) {
    case 'SPH':
      return attrs?.sph ?? null;
    case 'CYL':
      return attrs?.cyl ?? null;
    case 'EYETYPE':
      return attrs?.eyeType ?? null;
    case 'DIAMETER':
      return attrs?.diameter ?? null;
    case 'BASE':
      return attrs?.base ?? null;
    case 'ADD':
      return attrs?.add ?? null;
    default:
      return null;
  }
}

export function normalizeSpecAttributes(value?: BasicData.SpecAttributesDto | null): BasicData.SpecAttributesDto | null {
  if (!value) return null;
  const result: BasicData.SpecAttributesDto = {
    sph: value.sph ?? null,
    cyl: value.cyl ?? null,
    eyeType: value.eyeType || null,
    diameter: value.diameter ?? null,
    base: value.base ?? null,
    add: value.add ?? null,
  };
  const empty = result.sph === null && result.cyl === null && result.eyeType === null && result.diameter === null && result.base === null && result.add === null;
  return empty ? null : result;
}
