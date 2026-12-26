# EcoQA Lab

Laboratório educacional de Quality Assurance para um inventário fictício de emissões. O objetivo é praticar análise de requisitos, testes funcionais e de API, equivalência, valor-limite, reporte de bugs e regressão.

## Tecnologias
- React, Next.js, TypeScript e CSS
- API REST (GET e POST)
- Testes automatizados com Node.js Test Runner
- GitHub Actions para validação contínua
- LocalStorage para persistência dos registros no navegador

## Executar
Pré-requisito: Node.js 22 ou superior.

```bash
npm ci
npm run dev
```

Abra http://localhost:3000.

## Testes
```bash
npm test
npm run typecheck
npm run build
```

A suíte deve aprovar os 12 critérios da versão corrigida e confirmar que a versão 1.0 contém exatamente três defeitos intencionais. O pipeline de CI executa os testes e gera a build.

## Roteiro de treinamento
1. Leia o Guia de QA.
2. Explore o inventário na versão 1.0.
3. Execute os 12 casos de teste; verifique as divergências.
4. Registre bugs com passos, resultado esperado e atual e severidade.
5. Alterne para v1.1 e execute a regressão.
6. Exporte as evidências em JSON.

## Critérios de aceite
- Descrição obrigatória (1 a 80 caracteres após remover espaços).
- Fonte: electricity, diesel ou gasoline.
- Quantidade numérica maior que zero e de até 100.000, inclusive.
- Emissões = quantidade × fator; arredondamento em duas casas.
- HTTP 200 para entrada válida; HTTP 400 para entrada inválida.

Os fatores de conversão são fictícios, destinados apenas ao treinamento.

## API REST

`GET /api/emissions` — informações e regras.

`POST /api/emissions?version=1.0` — versão com defeitos.
`POST /api/emissions?version=1.1` — versão corrigida.

Exemplo de corpo JSON:

```json
{"name":"Frota","source":"diesel","quantity":100}
```

O resultado correto para esse exemplo é 268 kg CO₂e. Importe o arquivo `postman/EcoQA.postman_collection.json` no Postman para rodar cenários de teste da API local.

## Limitações
Projeto pessoal de aprendizagem, não software ambiental oficial e sem vínculo com qualquer empresa. A API calcula, mas não persiste dados no servidor; o inventário e os bugs são armazenados no navegador. A versão 1.0 contém erros intencionais com fins didáticos. Não use os resultados para relatórios ambientais ou regulatórios reais.
