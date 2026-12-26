import { calculate, SOURCES } from '../../../lib/emissions.mjs';

export async function GET() {
  return Response.json({service:'EcoQA API',versions:['1.0','1.1'],sources:SOURCES,contract:{name:'string de 1 a 80 caracteres',source:'electricity | diesel | gasoline',quantity:'number > 0 e <= 100000'},unit:'kg CO2e',note:'Fatores de emissão fictícios para treinamento.'});
}
export async function POST(request: Request) {
  const version = new URL(request.url).searchParams.get('version') || '1.1';
  if (!['1.0','1.1'].includes(version)) return Response.json({error:'Versão inválida.'},{status:400});
  try {
    const input = await request.json();
    const {status,body} = calculate(input,version);
    return Response.json(body,{status});
  } catch {
    return Response.json({error:'JSON inválido.'},{status:400});
  }
}
