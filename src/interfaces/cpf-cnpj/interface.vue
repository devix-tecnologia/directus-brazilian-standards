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
import {
	CNPJ_LENGTH,
	CPF_LENGTH,
	type CPFOrCNPJKind,
	formatCPFOrCNPJInput,
	kindWhileTyping,
	normalizeCPFOrCNPJInput,
	parseCPFOrCNPJ,
} from '../../utils/cpf-cnpj';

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
const validKind = ref<CPFOrCNPJKind | ''>('');

const shouldValidate = computed(() => {
	if (typeof props.validate_document === 'boolean') return props.validate_document;
	if (typeof props.validateDocument === 'boolean') return props.validateDocument;
	return true;
});

const displayValue = computed(() => formatCPFOrCNPJInput(props.value));

const clearMessages = () => {
	hasError.value = false;
	errorMessage.value = '';
	validKind.value = '';
};

/** A CPF is complete at 11 digits; a CNPJ (numeric or alphanumeric) at 14 characters. */
const isComplete = (normalized: string): boolean =>
	kindWhileTyping(normalized) === 'CPF'
		? normalized.length === CPF_LENGTH
		: normalized.length === CNPJ_LENGTH;

const validateValue = (value: string | null | undefined): boolean => {
	clearMessages();

	const normalized = normalizeCPFOrCNPJInput(value);

	if (!normalized) {
		if (props.required) {
			hasError.value = true;
			errorMessage.value = 'CPF ou CNPJ é obrigatório';
			return false;
		}
		return true;
	}

	if (!shouldValidate.value) return true;

	if (!isComplete(normalized)) {
		hasError.value = true;
		errorMessage.value = 'Informe 11 dígitos (CPF) ou 14 caracteres (CNPJ)';
		return false;
	}

	// The CpfCnpj value object decides what a valid CPF or CNPJ is.
	const document = parseCPFOrCNPJ(normalized);

	if (!document) {
		hasError.value = true;
		errorMessage.value = `${kindWhileTyping(normalized)} inválido`;
		return false;
	}

	validKind.value = document.type as CPFOrCNPJKind;
	return true;
};

const updateValue = (newValue: string) => {
	const normalized = normalizeCPFOrCNPJInput(newValue);

	if (!normalized) {
		emit('input', null);
		clearMessages();
		return;
	}

	emit('input', normalized);
};

const onBlur = () => {
	validateValue(props.value);
};

watch(
	() => props.value,
	(newValue) => {
		const normalized = normalizeCPFOrCNPJInput(newValue);
		// Only complain while typing once the document is complete.
		if (!normalized || isComplete(normalized)) {
			validateValue(newValue);
		} else {
			clearMessages();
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
