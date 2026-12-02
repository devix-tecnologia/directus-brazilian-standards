import { CpfCnpj } from '@devix-tecnologia/value-objects';
import { describe, expect, it } from 'vitest';
import {
	formatCPFOrCNPJ,
	formatCPFOrCNPJInput,
	isValidCPFOrCNPJ,
	kindOfCPFOrCNPJ,
	maskCPFOrCNPJ,
	normalizeCPFOrCNPJInput,
	parseCPFOrCNPJ,
} from './cpf-cnpj';
import * as formatters from './formatters';

const CPF = '52998224725';
const CNPJ = '11222333000181';

/**
 * An alphanumeric CNPJ the value object accepts, found by asking the value
 * object for the check digits of a root with letters. The test follows the
 * value object instead of repeating its rule here.
 */
const ALPHANUMERIC_ROOT = '12ABC34501DE';
const ALPHANUMERIC_CNPJ = Array.from({ length: 100 }, (_, n) =>
	`${ALPHANUMERIC_ROOT}${String(n).padStart(2, '0')}`
).find((candidate) => new CpfCnpj(candidate).isValid()) as string;

describe('the alphanumeric CNPJ used in these tests', () => {
	it('exists for the root 12ABC34501DE', () => {
		expect(ALPHANUMERIC_CNPJ).toMatch(/^12ABC34501DE\d{2}$/);
	});
});

describe('parseCPFOrCNPJ', () => {
	it('gives the CpfCnpj value object of a valid document', () => {
		const document = parseCPFOrCNPJ('529.982.247-25');
		expect(document).toBeInstanceOf(CpfCnpj);
		expect(document?.value).toBe(CPF);
		expect(document?.type).toBe('CPF');
	});

	it('gives null for an empty or invalid value', () => {
		expect(parseCPFOrCNPJ('')).toBeNull();
		expect(parseCPFOrCNPJ(null)).toBeNull();
		expect(parseCPFOrCNPJ('52998224726')).toBeNull();
	});
});

describe('formatCPFOrCNPJ', () => {
	it('formats a valid CPF, with or without punctuation', () => {
		expect(formatCPFOrCNPJ(CPF)).toBe('529.982.247-25');
		expect(formatCPFOrCNPJ('529.982.247-25')).toBe('529.982.247-25');
	});

	it('formats a valid CNPJ', () => {
		expect(formatCPFOrCNPJ(CNPJ)).toBe('11.222.333/0001-81');
		expect(formatCPFOrCNPJ(' 11.222.333/0001-81 ')).toBe('11.222.333/0001-81');
	});

	it('formats a valid alphanumeric CNPJ, in upper case', () => {
		const formatted = `12.ABC.345/01DE-${ALPHANUMERIC_CNPJ.slice(-2)}`;
		expect(formatCPFOrCNPJ(ALPHANUMERIC_CNPJ)).toBe(formatted);
		expect(formatCPFOrCNPJ(ALPHANUMERIC_CNPJ.toLowerCase())).toBe(formatted);
	});

	it('does not cut a CNPJ as a CPF nor stretch a CPF as a CNPJ', () => {
		expect(formatCPFOrCNPJ(CNPJ)).not.toBe('112.223.330-00');
		expect(formatCPFOrCNPJ(CPF)).not.toContain('/');
	});

	it('returns an invalid document as given, so it is not hidden behind a format', () => {
		expect(formatCPFOrCNPJ('123')).toBe('123');
		expect(formatCPFOrCNPJ(' 1234567890123 ')).toBe('1234567890123');
		expect(formatCPFOrCNPJ('52998224726')).toBe('52998224726');
		expect(formatCPFOrCNPJ('')).toBe('');
		expect(formatCPFOrCNPJ(null)).toBe('');
		expect(formatCPFOrCNPJ(undefined)).toBe('');
	});
});

describe('normalizeCPFOrCNPJInput', () => {
	it('keeps digits and upper-case letters, at most 14', () => {
		expect(normalizeCPFOrCNPJInput('529.982.247-25')).toBe(CPF);
		expect(normalizeCPFOrCNPJInput('12.abc.345/01de-')).toBe('12ABC34501DE');
		expect(normalizeCPFOrCNPJInput('1122233300018199')).toBe(CNPJ);
	});

	it('refuses a letter where a CNPJ has its check digits', () => {
		expect(normalizeCPFOrCNPJInput('12ABC34501DEX')).toBe('12ABC34501DE');
		expect(normalizeCPFOrCNPJInput('12ABC34501DE3X5')).toBe('12ABC34501DE35');
	});
});

