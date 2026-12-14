import {nomeExibido} from '../shared/nomes.js';

const inicio={M:6,T:12,N:18};
const dias={1:'Domingo',2:'Segunda-feira',3:'Terça-feira',4:'Quarta-feira',5:'Quinta-feira',6:'Sexta-feira',7:'Sábado'};
export function aulasDoSigaa(codigo){
 const aulas=[];
 for(const token of String(codigo||'').trim().split(/\s+/)){
  const partes=token.match(/^([1-7]+)([MTN])([1-6]+)$/);
  if(!partes)continue;
  for(const dia of partes[1])for(const periodo of partes[3]){
   const hora=inicio[partes[2]]+Number(periodo)-1;
   if(partes[2]==='N'&&hora>21)continue;
   aulas.push({day:Number(dia),hour:hora});
  }
 }
 return aulas;
}
export function horarioLegivel(codigo){
 const aulas=aulasDoSigaa(codigo);
 if(!aulas.length)return 'Horário a definir';
 const intervalos=new Map();
 for(const dia of [...new Set(aulas.map(a=>a.day))].sort((a,b)=>a-b)){
  const horas=[...new Set(aulas.filter(a=>a.day===dia).map(a=>a.hour))].sort((a,b)=>a-b);
  let comeco=horas[0],fim=comeco;
  for(const hora of [...horas.slice(1),null]){
   if(hora===fim+1){fim=hora;continue;}
   const chave=`${comeco}-${fim+1}`;
   if(!intervalos.has(chave))intervalos.set(chave,[]);
   intervalos.get(chave).push(dia);
   comeco=fim=hora;
  }
 }
 const nomesDias=lista=>lista.map((dia,index)=>index===0?dias[dia]:dias[dia].toLowerCase()).join(', ').replace(/, ([^,]+)$/, ' e $1');
 return [...intervalos.entries()].sort(([a],[b])=>{
  const [inicioA,fimA]=a.split('-').map(Number),[inicioB,fimB]=b.split('-').map(Number);
  return inicioA-inicioB||fimA-fimB;
 }).map(([intervalo,lista])=>{
  const [comeco,fim]=intervalo.split('-').map(Number);
  return `${nomesDias(lista)}, ${String(comeco).padStart(2,'0')}h–${String(fim).padStart(2,'0')}h`;
 }).join(' · ');
}

export function statusDoHorario(turma, selecionadas) {
 const descrever = item => `${item.name ? nomeExibido(item.name) : item.code || item.id}${item.turma ? ` · Turma ${item.turma}` : ''}`;
 const outras = selecionadas.filter(item => item.id !== turma.id);
 const mesmaDisciplina = turma.code && outras.find(item => item.code === turma.code);
 if (mesmaDisciplina) {
  return {texto:'Disciplina já selecionada', classe:'unknown',
   detalhe:`Você já adicionou ${descrever(mesmaDisciplina)} à grade.`};
 }
 const aulas = aulasDoSigaa(turma.slot);
 if (!aulas.length) return {texto:'Horário a definir', classe:'unknown',
  detalhe:'Esta turma não possui horário informado. Ainda não é possível verificar conflitos.'};
 const conflitos = outras.filter(item => {
  const ocupados = new Set(aulasDoSigaa(item.slot).map(aula => `${aula.day}:${aula.hour}`));
  return aulas.some(aula => ocupados.has(`${aula.day}:${aula.hour}`));
 });
 if (conflitos.length) {
  return {texto:'Horário incompatível', classe:'no',
   detalhe:`Coincide com:\n${conflitos.map(item => `${descrever(item)} — ${horarioLegivel(item.slot)}`).join('\n')}`};
 }
 const semHorario = outras.filter(item => !aulasDoSigaa(item.slot).length);
 if (semHorario.length) {
  return {texto:'Horário a conferir', classe:'unknown',
   detalhe:`Não é possível conferir toda a grade porque estas turmas estão sem horário: ${semHorario.map(descrever).join('; ')}.`};
 }
 return {texto:'Horário compatível', classe:'ok',
  detalhe:'Não há conflito com os horários das outras turmas selecionadas. Os requisitos são apresentados separadamente.'};
}
