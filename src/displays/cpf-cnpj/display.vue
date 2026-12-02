<template>
	<span :class="{ 'cpf-cnpj-value': true, masked: maskDigits }">
		{{ formattedValue }}
	</span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { formatCPFOrCNPJ, maskCPFOrCNPJ } from '../../utils/formatters';

interface Props {
	value?: string | null;
	mask_digits?: boolean;
	maskDigits?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
	value: null,
	mask_digits: false,
	maskDigits: undefined,
});

const maskDigits = computed(() => {
	if (typeof props.mask_digits === 'boolean') return props.mask_digits;
	if (typeof props.maskDigits === 'boolean') return props.maskDigits;
	return false;
});

const formattedValue = computed(() => {
	if (maskDigits.value) return maskCPFOrCNPJ(props.value);
	return formatCPFOrCNPJ(props.value);
});
</script>

<style scoped>
.cpf-cnpj-value {
	font-family: var(--family-sans-serif);
	color: var(--foreground-normal);
}

.cpf-cnpj-value.masked {
	color: var(--foreground-subdued);
	font-weight: bold;
}
</style>
