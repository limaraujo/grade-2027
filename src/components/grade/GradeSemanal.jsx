import React, {useState} from 'react';
import {nomeExibido} from '../../domain/shared/nomes.js';
import {blocosDoHorario, corDaDisciplina} from '../../domain/grade/blocosHorario.js';
import { Button } from '../ui/button.jsx';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip.jsx';
import { ComboboxSelect } from '../ui/combobox.jsx';
import { DuckMascot } from '../shared/DuckMascot.jsx';
import { exportarHorario } from '../../domain/grade/exportarHorario.js';
import { CalendarDays, CalendarX, Download, Link2 } from 'lucide-react';
import { criarLinkGrade } from '../../domain/grade/linkGrade.js';

const dias = [[2,'Segunda'],[3,'Terça'],[4,'Quarta'],[5,'Quinta'],[6,'Sexta'],[7,'Sábado'],[1,'Domingo']];
const turnos = {M:[8,9,10,11], T:[12,13,14,15,16,17], N:[18,19,20,21]};
const rotulos = {M:'Manhã', T:'Tarde', N:'Noite'};
const horaTexto = hora => `${String(hora).padStart(2,'0')}:00`;

function CompartilharGrade({ chosen, cores }) {
  const [resultado, setResultado] = useState(null);
  const link = chosen.length ? criarLinkGrade(globalThis.location?.href ?? 'http://localhost/', chosen, cores) : '';
  async function copiar() {
    try {
      await navigator.clipboard.writeText(link);
      setResultado({ link, copiado: true });
    } catch {
      setResultado({ link, copiado: false });
    }
  }
  return <>
    <Button type="button" disabled={!link} onClick={copiar}><Link2 aria-hidden="true" />Copiar link da grade</Button>
    {link && resultado?.link === link && (resultado.copiado
      ? <span role="status" className="note">Link copiado!</span>
      : <label className="field tw-w-full">Copie o link manualmente
          <input className="control" readOnly value={link} onFocus={e => e.target.select()} />
        </label>)}
  </>;
}

