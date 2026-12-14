export function filtrarHorario(aulas,{turnos=[],dias=[],inicio='',fim='',bloqueados=[],horariosBusca=[]}) {
 const ativo=turnos.length>0||dias.length>0||inicio!==''||fim!==''||bloqueados.length>0||horariosBusca.length>0;
 if(!ativo)return true;
 if(!aulas.length)return false;
 if(inicio!==''&&fim!==''&&Number(inicio)>=Number(fim))return false;
 if(aulas.some(a=>bloqueados.includes(`${a.day}:${a.hour}`)))return false;
 if(horariosBusca.length&&!aulas.some(a=>horariosBusca.includes(`${a.day}:${a.hour}`)))return false;
 // Turno e faixa devem comportar todas as aulas; basta uma aula em um dos dias escolhidos.
 return (dias.length===0||aulas.some(a=>dias.includes(a.day))) && aulas.every(a=>
  (turnos.length===0||turnos.some(turno=>turno==='M'?a.hour<12:turno==='T'?a.hour>=12&&a.hour<18:a.hour>=18)) &&
  (inicio===''||a.hour>=Number(inicio)) && (fim===''||a.hour+1<=Number(fim)));
}

export function validarHorariosExcluidos(valor) {
 if (!Array.isArray(valor)) return [];
 return [...new Set(valor.filter(chave => typeof chave === 'string' && /^[1-7]:(?:[89]|1[0-9]|2[01])$/.test(chave)))];
}
