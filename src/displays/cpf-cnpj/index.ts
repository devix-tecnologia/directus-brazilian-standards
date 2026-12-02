import { defineDisplay } from '@directus/extensions-sdk';
import { formatCPFOrCNPJ } from '../../utils/formatters';
import DisplayComponent from './display.vue';

export default defineDisplay({
	id: 'brazilian-cpf-cnpj-display',
	name: 'Brazilian CPF or CNPJ',
	description:
		'Display a CPF (123.456.789-01) or a CNPJ (12.345.678/0001-90) kept in the same field, by its number of digits',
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
				note: 'Show as ***.***.***-** or **.***.***/****-** for privacy',
			},
			schema: {
				default_value: false,
			},
		},
	],
});
