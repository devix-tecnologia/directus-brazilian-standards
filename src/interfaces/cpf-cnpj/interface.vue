<template>
	<v-input
		:model-value="displayValue"
		:placeholder="props.placeholder"
		:disabled="props.disabled"
		:class="{ 'has-error': hasError }"
		@update:model-value="updateValue"
		@blur="onBlur"
		maxlength="18"
	>
		<template #append v-if="hasError">
			<v-icon name="error" class="error-icon" />
		</template>
		<template #append v-else-if="validKind && props.value">
			<v-icon name="check_circle" class="success-icon" />
		</template>
	</v-input>

	<div v-if="hasError && errorMessage" class="error-message">
		<v-icon name="error" />
		{{ errorMessage }}
	</div>

	<div v-else-if="validKind && props.value" class="success-message">
		{{ validKind }} válido
	</div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { formatCPFOrCNPJInput, isValidCPFOrCNPJ } from '../../utils/formatters';

interface Props {
	value?: string | null;
	placeholder?: string;
	disabled?: boolean;
	required?: boolean;
	validate_document?: boolean;
	validateDocument?: boolean;
}

interface Emits {
	(event: 'input', value: string | null): void;
}

const props = withDefaults(defineProps<Props>(), {
	value: null,
	placeholder: 'CPF ou CNPJ',
	disabled: false,
	required: false,
	validate_document: true,
	validateDocument: undefined,
});

const emit = defineEmits<Emits>();

const hasError = ref(false);
const errorMessage = ref('');
const validKind = ref<'CPF' | 'CNPJ' | ''>('');

const shouldValidate = computed(() => {
	if (typeof props.validate_document === 'boolean') return props.validate_document;
	if (typeof props.validateDocument === 'boolean') return props.validateDocument;
	return true;
});

const displayValue = computed(() => formatCPFOrCNPJInput(props.value));

const validateValue = (value: string | null | undefined): boolean => {
	hasError.value = false;
	errorMessage.value = '';
	validKind.value = '';

	const cleanValue = (value ?? '').replace(/\D/g, '');

	if (!cleanValue) {
		if (props.required) {
			hasError.value = true;
			errorMessage.value = 'CPF ou CNPJ é obrigatório';
			return false;
		}
		return true;
	}

	if (!shouldValidate.value) return true;

	if (cleanValue.length !== 11 && cleanValue.length !== 14) {
		hasError.value = true;
		errorMessage.value = 'Informe 11 dígitos (CPF) ou 14 dígitos (CNPJ)';
		return false;
	}

	const kind = cleanValue.length === 11 ? 'CPF' : 'CNPJ';

	if (!isValidCPFOrCNPJ(cleanValue)) {
		hasError.value = true;
		errorMessage.value = `${kind} inválido`;
		return false;
	}

	validKind.value = kind;
	return true;
};

const updateValue = (newValue: string) => {
	const cleanValue = (newValue ?? '').replace(/\D/g, '').slice(0, 14);

	if (!cleanValue) {
		emit('input', null);
		hasError.value = false;
		errorMessage.value = '';
		validKind.value = '';
		return;
	}

	emit('input', cleanValue);
};

const onBlur = () => {
	validateValue(props.value);
};

watch(
	() => props.value,
	(newValue) => {
		const cleanValue = (newValue ?? '').replace(/\D/g, '');
		// Only complain while typing once the length can no longer grow into a valid document.
		if (cleanValue.length === 11 || cleanValue.length >= 14 || !cleanValue) {
			validateValue(newValue);
		} else {
			hasError.value = false;
			errorMessage.value = '';
			validKind.value = '';
		}
	}
);
</script>

<style scoped>
.has-error {
	border-color: var(--danger) !important;
}

.error-icon {
	color: var(--danger);
}

.success-icon {
	color: var(--success);
}

.error-message,
.success-message {
	font-size: 12px;
	margin-top: 4px;
}
</style>
