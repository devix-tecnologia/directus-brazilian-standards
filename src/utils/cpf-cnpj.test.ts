import { describe, expect, it } from 'vitest';
import {
	formatCPFOrCNPJ,
	formatCPFOrCNPJInput,
	isValidCPFOrCNPJ,
	maskCPFOrCNPJ,
} from './formatters';

describe('formatCPFOrCNPJ', () => {
	it('formats 11 digits as a CPF, with or without punctuation', () => {
		expect(formatCPFOrCNPJ('12345678909')).toBe('123.456.789-09');
		expect(formatCPFOrCNPJ('123.456.789-09')).toBe('123.456.789-09');
	});

	it('formats 14 digits as a CNPJ', () => {
		expect(formatCPFOrCNPJ('12345678000190')).toBe('12.345.678/0001-90');
		expect(formatCPFOrCNPJ(' 12.345.678/0001-90 ')).toBe('12.345.678/0001-90');
	});

	it('does not cut a CNPJ as a CPF nor stretch a CPF as a CNPJ', () => {
		expect(formatCPFOrCNPJ('12345678000190')).not.toBe('123.456.780-00');
		expect(formatCPFOrCNPJ('12345678909')).not.toContain('/');
	});

	it('returns anything else as given', () => {
		expect(formatCPFOrCNPJ('123')).toBe('123');
		expect(formatCPFOrCNPJ(' 1234567890123 ')).toBe('1234567890123');
		expect(formatCPFOrCNPJ('')).toBe('');
		expect(formatCPFOrCNPJ(null)).toBe('');
		expect(formatCPFOrCNPJ(undefined)).toBe('');
	});
});

describe('formatCPFOrCNPJInput', () => {
	it('grows as a CPF up to 11 digits', () => {
		expect(formatCPFOrCNPJInput('123')).toBe('123');
		expect(formatCPFOrCNPJInput('1234567')).toBe('123.456.7');
		expect(formatCPFOrCNPJInput('12345678909')).toBe('123.456.789-09');
	});

	it('turns into a CNPJ from the 12th digit on', () => {
		expect(formatCPFOrCNPJInput('123456780001')).toBe('12.345.678/0001');
		expect(formatCPFOrCNPJInput('12345678000190')).toBe('12.345.678/0001-90');
		expect(formatCPFOrCNPJInput('1234567800019099')).toBe('12.345.678/0001-90');
	});

	it('clears when there are no digits', () => {
		expect(formatCPFOrCNPJInput('')).toBe('');
		expect(formatCPFOrCNPJInput('abc')).toBe('');
	});
});

describe('isValidCPFOrCNPJ', () => {
	it('checks the digits of a CPF or a CNPJ', () => {
		expect(isValidCPFOrCNPJ('529.982.247-25')).toBe(true);
		expect(isValidCPFOrCNPJ('52998224726')).toBe(false);
		expect(isValidCPFOrCNPJ('11.222.333/0001-81')).toBe(true);
		expect(isValidCPFOrCNPJ('11222333000182')).toBe(false);
	});

	it('refuses other lengths', () => {
		expect(isValidCPFOrCNPJ('123')).toBe(false);
		expect(isValidCPFOrCNPJ(null)).toBe(false);
	});
});

describe('maskCPFOrCNPJ', () => {
	it('hides the digits and keeps the shape of the document', () => {
		expect(maskCPFOrCNPJ('12345678909')).toBe('***.***.***-**');
		expect(maskCPFOrCNPJ('12345678000190')).toBe('**.***.***/****-**');
	});
});
