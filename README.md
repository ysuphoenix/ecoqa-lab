# EcoQA Lab

Laboratório de **Quality Assurance (QA)** aplicado a um sistema de inventário de emissões de carbono.

O projeto simula um ambiente de homologação em que o usuário analisa requisitos, executa testes manuais e automatizados, consome uma API REST, documenta defeitos e valida correções por meio de testes de regressão. É um projeto pessoal de aprendizagem, com dados e fatores de emissão fictícios.

## Objetivo

Demonstrar, na prática, como técnicas de qualidade de software auxiliam na identificação de inconsistências e na validação de regras de negócio antes de uma entrega.

## Funcionalidades

- **Inventário de emissões:** cadastro, cálculo e exclusão de atividades, com visualização do total e distribuição por fonte.
- **Plano de testes:** execução individual ou em lote de 12 cenários, comparação entre resultado esperado e obtido e filtros por status.
- **Registro de bugs:** documentação de título, severidade, passos para reprodução, resultado esperado, resultado obtido e acompanhamento da correção.
- **Explorador de API:** requisições HTTP GET e POST, edição de corpo JSON, visualização de status, conteúdo da resposta e duração.
- **Regressão:** alternância entre uma versão com defeitos intencionais (v1.0) e uma versão corrigida (v1.1).
- **Evidências:** exportação de resultados e defeitos em JSON.
- **Guia de QA:** roteiro para acompanhar as etapas de uma homologação.

## Tecnologias

| Tecnologia | Aplicação |
|---|---|
| React e Next.js | Interface e rotas da API |
| TypeScript e JavaScript | Lógica de negócio e aplicação |
| CSS | Estilização responsiva |
| API REST | Comunicação HTTP e validação das entradas |
| Node.js Test Runner | Testes automatizados de regras de negócio |
| Postman | Coleção de testes de API |
| GitHub Actions | Pipeline de integração contínua (CI) |
| LocalStorage | Persistência do inventário, dos bugs e do progresso no navegador |

## Como executar localmente

**Pré-requisitos:** Node.js 22 ou superior, npm e Git.

