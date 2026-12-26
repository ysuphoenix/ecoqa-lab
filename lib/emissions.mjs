// Fatores fictícios, apenas para aprendizado de QA; não são dados oficiais de emissões.
export const SOURCES = {
  electricity: {label: 'Eletricidade', unit: 'kWh', factor: 0.1, scope: 'Escopo 2'},
  diesel: {label: 'Diesel', unit: 'L', factor: 2.68, scope: 'Escopo 1'},
  gasoline: {label: 'Gasolina', unit: 'L', factor: 2.31, scope: 'Escopo 1'},
};
export function calculate(input, version = '1.1') {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {status:400, body:{error:'Envie um objeto JSON.'}};
  const {name, source, quantity} = input;
  if (typeof name !== 'string' || !name.trim() || name.trim().length>80) return {status:400,body:{error:'Informe uma descrição de 1 a 80 caracteres.'}};
  if (typeof source !== 'string' || !Object.hasOwn(SOURCES, source)) return {status:400,body:{error:'Fonte inválida.'}};
  if (typeof quantity !== 'number' || !Number.isFinite(quantity)) return {status:400,body:{error:'Quantidade deve ser numérica.'}};
  if (quantity < 0 || (version !== '1.0' && quantity === 0)) return {status:400,body:{error:'Quantidade deve ser maior que zero.'}};
  if (quantity > 100000 || (version === '1.0' && quantity === 100000)) return {status:400,body:{error:'Quantidade máxima: 100.000.'}};
  const info=SOURCES[source];
  // Defeitos didáticos deliberados da versão 1.0.
  const factor=version==='1.0' && source==='diesel' ? 2.25 : info.factor;
  return {status:200,body:{name:name.trim(),source,quantity,unit:info.unit,scope:info.scope,factor,emissions: Math.round(quantity*factor*100)/100}};
}
export const CASES = [
  {id:'CT-001',title:'Cálculo de eletricidade',type:'Funcional',input:{name:'Escritório',source:'electricity',quantity:100},status:200,emissions:10,why:'100 × 0,10 = 10 kg CO₂e.'},
  {id:'CT-002',title:'Cálculo de diesel',type:'Funcional',input:{name:'Frota',source:'diesel',quantity:100},status:200,emissions:268,why:'100 × 2,68 = 268 kg CO₂e.'},
  {id:'CT-003',title:'Descrição vazia',type:'Equivalência',input:{name:'   ',source:'diesel',quantity:10},status:400,why:'Campos obrigatórios não aceitam apenas espaços.'},
  {id:'CT-004',title:'Quantidade negativa',type:'Equivalência',input:{name:'Frota',source:'diesel',quantity:-1},status:400,why:'Quantidade negativa é uma classe inválida.'},
  {id:'CT-005',title:'Limite inferior: zero',type:'Valor-limite',input:{name:'Escritório',source:'electricity',quantity:0},status:400,why:'A quantidade deve ser estritamente maior que zero.'},
  {id:'CT-006',title:'Limite inferior válido',type:'Valor-limite',input:{name:'Escritório',source:'electricity',quantity:0.01},status:200,emissions:0,why:'0,01 é positivo; o resultado arredondado a duas casas é zero.'},
  {id:'CT-007',title:'Limite superior: 100.000',type:'Valor-limite',input:{name:'Usina',source:'electricity',quantity:100000},status:200,emissions:10000,why:'O limite de 100.000 é inclusivo.'},
  {id:'CT-008',title:'Acima do limite',type:'Valor-limite',input:{name:'Usina',source:'electricity',quantity:100001},status:400,why:'O valor acima de 100.000 deve ser rejeitado.'},
  {id:'CT-009',title:'Fonte inexistente',type:'Contrato API',input:{name:'Teste',source:'unknown',quantity:10},status:400,why:'Somente as três fontes especificadas são aceitas.'},
  {id:'CT-010',title:'Quantidade como texto',type:'Contrato API',input:{name:'Teste',source:'electricity',quantity:'100'},status:400,why:'O contrato REST exige um número JSON, não uma string.'},
  {id:'CT-011',title:'Arredondamento decimal',type:'Funcional',input:{name:'Carro',source:'gasoline',quantity:1.23},status:200,emissions:2.84,why:'1,23 × 2,31 = 2,8413; arredondar para 2,84.'},
  {id:'CT-012',title:'Quantidade ausente',type:'Contrato API',input:{name:'Teste',source:'gasoline'},status:400,why:'Quantidade é obrigatória.'}
];
