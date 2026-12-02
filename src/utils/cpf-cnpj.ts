import { CpfCnpj } from '@devix-tecnologia/value-objects';

/**
 * CPF or CNPJ in one field, over the `CpfCnpj` value object of
 * `@devix-tecnologia/value-objects`.
 *
 * What makes a CPF or a CNPJ valid (check digits, the alphanumeric CNPJ of
 * 2026, the refused sequences) lives in the value object only. This module
 * keeps just what the value object does not do: the mask while the document is
 * still being typed and the privacy mask of the display.
 */

export type CPFOrCNPJKind = 'CPF' | 'CNPJ';

/** Number of characters of a complete CPF and of a complete CNPJ. */
export const CPF_LENGTH = 11;
export const CNPJ_LENGTH = 14;

/** Characters of the CNPJ root and order that may be letters (2026 rule); the check digits are always digits. */
const CNPJ_ALPHANUMERIC_PREFIX = 12;

type Input = string | number | null | undefined;

/**
 * Same normalization as the value object: drops punctuation and spaces and
 * puts letters in upper case. It does not validate.
 */
export function normalizeCPFOrCNPJ(value: Input): string {
	if (value === null || value === undefined) return '';
	return String(value)
		.replace(/[^a-zA-Z0-9]+/g, '')
		.toUpperCase();
}

/**
 * The value object of a valid CPF or CNPJ, or `null` when the value is empty or
 * is not a valid document.
 */
export function parseCPFOrCNPJ(value: Input): CpfCnpj | null {
	const normalized = normalizeCPFOrCNPJ(value);
	if (!normalized) return null;
	const document = new CpfCnpj(normalized);
	return document.isValid() ? document : null;
}

/** `CPF` or `CNPJ` for a valid document, `null` otherwise. */
export function kindOfCPFOrCNPJ(value: Input): CPFOrCNPJKind | null {
	const document = parseCPFOrCNPJ(value);
	return document ? (document.type as CPFOrCNPJKind) : null;
}

export function isValidCPFOrCNPJ(value: Input): boolean {
	return parseCPFOrCNPJ(value) !== null;
}

/** Valid CPF only (the value object decides; a CNPJ is not a CPF). */
export function isValidCPFByValueObject(value: Input): boolean {
	return kindOfCPFOrCNPJ(value) === 'CPF';
}

/** Valid CNPJ only, numeric or alphanumeric. */
export function isValidCNPJByValueObject(value: Input): boolean {
	return kindOfCPFOrCNPJ(value) === 'CNPJ';
}

/**
 * Formats a valid CPF (`529.982.247-25`) or CNPJ (`11.222.333/0001-81`,
 * `12.ABC.345/01DE-35`) as the value object does. Anything else is returned as
 * given (trimmed), so a badly typed document is not hidden behind a format.
 */
export function formatCPFOrCNPJ(value: Input): string {
	if (value === null || value === undefined) return '';
	const document = parseCPFOrCNPJ(value);
	if (document) return document.formatted;
	return String(value).trim();
}

/**
 * What the field keeps while it is typed: the value object's normalization,
 * at most 14 characters, and letters only where a CNPJ may have them (its first
 * 12 characters). A complete, valid document is the value object's `value`.
 */
export function normalizeCPFOrCNPJInput(value: Input): string {
	let kept = '';
	for (const char of normalizeCPFOrCNPJ(value)) {
		if (kept.length >= CNPJ_LENGTH) break;
		const isDigit = char >= '0' && char <= '9';
		if (!isDigit && kept.length >= CNPJ_ALPHANUMERIC_PREFIX) continue;
		kept += char;
	}
	const document = parseCPFOrCNPJ(kept);
	return document ? document.value : kept;
}

/**
 * Kind of a document still being typed: a CNPJ as soon as it has a letter or
 * more than 11 characters, a CPF otherwise.
 */
export function kindWhileTyping(normalized: string): CPFOrCNPJKind {
	if (/[A-Z]/.test(normalized) || normalized.length > CPF_LENGTH) return 'CNPJ';
	return 'CPF';
}

const CPF_GROUPS = [3, 3, 3, 2];
const CPF_SEPARATORS = ['.', '.', '-'];
const CNPJ_GROUPS = [2, 3, 3, 4, 2];
const CNPJ_SEPARATORS = ['.', '.', '/', '-'];

function maskByGroups(text: string, groups: number[], separators: string[]): string {
	let result = '';
	let start = 0;
	groups.forEach((size, index) => {
		if (start >= text.length) return;
		if (index > 0) result += separators[index - 1];
		result += text.slice(start, start + size);
		start += size;
	});
	return result;
}

/**
 * Mask while typing: grows as a CPF up to 11 digits and becomes a CNPJ from the
 * 12th character or from the first letter. A complete, valid document gets the
 * value object's format.
 */
export function formatCPFOrCNPJInput(value: Input): string {
	const normalized = normalizeCPFOrCNPJInput(value);
	if (!normalized) return '';

	const document = parseCPFOrCNPJ(normalized);
	if (document) return document.formatted;

	return kindWhileTyping(normalized) === 'CPF'
		? maskByGroups(normalized, CPF_GROUPS, CPF_SEPARATORS)
		: maskByGroups(normalized, CNPJ_GROUPS, CNPJ_SEPARATORS);
}

/** Hides every digit and letter for privacy, keeping the punctuation of the document. */
export function maskCPFOrCNPJ(value: Input): string {
	return formatCPFOrCNPJ(value).replace(/[0-9A-Za-z]/g, '*');
}