```bash
git clone https://github.com/ysuphoenix/ecoqa-lab.git
cd ecoqa-lab
npm ci
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

### Comandos úteis

```bash
npm test          # Executar testes automatizados
npm run typecheck # Verificar tipos TypeScript
npm run build     # Gerar a versão de produção
npm start         # Iniciar a versão de produção após o build
```

Nenhuma chave de API ou variável de ambiente é necessária.

## Regras de negócio e critérios de aceite

- A descrição da atividade deve conter de 1 a 80 caracteres após a remoção de espaços nas extremidades.
- A fonte de emissão deve ser eletricidade, diesel ou gasolina.
- A quantidade deve ser um número maior que zero e menor ou igual a 100.000.
- A emissão deve ser calculada multiplicando a quantidade pelo fator correspondente, com arredondamento em duas casas decimais.
- Requisições válidas devem retornar HTTP 200; requisições inválidas, HTTP 400.

| Fonte | Unidade | Fator fictício (kg CO₂e/unidade) |
|---|---|---:|
| Eletricidade | kWh | 0,10 |
| Diesel | L | 2,68 |
| Gasolina | L | 2,31 |

## Estratégia de testes

O plano contempla fluxos válidos, entradas inválidas, limites da regra de negócio e o contrato da API. São aplicadas as seguintes técnicas:

- **Teste funcional:** verificar se o cálculo atende ao comportamento esperado.
- **Partição de equivalência:** escolher representantes de classes válidas e inválidas.
- **Análise de valor-limite:** verificar entradas próximas aos limites permitidos.
- **Teste de API:** validar códigos HTTP e valores retornados.
- **Teste exploratório:** interagir livremente com o formulário e procurar inconsistências.
- **Reteste e regressão:** confirmar correções e verificar se as demais funcionalidades continuam operando.

### Casos de teste

| ID | Cenário | Resultado esperado | v1.0 | v1.1 |
|---|---|---|---|---|
| CT-001 | Eletricidade: 100 kWh | HTTP 200 · 10 kg CO₂e | Aprovado | Aprovado |
| CT-002 | Diesel: 100 L | HTTP 200 · 268 kg CO₂e | Falhou | Aprovado |
| CT-003 | Descrição contendo apenas espaços | HTTP 400 | Aprovado | Aprovado |
| CT-004 | Quantidade negativa (-1) | HTTP 400 | Aprovado | Aprovado |
| CT-005 | Quantidade igual a zero | HTTP 400 | Falhou | Aprovado |
| CT-006 | Quantidade positiva de 0,01 kWh | HTTP 200 · 0 kg CO₂e (arredondado) | Aprovado | Aprovado |
| CT-007 | Limite superior de 100.000 kWh | HTTP 200 · 10.000 kg CO₂e | Falhou | Aprovado |
| CT-008 | Quantidade superior ao limite (100.001) | HTTP 400 | Aprovado | Aprovado |
| CT-009 | Fonte inexistente | HTTP 400 | Aprovado | Aprovado |
| CT-010 | Quantidade enviada como texto | HTTP 400 | Aprovado | Aprovado |
| CT-011 | Arredondamento: 1,23 L de gasolina | HTTP 200 · 2,84 kg CO₂e | Aprovado | Aprovado |
| CT-012 | Ausência da quantidade | HTTP 400 | Aprovado | Aprovado |

### Resultado da validação

| Versão | Aprovados | Falhas | Taxa de aprovação |
|---|---:|---:|---:|
| v1.0 — defeitos intencionais | 9 | 3 | 75% |
| v1.1 — corrigida | 12 | 0 | 100% |

Os resultados acima correspondem aos cenários verificados na execução local da API. A suíte unitária possui 13 verificações: 12 da versão corrigida e uma que confirma a identificação dos três defeitos da v1.0. Isso não representa cobertura de 100% de todo o software.

### Defeitos reproduzíveis

| Caso relacionado | Comportamento esperado | Comportamento obtido na v1.0 | Correção na v1.1 |
|---|---|---|---|
| CT-002 | 100 L de diesel geram 268 kg CO₂e | Resultado de 225 kg CO₂e | Fator corrigido para 2,68 |
| CT-005 | Quantidade zero deve ser rejeitada | API aceita zero com HTTP 200 | Validação passa a exigir quantidade positiva |
| CT-007 | Quantidade 100.000 deve ser aceita | API rejeita o limite com HTTP 400 | Limite superior passa a ser inclusivo |

## Documentação da API REST

### Consultar o contrato

`GET /api/emissions`

Retorna informações do serviço, versões, fontes disponíveis, fatores fictícios e regras de entrada.

### Calcular emissões

`POST /api/emissions?version=1.1`

Envie o cabeçalho `Content-Type: application/json` e o corpo:

```json
{
  "name": "Frota",
  "source": "diesel",
  "quantity": 100
}
```

**Resposta válida — HTTP 200:**

```json
{
  "name": "Frota",
  "source": "diesel",
  "quantity": 100,
  "unit": "L",
  "scope": "Escopo 1",
  "factor": 2.68,
  "emissions": 268
}
```

**Resposta inválida — HTTP 400 (quantidade zero na versão corrigida):**

```json
{
  "error": "Quantidade deve ser maior que zero."
}
```

Use `version=1.0` para testar a versão com falhas. Sem o parâmetro, a API utiliza v1.1.

### Testes no Postman

1. Inicie a aplicação local.
2. Importe o arquivo [EcoQA.postman_collection.json](postman/EcoQA.postman_collection.json).
3. Defina `baseUrl` como `http://localhost:3000`.
4. Execute a coleção com `version` igual a `1.0`.
5. Registre as divergências e repita a execução com `version` igual a `1.1`.

## Fluxo de homologação

1. Ler os critérios de aceite no Guia de QA.
2. Executar testes exploratórios na versão 1.0.
3. Rodar os casos de teste e analisar as divergências.
4. Registrar bugs com passos reproduzíveis, resultado esperado e obtido.
5. Selecionar a versão 1.1 e fazer o reteste.
6. Executar a regressão completa.
7. Atualizar os status dos bugs de acordo com as evidências e exportar o relatório JSON.

## Integração contínua

O workflow `.github/workflows/ci.yml` executa, em pushes e pull requests, a instalação das dependências, os testes, a verificação de tipos e o build da aplicação. O resultado pode ser consultado na aba **Actions** do GitHub após a execução.

## Estrutura do projeto

```text
ecoqa-lab/
├── app/
│   ├── api/emissions/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   └── emissions.mjs
├── tests/
│   └── emissions.test.mjs
├── postman/
│   └── EcoQA.postman_collection.json
├── .github/workflows/
│   └── ci.yml
├── package.json
└── README.md
```

## Limitações e melhorias futuras

Este é um projeto educacional independente. Os fatores de emissão são fictícios e não devem ser utilizados para inventários ambientais oficiais. A API realiza os cálculos, mas não mantém uma base de dados no servidor; o inventário e os registros de QA permanecem no navegador.

Possíveis evoluções: integração com banco de dados, testes end-to-end com Playwright, testes de acessibilidade e ampliação da cobertura automatizada.
