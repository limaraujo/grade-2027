import {normalizarNome as norm} from '../shared/nomes.js';
// Só avalia automaticamente expressões cujos nomes e conectores são reconhecidos.
const nomesOrdenados = new WeakMap();
function prepararNomes(nomes) {
 let preparados = nomesOrdenados.get(nomes);
 if (!preparados) {
  preparados = [...new Set(nomes)].map(nome => ({nome, chave: norm(nome)})).filter(item => item.chave)
   .sort((a,b) => b.chave.length - a.chave.length);
  nomesOrdenados.set(nomes, preparados);
 }
 return preparados;
}
export function verificarExpressao(texto,concluidas,nomes,canonico = nome => nome){
 if(!texto.trim())return {estado:'ok',faltam:[]};
 let resto=norm(texto);const referencias=[];
 for(const {nome,chave} of prepararNomes(nomes)){
  if((' '+resto+' ').includes(' '+chave+' ')){
   const token=`REQ${referencias.length}`;referencias.push(nome);
   resto=(' '+resto+' ').replaceAll(' '+chave+' ',' '+token+' ').trim();
  }
 }
 const gruposTexto=resto.split(/\s+OU\s+/);
 if(!referencias.length||gruposTexto.some(grupo=>!/^REQ\d+(?:\s+(?:E\s+)?REQ\d+)*$/.test(grupo)))return {estado:'desconhecido',faltam:[]};
 const chave=nome=>norm(canonico(nome));
 const feitas=new Set(concluidas.map(chave));
 const grupos=gruposTexto.map(grupo=>[...grupo.matchAll(/REQ(\d+)/g)].map(m=>referencias[+m[1]]));
 const faltas=grupos.map(grupo=>grupo.filter(nome=>!feitas.has(chave(nome))));
 if(faltas.some(grupo=>grupo.length===0))return {estado:'ok',faltam:[]};
 return {estado:'pendente',faltam:faltas.sort((a,b)=>a.length-b.length)[0]};
}