describe('formatCPFOrCNPJInput', () => {
	it('grows as a CPF up to 11 digits', () => {
		expect(formatCPFOrCNPJInput('529')).toBe('529');
		expect(formatCPFOrCNPJInput('5299822')).toBe('529.982.2');
		expect(formatCPFOrCNPJInput(CPF)).toBe('529.982.247-25');
	});

	it('turns into a CNPJ from the 12th digit on', () => {
		expect(formatCPFOrCNPJInput('112223330001')).toBe('11.222.333/0001');
		expect(formatCPFOrCNPJInput(CNPJ)).toBe('11.222.333/0001-81');
		expect(formatCPFOrCNPJInput('1122233300018199')).toBe('11.222.333/0001-81');
	});

	it('turns into a CNPJ at the first letter', () => {
		expect(formatCPFOrCNPJInput('12a')).toBe('12.A');
		expect(formatCPFOrCNPJInput('12abc345')).toBe('12.ABC.345');
		expect(formatCPFOrCNPJInput('12ABC34501DE')).toBe('12.ABC.345/01DE');
		expect(formatCPFOrCNPJInput(ALPHANUMERIC_CNPJ.toLowerCase())).toBe(
			`12.ABC.345/01DE-${ALPHANUMERIC_CNPJ.slice(-2)}`
		);
	});

	it('clears when there is nothing but punctuation', () => {
		expect(formatCPFOrCNPJInput('')).toBe('');
		expect(formatCPFOrCNPJInput('.-/ ')).toBe('');
		expect(formatCPFOrCNPJInput(null)).toBe('');
	});
});

describe('isValidCPFOrCNPJ', () => {
	it('checks a CPF or a CNPJ by the value object', () => {
		expect(isValidCPFOrCNPJ('529.982.247-25')).toBe(true);
		expect(isValidCPFOrCNPJ('52998224726')).toBe(false);
		expect(isValidCPFOrCNPJ('11.222.333/0001-81')).toBe(true);
		expect(isValidCPFOrCNPJ('11222333000182')).toBe(false);
	});

	it('takes the alphanumeric CNPJ and refuses it with wrong check digits', () => {
		expect(isValidCPFOrCNPJ(ALPHANUMERIC_CNPJ)).toBe(true);
		const wrong = `${ALPHANUMERIC_ROOT}${ALPHANUMERIC_CNPJ.endsWith('00') ? '01' : '00'}`;
		expect(isValidCPFOrCNPJ(wrong)).toBe(false);
	});

	it('refuses what the value object refuses, such as 123.456.789-09', () => {
		expect(isValidCPFOrCNPJ('12345678909')).toBe(false);
		expect(isValidCPFOrCNPJ('00000000000')).toBe(false);
	});

	it('refuses other lengths', () => {
		expect(isValidCPFOrCNPJ('123')).toBe(false);
		expect(isValidCPFOrCNPJ(null)).toBe(false);
	});

	it('tells which document it is', () => {
		expect(kindOfCPFOrCNPJ(CPF)).toBe('CPF');
		expect(kindOfCPFOrCNPJ(CNPJ)).toBe('CNPJ');
		expect(kindOfCPFOrCNPJ(ALPHANUMERIC_CNPJ)).toBe('CNPJ');
		expect(kindOfCPFOrCNPJ('123')).toBeNull();
	});

	// The Receita Federal, in its technical note on the alphanumeric CNPJ,
	// computes the check digits of the alphanumeric CNPJ with the ASCII code of
	// each character minus 48 (A = 17), and gives 12.ABC.345/01DE-35 as its
	// example. @devix-tecnologia/value-objects 2.6.0 uses A = 10 and refuses it.
	// The rule is fixed in the value object; when it is, this test fails and
	// becomes a plain `it`.
	it.fails('takes the example of the Receita Federal, 12.ABC.345/01DE-35', () => {
		expect(isValidCPFOrCNPJ('12.ABC.345/01DE-35')).toBe(true);
	});
});

describe('maskCPFOrCNPJ', () => {
	it('hides digits and letters and keeps the shape of the document', () => {
		expect(maskCPFOrCNPJ(CPF)).toBe('***.***.***-**');
		expect(maskCPFOrCNPJ(CNPJ)).toBe('**.***.***/****-**');
		expect(maskCPFOrCNPJ(ALPHANUMERIC_CNPJ)).toBe('**.***.***/****-**');
	});
});

describe('separate CPF and CNPJ validators', () => {
	it('also follow the value object', () => {
		expect(formatters.isValidCPF(CPF)).toBe(true);
		expect(formatters.isValidCPF('12345678909')).toBe(false);
		expect(formatters.isValidCPF(CNPJ)).toBe(false);
		expect(formatters.isValidCNPJ(CNPJ)).toBe(true);
		expect(formatters.isValidCNPJ('11222333000182')).toBe(false);
		expect(formatters.isValidCNPJ(CPF)).toBe(false);
	});

	it('are still reachable from formatters for the CPF or CNPJ helpers', () => {
		expect(formatters.formatCPFOrCNPJ(CNPJ)).toBe('11.222.333/0001-81');
	});
});
