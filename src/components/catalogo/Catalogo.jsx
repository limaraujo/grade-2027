import React from "react";
import { rotuloClassificacao } from "../../domain/curriculo/curriculo.js";
import { nomeExibido } from "../../domain/shared/nomes.js";
import { horarioLegivel } from "../../domain/grade/horarios.js";
import Requisitos from "../shared/Requisitos.jsx";
import { StatusHorario, BotaoTurma } from "../shared/TurmaControles.jsx";
import { ComboboxSelect } from "../ui/combobox.jsx";
import { DuckMascot } from "../shared/DuckMascot.jsx";
import { Button } from "../ui/button.jsx";

const opcoesTipo = [
  ["all", "Todas"],
  ["Obrigatória", "Obrigatórias"],
  ["Eletiva de perfil", "De perfil"],
  ["Eletiva livre", "Livres"],
  ["Eletiva avançada", "Avançadas"],
  ["Local", "Locais"],
];

const nomesDias = { 1: "Dom", 2: "Seg", 3: "Ter", 4: "Qua", 5: "Qui", 6: "Sex", 7: "Sáb" };

function TurmaDisponivel({ turma, curso, tipo, codigosDiferentes, selecionada, pendente, status, concluidas, selecionadas, toggle }) {
  return <div className={`tw-rounded-lg tw-border tw-p-3 ${selecionada ? "tw-border-blue-300 tw-bg-blue-50" : "tw-border-slate-200 tw-bg-slate-50"}`}>
    <div className="tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-2">
      <b className="tw-text-sm">{turma.teacher?.trim() || "Professor a definir"}</b>
      {selecionada && <span className="badge tw-bg-blue-100 tw-text-blue-800">Na grade</span>}
    </div>
    <p className="tw-mt-2 tw-text-sm tw-font-medium">{horarioLegivel(turma.slot)}</p>
    <StatusHorario status={status} />
    <p className="tw-my-2 tw-text-xs tw-leading-relaxed tw-text-slate-500">
      {turma.code} · {turma.hours}h · {(curso !== "all" || turma.local) && `${tipo} · `}Oferta: {turma.origin}
    </p>
    {curso !== "all" && !turma.local && !turma.origin.includes(curso) &&
      <p className="tw-mb-2 tw-text-xs tw-text-amber-800">Oferta de outro curso; equivalência curricular não confirmada.</p>}
    {codigosDiferentes &&
      <Requisitos livre={turma.local || tipo === "Eletiva livre"} curso={curso} nome={turma.name} concluidas={concluidas} selecionadas={selecionadas} />}
    <BotaoTurma selecionada={selecionada} pendente={pendente} onClick={() => toggle(turma.id)} />
    {pendente && <p className="tw-mt-2 tw-text-xs tw-text-amber-800">Conclua os pré-requisitos indicados ou atualize seu histórico.</p>}
  </div>;
}

function DisciplinaDisponivel({ turmas, curso, classificacao, requirementFor, statusHorario, selectedSet, toggle, concluidas, selecionadas }) {
  const materia = turmas[0];
  const tipo = rotuloClassificacao(curso, materia, classificacao(materia));
  const requisitos = requirementFor(materia);
  const codigosDiferentes = new Set(turmas.map(turma => turma.code)).size > 1;

  return <details open className="tw-rounded-xl tw-border tw-border-slate-200 tw-bg-white tw-p-4">
    <summary className="tw-cursor-pointer tw-text-base tw-leading-snug">
      <h3 className="tw-inline">{nomeExibido(materia.name)}</h3>
      <span className="tw-ml-2 tw-text-sm tw-text-slate-500">· {turmas.length} {turmas.length === 1 ? "turma" : "turmas"}</span>
    </summary>
    <div>
      <span className="badge tw-mt-3 tw-bg-blue-50 tw-text-blue-800">{codigosDiferentes ? "Ofertas com códigos diferentes" : tipo}</span>
      <p className="tw-mt-1 tw-text-xs tw-text-slate-500">{codigosDiferentes ? "Confira código e carga horária de cada oferta" : `${materia.hours}h · ${materia.code}`}</p>
      {codigosDiferentes ?
        <p className="tw-mt-3 tw-text-xs tw-leading-relaxed tw-text-amber-800">Mesmo nome não confirma equivalência entre códigos. Confira no SIGAA antes de usar a oferta para cumprir o currículo.</p> :
        curso !== "all" && <p className={`tw-mt-3 tw-text-xs tw-leading-relaxed ${requisitos.avisos.length ? "tw-text-amber-800" : "tw-text-slate-500"}`}>
          {materia.local ? "Disciplina cadastrada apenas neste navegador." : tipo === "Eletiva livre" ? "Requisitos dispensados no planejamento de eletiva livre." : requisitos.avisos.join(" · ") || "Requisitos atendidos"}
        </p>}
      {!codigosDiferentes && <Requisitos livre={materia.local || tipo === "Eletiva livre"} curso={curso} nome={materia.name} concluidas={concluidas} selecionadas={selecionadas} />}
      <div className="tw-mt-3 tw-space-y-3">
        {turmas.map(turma => {
          const selecionada = selectedSet.has(turma.id);
          const pendente = !selecionada && requirementFor(turma).pre.estado === "pendente";
          return <TurmaDisponivel
            key={turma.id} turma={turma} curso={curso} codigosDiferentes={codigosDiferentes}
            tipo={rotuloClassificacao(curso, turma, classificacao(turma))}
            selecionada={selecionada} pendente={pendente} status={statusHorario(turma)}
            concluidas={concluidas} selecionadas={selecionadas} toggle={toggle}
          />;
        })}
      </div>
    </div>
  </details>;
}