export default function GradeSemanal({chosen, courseSchedule, bloqueados, setBloqueados, horariosBusca = [], setHorariosBusca = () => {}, cores = {}, compartilhada = false}) {
  const [modo, setModo] = useState('visualizar');
  const [erroExportacao, setErroExportacao] = useState('');
  const [exportando, setExportando] = useState(false);
  const salvar = async formato => {
    setErroExportacao('');
    setExportando(true);
    try { await exportarHorario(formato, chosen, courseSchedule, bloqueados, cores); }
    catch { setErroExportacao('Não foi possível salvar o horário. Tente novamente.'); }
    finally { setExportando(false); }
  };
  const editando = modo !== 'visualizar';
  const [turno, setTurno] = useState('all');
  const marcados = new Set(bloqueados);
  const procurados = new Set(horariosBusca);
  const turnosVisiveis = Object.keys(turnos).filter(t => editando ||
    chosen.some(c => courseSchedule.get(c.id).some(a => turnos[t].includes(a.hour))) ||
    bloqueados.some(chave => turnos[t].includes(Number(chave.split(':')[1]))) || horariosBusca.some(chave => turnos[t].includes(Number(chave.split(':')[1]))));
  const ativo = turno === 'all' || turnosVisiveis.includes(turno) ? turno : 'all';
  const horas = (ativo === 'all' ? turnosVisiveis : [ativo]).flatMap(t => turnos[t]);
  const diasVisiveis = dias.filter(([dia]) => dia >= 2 && dia <= 6 || editando ||
    chosen.some(c => courseSchedule.get(c.id).some(a => a.day === dia)) ||
    bloqueados.some(chave => Number(chave.split(':')[0]) === dia) || horariosBusca.some(chave => Number(chave.split(':')[0]) === dia));
  const alternar = chave => {
    const setter = modo === 'buscar' ? setHorariosBusca : setBloqueados;
    setter(atuais => atuais.includes(chave) ? atuais.filter(item => item !== chave) : [...atuais, chave]);
  };
  const semConflitos = chosen.length > 0 && !chosen.some((curso, indice) => chosen.slice(indice + 1).some(outro => {
    const horariosCurso = new Set((courseSchedule.get(curso.id) || []).map(aula => `${aula.day}:${aula.hour}`));
    return (courseSchedule.get(outro.id) || []).some(aula => horariosCurso.has(`${aula.day}:${aula.hour}`));
  }));
  const blocos = blocosDoHorario(chosen, courseSchedule, horas);

  return <section className="panel schedule-panel">
    <div className="step-label">{compartilhada ? 'UFPE · 2027.1' : 'Etapa 3 · Planejamento'}</div>
    <div className={`sectionhead schedule-heading ${chosen.length > 0 && !semConflitos ? "has-conflict" : ""}`}>
      {!(chosen.length > 0 && !semConflitos) && <div className="schedule-heading-duck"><DuckMascot state={semConflitos ? "success" : "studying"} size={112} /></div>}
      <div className="schedule-heading-copy">
        <h2>{compartilhada ? 'Grade compartilhada' : 'Minha grade semanal'}</h2>
        {semConflitos && <div className="grade-clear-status" role="status"><span>Sua grade está sem conflitos de horário.</span></div>}
      </div>
      <ComboboxSelect className="schedule-turn-combobox" aria-label="Turno do calendário" value={ativo} onChange={setTurno} disabled={!turnosVisiveis.length} options={[["all", "Todos os turnos"], ...turnosVisiveis.map(t => [t, rotulos[t]])]} />
    </div>
    <div className="schedule-export tw-mt-4">
      <div><h3>Salvar horário e compartilhar</h3><p className="note">O link inclui as turmas selecionadas, inclusive as locais, e suas cores.</p></div>
      <div className="tw-flex tw-flex-wrap tw-gap-2">
        <CompartilharGrade chosen={chosen} cores={cores} />
        <Button type="button" variant="outline" disabled={!chosen.length || exportando} onClick={() => salvar('png')}><Download aria-hidden="true" />PNG</Button>
        <Button type="button" variant="outline" disabled={!chosen.length || exportando} onClick={() => salvar('pdf')}><Download aria-hidden="true" />PDF</Button>
        <Button type="button" variant="outline" disabled={!chosen.length || exportando} onClick={() => salvar('json')}><Download aria-hidden="true" />JSON</Button>
      </div>
    </div>
    {erroExportacao && <p role="alert" className="tw-text-rose-700">{erroExportacao}</p>}
    {!compartilhada && <div className="tw-mt-4 tw-grid tw-gap-3 sm:tw-grid-cols-2">
      <section className={`tw-rounded-xl tw-border tw-p-3 ${modo === 'buscar' ? 'tw-border-sky-300 tw-bg-sky-50' : 'tw-border-slate-200'}`}>
        <div className="tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-2">
          <h3 className="schedule-action-title"><CalendarDays aria-hidden="true" />Buscar por horários</h3>
          <Button type="button" variant={modo === 'buscar' ? 'default' : 'outline'} aria-pressed={modo === 'buscar'} onClick={() => setModo(modo === 'buscar' ? 'visualizar' : 'buscar')}
            >{modo === 'buscar' ? 'Concluir busca' : 'Marcar horários'}</Button>
        </div>
        <p className="note">Filtra o catálogo por aulas que ocorram nos horários marcados.</p>
        <div className="tw-flex tw-items-center tw-justify-between tw-gap-2"><span className="tw-text-xs tw-text-slate-600">{horariosBusca.length} horários marcados</span>
          {!!horariosBusca.length && <Button type="button" variant="ghost" onClick={() => setHorariosBusca([])} className="tw-min-h-11 tw-text-xs tw-font-semibold tw-text-sky-800 tw-underline">Limpar busca</Button>}
        </div>
      </section>
      <section className={`tw-rounded-xl tw-border tw-p-3 ${modo === 'excluir' ? 'tw-border-rose-300 tw-bg-rose-50' : 'tw-border-slate-200'}`}>
        <div className="tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-2">
          <h3 className="schedule-action-title"><CalendarX aria-hidden="true" />Excluir horários</h3>
          <Button type="button" variant={modo === 'excluir' ? 'default' : 'outline'} aria-pressed={modo === 'excluir'} onClick={() => setModo(modo === 'excluir' ? 'visualizar' : 'excluir')}
            >{modo === 'excluir' ? 'Concluir exclusões' : 'Marcar horários'}</Button>
        </div>
        <p className="note">Oculta do catálogo turmas que tenham aula nos horários marcados.</p>
        <div className="tw-flex tw-items-center tw-justify-between tw-gap-2"><span className="tw-text-xs tw-text-slate-600">{bloqueados.length} indisponíveis</span>
          {!!bloqueados.length && <Button type="button" variant="ghost" onClick={() => setBloqueados([])} className="tw-min-h-11 tw-text-xs tw-font-semibold tw-text-rose-800 tw-underline">Limpar exclusões</Button>}
        </div>
      </section>
    </div>}
    {editando && <p id="instrucoes-horarios" className="tw-mt-4 tw-rounded-lg tw-bg-blue-50 tw-p-3 tw-text-sm tw-leading-relaxed tw-text-blue-900">
      {modo === 'buscar' ? 'Busca ativa: clique nas células para adicionar ou remover horários desejados.' : 'Exclusão ativa: clique nas células para bloquear ou liberar horários.'}
    </p>}
    <div className="scroll tw-mt-4" tabIndex={0} role="region" aria-label="Calendário semanal; role horizontalmente para ver todos os dias">
      {!horas.length && !compartilhada && <div className="schedule-empty empty-with-duck" role="status"><DuckMascot state="sleeping" size={112} /><div><h3>Sua grade ainda está vazia.</h3><p>Selecione uma disciplina para começar ou use as ações acima para marcar horários.</p></div></div>}
      <div className="grid schedule-grid-dark" hidden={!horas.length} style={{gridTemplateColumns:`58px repeat(${diasVisiveis.length}, minmax(110px, 1fr))`, gridTemplateRows:`40px repeat(${horas.length}, 76px)`}}>
        <div className="corner" style={{gridColumn:1,gridRow:1}}>Hora</div>
        {diasVisiveis.map(([dia,nome],coluna) => <div className="day" key={dia} style={{gridColumn:coluna+2,gridRow:1}}>{nome}</div>)}
        {horas.map((hora,linha) => <React.Fragment key={hora}>
          <div className="time" style={{gridColumn:1,gridRow:linha+2}}>{horaTexto(hora)}</div>
          {diasVisiveis.map(([dia,nome],coluna) => {
            const chave = `${dia}:${hora}`, bloqueado = marcados.has(chave), buscado = procurados.has(chave), marcado = modo === 'buscar' ? buscado : bloqueado;
            const aulas = chosen.filter(c => courseSchedule.get(c.id).some(a => a.day === dia && a.hour === hora));
            const estilo = {gridColumn:coluna+2,gridRow:linha+2};
            const classe = `cell tw-min-w-0 tw-text-left ${bloqueado ? 'tw-bg-rose-100' : buscado ? 'tw-bg-sky-100 tw-ring-1 tw-ring-inset tw-ring-sky-400' : aulas.length>1 ? 'clash' : ''}`;
            const conteudo = bloqueado ? <span className="tw-text-[10px] tw-font-bold tw-text-rose-800">Indisponível</span> : editando && !aulas.length && !buscado ? <span aria-hidden="true" className="tw-text-lg tw-text-slate-400">+</span> : null;
            return editando ? <Button key={dia} type="button" variant="ghost" aria-pressed={marcado} aria-describedby="instrucoes-horarios"
              aria-label={`${marcado ? 'Remover marcação' : modo === 'buscar' ? 'Buscar aulas' : 'Excluir horário'} ${nome}, ${horaTexto(hora)}–${horaTexto(hora+1)}${aulas.length ? `, ${aulas.map(c=>nomeExibido(c.name)).join(', ')}` : ''}`}
              onClick={() => alternar(chave)} style={estilo}
              className={`${classe} tw-rounded-none ${modo === 'buscar' ? 'hover:tw-bg-sky-50' : 'hover:tw-bg-rose-50'} focus-visible:tw-z-20 focus-visible:tw-outline-offset-[-2px]`}>{conteudo}</Button>
              : <div key={dia} style={estilo} className={classe}>{conteudo}</div>;
          })}
        </React.Fragment>)}
        {blocos.map(bloco => {
          const {turma, dia, inicio, fim, coluna, colunas} = bloco;
          const codigo = turma.code || turma.id;
          const corPersonalizada = /^#[0-9a-f]{6}$/i.test(cores?.[codigo] || '');
          const cor = corPersonalizada ? corDaDisciplina(codigo, cores) : 'var(--color-accent)';
          const conflito = chosen.some(outra => outra.id !== turma.id && (courseSchedule.get(outra.id) || []).some(aula => aula.day === dia && aula.hour >= inicio && aula.hour < fim));
          const descricao = `${nomeExibido(turma.name)} · código ${codigo} · ${turma.teacher || 'Professor a definir'} · ${horaTexto(inicio)}–${horaTexto(fim)}${conflito ? ' · conflito de horário' : ''}`;
          return <Tooltip key={`${turma.id}-${dia}-${inicio}`} disabled={editando}><TooltipTrigger render={<article aria-label={descricao} tabIndex={editando ? undefined : 0}
            className={`event tw-z-10 tw-my-0.5 tw-min-w-0 tw-overflow-y-auto ${conflito ? 'event-has-conflict' : ''} ${editando ? 'tw-pointer-events-none tw-opacity-80' : ''}`}
            style={{gridColumn:diasVisiveis.findIndex(([d])=>d===dia)+2, gridRow:`${horas.indexOf(inicio)+2} / span ${fim-inicio}`, width:`calc(${100/colunas}% - 4px)`, marginLeft:`calc(${coluna*100/colunas}% + 2px)`, '--event-indicator':cor}} />}>
            <h3 className="tw-break-words">{nomeExibido(turma.name)}</h3>
            <p className="event-code">{codigo} · {horaTexto(inicio)}–{horaTexto(fim)}</p>
            <p className="tw-mt-1 tw-break-words">{turma.teacher || 'Professor a definir'}</p>
            {conflito && <p className="event-conflict"><span aria-hidden="true">⚠</span> Conflito de horário</p>}
          </TooltipTrigger><TooltipContent><p>{descricao}</p></TooltipContent></Tooltip>;
        })}
      </div>
    </div>
    {!compartilhada && <p className="note">Os horários são locais. Cores e marcações ficam salvas neste navegador.{!!bloqueados.length && ' Turmas sem horário informado ficam ocultas enquanto houver exclusões.'}</p>}
  </section>;
}
