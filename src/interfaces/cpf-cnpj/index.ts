import { defineInterface } from '@directus/extensions-sdk';
import InterfaceComponent from './interface.vue';

export default defineInterface({
	id: 'brazilian-cpf-cnpj',
	name: 'Brazilian CPF or CNPJ',
	description: 'One field for a CPF or a CNPJ, with formatting and validation by the number of digits',
	icon: 'badge',
	component: InterfaceComponent,
	types: ['string'],
	group: 'standard',
	options: [
		{
			field: 'placeholder',
			name: 'Placeholder',
			type: 'string',
			meta: {
				width: 'half',
				interface: 'input',
			},
			schema: {
				default_value: 'CPF ou CNPJ',
			},
		},
		{
			field: 'disabled',
			name: 'Disabled',
			type: 'boolean',
			meta: {
				width: 'half',
				interface: 'boolean',
			},
			schema: {
				default_value: false,
			},
		},
		{
			field: 'required',
			name: 'Required',
			type: 'boolean',
			meta: {
				width: 'half',
				interface: 'boolean',
			},
			schema: {
				default_value: false,
			},
		},
		{
			field: 'validate_document',
			name: 'Validate CPF or CNPJ',
			type: 'boolean',
			meta: {
				width: 'half',
				interface: 'boolean',
				note: 'Valida os dígitos do CPF (11) ou do CNPJ (14)',
			},
			schema: {
				default_value: true,
			},
		},
	],
});
