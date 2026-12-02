# Directus Brazilian Standards

> **Fork da Devix.** Este pacote, `@devix-tecnologia/directus-brazilian-standards`, é o
> [`directus-brazilian-standards`](https://github.com/brunribeiro/directus-brazilian-standards) de Bruno Ribeiro
> com a correção da interface de moeda proposta em
> [brunribeiro/directus-brazilian-standards#2](https://github.com/brunribeiro/directus-brazilian-standards/pull/2).
> Quando a correção for publicada no original, prefira o original.


Bundle de extensões para padrões brasileiros no Directus, com interfaces e displays para:

- Moeda (BRL)
- CEP
- CPF
- CNPJ
- CPF ou CNPJ no mesmo campo
- Telefone

## Funcionalidades

- Formatação em tempo real durante a digitação
- Validação para CPF, CNPJ, CEP e telefone
- Armazenamento limpo (apenas dígitos para CEP/CPF/CNPJ/telefone; no campo CPF ou CNPJ, também as letras do CNPJ alfanumérico)
- Formatação de moeda BRL com saída numérica
- Consulta opcional de CEP/CNPJ com preenchimento automático por mapeamento de campos
- Endpoint interno de proxy para consultas de API (mais compatível com restrições do Directus Studio)

## Extensões incluídas

### Interfaces

- `brazilian-currency`
- `brazilian-cep`
- `brazilian-cpf`
- `brazilian-cnpj`
- `brazilian-cpf-cnpj`
- `brazilian-phone`

### Exibições

- `brazilian-currency-display`
- `brazilian-cep-display`
- `brazilian-cpf-display`
- `brazilian-cnpj-display`
- `brazilian-cpf-cnpj-display`
- `brazilian-phone-display`

### Endpoint

- `brazilian-standards-proxy`
  - `GET /brazilian-standards-proxy/cep/:cep`
  - `GET /brazilian-standards-proxy/cnpj/:cnpj`

## Instalação

```bash
npm install directus-brazilian-standards
```

Ou instale via Marketplace do Directus.

## Como usar

### Moeda

- Tipo do campo: `decimal` (recomendado: precisão `12,2`)
- Interface: `Brazilian Currency`
- Exibição: `Brazilian Currency (BRL)`
- Digita-se como se escreve: `1.500,50`, `1500,5`, `R$ 12`, `-10,50`. Mais casas do que o campo guarda é recusado com aviso, nunca arredondado.
- Opção `decimal_places` (padrão 2) para campos com escala maior, como `decimal(18,6)`. Em campo `integer`, só reais inteiros.

### CEP

- Tipo do campo: `string` (tamanho máximo: `8`)
- Interface: `Brazilian CEP`
- Exibição: `Brazilian CEP`

### CPF

- Tipo do campo: `string` (tamanho máximo: `11`)
- Interface: `Brazilian CPF`
- Exibição: `Brazilian CPF`

### CNPJ

- Tipo do campo: `string` (tamanho máximo: `14`)
- Interface: `Brazilian CNPJ`
- Exibição: `Brazilian CNPJ`

### CPF ou CNPJ

Para o campo que guarda um ou outro (quem paga pode ser pessoa ou empresa).

- Tipo do campo: `string` (tamanho máximo: `18`, para aceitar também o valor já pontuado)
- Validação, formatação e normalização pelo objeto de valor `CpfCnpj` de [`@devix-tecnologia/value-objects`](https://www.npmjs.com/package/@devix-tecnologia/value-objects): o que é um CPF ou CNPJ válido, inclusive o CNPJ alfanumérico de 2026, fica num lugar só. A dependência vai empacotada no `dist/app.js`.
- Interface: `Brazilian CPF or CNPJ` — formata como CPF até 11 dígitos e vira CNPJ a partir do 12º caractere ou da primeira letra; aceita letras nos 12 primeiros caracteres do CNPJ (os dígitos verificadores são sempre números) e as mostra em maiúscula; guarda os 11 ou 14 caracteres sem pontuação e valida pelo objeto de valor
- Exibição: `Brazilian CPF or CNPJ` — formata o documento válido como o objeto de valor (`529.982.247-25`, `11.222.333/0001-81`, `12.ABC.345/01DE-..`); o inválido aparece como foi guardado, para não esconder um documento mal informado. Aceita o valor com ou sem pontuação. Opção `mask_digits` para esconder dígitos e letras.
- Limitação conhecida: a versão 2.6.0 do objeto de valor calcula os dígitos verificadores do CNPJ alfanumérico com A = 10, e a Receita Federal usa o código ASCII menos 48 (A = 17); o exemplo da Receita, `12.ABC.345/01DE-35`, é recusado. A correção é no objeto de valor.
- As interfaces e exibições separadas de CPF e de CNPJ validam pelo mesmo objeto de valor, mas a de CNPJ ainda guarda só dígitos (não aceita o CNPJ alfanumérico).

### Telefone

- Tipo do campo: `string` (tamanho máximo: `11`)
- Interface: `Brazilian Phone`
- Exibição: `Brazilian Phone`

## Mapeamento de preenchimento automático (CEP/CNPJ)

As interfaces de CEP e CNPJ aceitam mapeamento de campos em JSON.

### Mapeamento simples

```json
{
  "company_name": "razao_social",
  "city": "estabelecimento.cidade.nome",
  "state": "estabelecimento.estado.sigla"
}
```

### Mapeamento com concatenação

```json
{
  "full_address": "estabelecimento.tipo_logradouro + ' ' + estabelecimento.logradouro + ', ' + estabelecimento.numero",
  "contact": "estabelecimento.telefone1 + ' - ' + estabelecimento.email"
}
```

## Compatibilidade

- Host Directus: `^10.10.0 || ^11.0.0`
- Runtime Node.js: `>=18`
- Desenvolvimento (tooling de build): Node.js `>=20.19.0`

## Desenvolvimento

```bash
npm install
npm run build
npm run validate
npm run dev
```

## Licença

MIT