export default function Catalogo({ grupos, total, query, setQuery, tipo, setTipo, curso, classificacao, requirementFor, statusHorario, selectedSet, toggle, concluidas, chosen, limpar, horariosBusca = [], setHorariosBusca, mostrarConflitos = false, setMostrarConflitos = () => {}, mostrarPendentes = false, setMostrarPendentes = () => {}, standalone = false }) {
  const horariosLegiveis = horariosBusca.map(chave => {
    const [dia, hora] = chave.split(":").map(Number);
    return `${nomesDias[dia]} ${String(hora).padStart(2, "0")}:00`;
  });
  const selecionadas = chosen.map(turma => turma.name);

  return <section className={`panel tw-flex tw-flex-col ${standalone ? "" : "xl:tw-absolute xl:tw-inset-0 xl:tw-overflow-hidden"}`} aria-labelledby="titulo-catalogo">
    <div className="sectionhead tw-shrink-0"><h2 id="titulo-catalogo">Disciplinas disponíveis</h2><span role="status" className="badge">{grupos.size} disciplinas · {total} turmas</span></div>
    <div className="tw-my-4 tw-grid tw-shrink-0 tw-gap-3 sm:tw-grid-cols-[1fr_140px]">
      <label className="field">Buscar<input className="control" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Disciplina ou professor" /></label>
      <label className="field">Tipo<ComboboxSelect value={tipo} disabled={curso === "all"} onChange={setTipo} options={opcoesTipo} /></label>
    </div>
    {!standalone && <label className="tw-mb-3 tw-flex tw-min-h-11 tw-cursor-pointer tw-items-center tw-gap-2 tw-rounded-lg tw-border tw-border-slate-200 tw-px-3 tw-text-sm"><input type="checkbox" checked={mostrarConflitos} onChange={event => setMostrarConflitos(event.target.checked)} />Incluir turmas com conflito com minha grade</label>}
    {!standalone && <label className="tw-mb-3 tw-flex tw-min-h-11 tw-cursor-pointer tw-items-center tw-gap-2 tw-rounded-lg tw-border tw-border-slate-200 tw-px-3 tw-text-sm"><input type="checkbox" checked={mostrarPendentes} onChange={event => setMostrarPendentes(event.target.checked)} />Mostrar disciplinas com pré-requisitos pendentes</label>}
    {horariosBusca.length > 0 && <div className="tw-mb-3 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-2 tw-rounded-lg tw-border tw-border-sky-200 tw-bg-sky-50 tw-p-3 tw-text-xs tw-text-sky-950">
      <span><strong>Filtro de horário ativo:</strong> mostrando turmas com aula em pelo menos um dos horários marcados ({horariosLegiveis.join(" · ")}).</span>
      <Button type="button" variant="ghost" onClick={() => setHorariosBusca([])} className="tw-min-h-11 tw-font-semibold tw-text-sky-800 tw-underline">Limpar busca por horário</Button>
    </div>}
    {curso === "all" && <p className="note tw-shrink-0">Selecione seu curso para consultar a classificação e os requisitos.</p>}
    <div className="tw-space-y-4 xl:tw-min-h-0 xl:tw-flex-1 xl:tw-overflow-y-auto xl:tw-overscroll-contain xl:tw-pr-2">
      {!total && <div className="schedule-empty empty-with-duck" role="status" aria-live="polite"><DuckMascot state="searching" size={104} /><div>
        <h3>Nenhuma disciplina encontrada.</h3><p>Experimente ajustar os filtros.</p>
        <div className="tw-mt-4 tw-flex tw-flex-wrap tw-justify-center tw-gap-2">
          {horariosBusca.length > 0 && <Button type="button" variant="outline" onClick={() => setHorariosBusca([])}>Limpar busca por horário</Button>}
          <Button type="button" variant="outline" onClick={limpar}>Limpar todos os filtros</Button>
        </div>
      </div></div>}
      {[...grupos.entries()].map(([nome, turmas]) => <DisciplinaDisponivel
        key={nome} turmas={turmas} curso={curso} classificacao={classificacao}
        requirementFor={requirementFor} statusHorario={statusHorario} selectedSet={selectedSet}
        toggle={toggle} concluidas={concluidas} selecionadas={selecionadas}
      />)}
    </div>
  </section>;
}
