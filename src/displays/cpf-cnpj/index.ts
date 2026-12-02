import { defineDisplay } from '@directus/extensions-sdk';
import { formatCPFOrCNPJ } from '../../utils/cpf-cnpj';
import DisplayComponent from './display.vue';

export default defineDisplay({
	id: 'brazilian-cpf-cnpj-display',
	name: 'Brazilian CPF or CNPJ',
	description:
		'Display a CPF (529.982.247-25) or a CNPJ (11.222.333/0001-81, also alphanumeric) kept in the same field, formatted by the CpfCnpj value object',
	icon: 'badge',
	component: DisplayComponent,
	handler: (value: unknown) =>
		formatCPFOrCNPJ(value === null || value === undefined ? null : String(value)),
	types: ['string'],
	group: 'standard',
	options: [
		{
			field: 'mask_digits',
			name: 'Mask Digits for Privacy',
			type: 'boolean',
			meta: {
				width: 'half',
				interface: 'boolean',
				note: 'Show as ***.***.***-** or **.***.***/****-** for privacy (letters of an alphanumeric CNPJ are hidden too)',
			},
			schema: {
				default_value: false,
			},
		},
	],
});
