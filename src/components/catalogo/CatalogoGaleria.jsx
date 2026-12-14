import React, { useState } from "react";
import curriculos from "../../../data/curriculos.json";
import eletivasAvancadas from "../../../data/eletivas_avancadas.json";
import { nomesVisiveisDoCurso, ofertaVisivelNoCurso } from "../../domain/catalogo/ofertasDoCurso.js";
import { normalizarNome, nomeExibido } from "../../domain/shared/nomes.js";
import { aulasDoSigaa, horarioLegivel } from "../../domain/grade/horarios.js";
import { filtrarHorario } from "../../domain/grade/filtros.js";
import { criarClassificador, rotuloClassificacao } from "../../domain/curriculo/curriculo.js";
import { Button } from "../ui/button.jsx";
import { StatusHorario, BotaoTurma } from "../shared/TurmaControles.jsx";
import Requisitos from "../shared/Requisitos.jsx";
import CursoSelect from "../shared/CursoSelect.jsx";
import FiltroMultiplo from "../shared/FiltroMultiplo.jsx";

const tipos = ["Eletivas de perfil", "Eletivas avançadas", "Eletivas livres", "Disciplinas locais"];
const opcoesTurno = [["M", "Manhã"], ["T", "Tarde"], ["N", "Noite"]];
const opcoesDia = [[2, "Seg"], [3, "Ter"], [4, "Qua"], [5, "Qui"], [6, "Sex"], [7, "Sáb"], [1, "Dom"]];
const { nomeCanonico, classificar } = criarClassificador(curriculos);

function TurmaGaleria({ turma, curso, codigosDiferentes, selecionada, pendente, status, concluidas, selecionadas, toggle }) {
  const tipo = turma.local ? "Local" : curso === "all" ? "" : rotuloClassificacao(curso, turma, classificar(curso, turma));
  return <div className={`tw-rounded-lg tw-border tw-bg-slate-50 tw-p-3 ${selecionada ? "tw-border-purple-500" : "tw-border-slate-200"}`}>
    <b>{turma.teacher?.trim() || "Professor a definir"}</b>
    <p className="tw-mt-1 tw-text-sm">{horarioLegivel(turma.slot)}</p>
    <p className="note tw-my-1">{turma.code} · {turma.hours}h · {tipo && `${tipo} · `}Oferta: {turma.origin}</p>
    {curso !== "all" && !turma.local && !turma.origin.includes(curso) &&
      <p className="tw-mb-2 tw-text-xs tw-text-amber-800">Oferta de outro curso; equivalência curricular não confirmada.</p>}
    {codigosDiferentes && <Requisitos livre={turma.local || tipo === "Eletiva livre"} curso={curso} nome={turma.name} concluidas={concluidas} selecionadas={selecionadas} />}
    <StatusHorario status={status} compacto />
    <BotaoTurma selecionada={selecionada} pendente={pendente} onClick={() => toggle(turma.id)} />
    {pendente && <p className="tw-mt-2 tw-text-xs tw-text-amber-800">Pré-requisitos pendentes.</p>}
  </div>;
}

function DisciplinaGaleria({ turmas, titulo, curso, concluidasSet, selectedSet, requirementFor, statusHorario, toggle, marcarComoCursada, concluidas, selecionadas }) {
  const materia = turmas[0];
  const nomeNoCurriculo = materia.local
    ? materia.name
    : curriculos[curso]?.componentes.find(item => item.codigo === materia.code)?.nome || nomeCanonico(curso, materia.name);
  const cursada = concluidasSet.has(normalizarNome(nomeNoCurriculo));
  const selecionadaParaCursar = turmas.some(turma => selectedSet.has(turma.id));
  const codigosDiferentes = new Set(turmas.map(turma => turma.code)).size > 1;
  const corBorda = selecionadaParaCursar ? "tw-border-purple-500" : cursada ? "tw-border-yellow-400" : "tw-border-slate-200";

  return <details className={`tw-rounded-xl tw-border tw-bg-white tw-p-4 ${corBorda}`}>
    <summary className="tw-cursor-pointer tw-text-base tw-font-semibold">
      <h4 className="tw-inline">{nomeExibido(materia.name)}</h4>
      <span className="tw-ml-2 tw-text-sm tw-font-normal tw-text-slate-500">· {turmas.length} {turmas.length === 1 ? "turma" : "turmas"}</span>
    </summary>
    <div>
      <label className="tw-mt-3 tw-flex tw-items-center tw-gap-2 tw-text-sm">
        <input type="checkbox" checked={cursada} disabled={curso === "all"} onChange={() => marcarComoCursada(materia)} />Marcar como cursada
      </label>
      {curso === "all" && <p className="note tw-mt-1">Selecione seu curso para marcar disciplinas cursadas.</p>}
      <p className="note tw-mt-1">{codigosDiferentes ? "Confira código e carga horária de cada oferta" : `${materia.code} · ${materia.hours}h`}</p>
      {codigosDiferentes && <p className="tw-mt-2 tw-text-xs tw-text-amber-800">Mesmo nome não confirma equivalência entre códigos. Confira no SIGAA antes de usar a oferta para cumprir o currículo.</p>}
      {!codigosDiferentes && <Requisitos livre={materia.local || titulo === "Eletivas livres"} curso={curso} nome={materia.name} concluidas={concluidas} selecionadas={selecionadas} />}
      <div className="tw-mt-3 tw-space-y-3">
        {turmas.map(turma => {
          const selecionada = selectedSet.has(turma.id);
          return <TurmaGaleria key={turma.id} turma={turma} curso={curso} codigosDiferentes={codigosDiferentes}
            selecionada={selecionada} pendente={!selecionada && requirementFor(turma).pre.estado === "pendente"}
            status={statusHorario(turma)} concluidas={concluidas} selecionadas={selecionadas} toggle={toggle} />;
        })}
      </div>
    </div>
  </details>;
}

export default function CatalogoGaleria({ courses, curso, setCurso, marcarComoCursada, requirementFor, statusHorario, selectedSet, toggle, concluidas, chosen, turnos = [], setTurnos = () => {}, diasFiltro = [], setDiasFiltro = () => {} }) {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const perfis = curso === "all" ? Object.values(curriculos) : [curriculos[curso]];
  const avancadas = new Set(eletivasAvancadas.map(item => item.codigo));
  const concluidasSet = new Set(concluidas.map(nome => normalizarNome(nomeCanonico(curso, nome))));
  const nomesVisiveis = nomesVisiveisDoCurso(curso, courses, curriculos);
  const grupos = new Map();

  for (const turma of courses) {
    if (!ofertaVisivelNoCurso(turma, curso, nomesVisiveis)) continue;
    if (!normalizarNome(`${turma.name} ${turma.teacher} ${turma.code}`).includes(normalizarNome(busca))) continue;
    if (!filtrarHorario(aulasDoSigaa(turma.slot), { turnos, dias: diasFiltro })) continue;
    const chave = turma.local ? turma.id : normalizarNome(turma.name);
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave).push(turma);
  }

  const secoes = new Map();
  for (const turmas of grupos.values()) {
    const disciplina = turmas[0];
    const componentes = perfis.flatMap(perfil => perfil?.componentes || []).filter(item => item.codigo === disciplina.code);
    const obrigatorias = componentes.filter(item => item.natureza === "OBRIGATÓRIO" && item.periodo != null);
    const periodo = obrigatorias.length ? Math.min(...obrigatorias.map(item => Number(item.periodo))) : null;
    const titulo = disciplina.local ? "Disciplinas locais"
      : periodo != null ? `${periodo}º período`
      : avancadas.has(disciplina.code) ? "Eletivas avançadas"
      : componentes.some(item => item.natureza === "ELETIVO") ? "Eletivas de perfil"
      : "Eletivas livres";
    if (categoria !== "Todas" && categoria !== (periodo != null ? "Obrigatórias" : titulo)) continue;
    if (!secoes.has(titulo)) secoes.set(titulo, []);
    secoes.get(titulo).push(turmas);
  }

  const ordenadas = [...secoes.entries()].sort(([a], [b]) => {
    const numeroA = Number.parseInt(a, 10);
    const numeroB = Number.parseInt(b, 10);
    if (!Number.isNaN(numeroA) && !Number.isNaN(numeroB)) return numeroA - numeroB;
    if (!Number.isNaN(numeroA)) return -1;
    if (!Number.isNaN(numeroB)) return 1;
    return tipos.indexOf(a) - tipos.indexOf(b);
  });
  const quantidade = ordenadas.reduce((total, [, disciplinas]) => total + disciplinas.length, 0);
  const selecionadas = chosen.map(item => item.name);

  return <section className="panel" id="catalogo" aria-labelledby="titulo-catalogo">
    <div className="sectionhead"><div><div className="step-label">Oferta 2027.1</div><h2 id="titulo-catalogo">Catálogo de disciplinas</h2></div><span className="badge" role="status">{quantidade} disciplinas</span></div>
    <p className="note">Todas as turmas cadastradas, incluindo disciplinas cursadas e com pré-requisitos pendentes, organizadas por período e tipo de eletiva{curso !== "all" ? " para o curso selecionado" : ""}.</p>
    <div className="tw-flex tw-flex-wrap tw-gap-x-5 tw-gap-y-2 tw-text-sm tw-text-slate-600" aria-label="Legenda dos destaques">
      <span className="tw-inline-flex tw-items-center tw-gap-2"><span className="tw-h-4 tw-w-4 tw-rounded tw-border-2 tw-border-purple-500 tw-bg-white" aria-hidden="true" />Selecionada para cursar</span>
      <span className="tw-inline-flex tw-items-center tw-gap-2"><span className="tw-h-4 tw-w-4 tw-rounded tw-border-2 tw-border-yellow-400 tw-bg-white" aria-hidden="true" />Já cursada</span>
    </div>
    <div className="tw-my-5 tw-grid tw-gap-3 sm:tw-grid-cols-2 xl:tw-grid-cols-[1fr_200px_200px]">
      <label className="field">Buscar disciplina ou professor<input className="control" type="search" value={busca} onChange={event => setBusca(event.target.value)} /></label>
      <label className="field">Grupo<select className="control" value={categoria} onChange={event => setCategoria(event.target.value)}>{["Todas", "Obrigatórias", ...tipos].map(item => <option key={item}>{item}</option>)}</select></label>
      <CursoSelect value={curso} onChange={setCurso} />
    </div>
    <div className="tw-grid tw-gap-4 sm:tw-grid-cols-2">
      <FiltroMultiplo titulo="Turno" opcoes={opcoesTurno} selecionados={turnos} onChange={setTurnos} />
      <FiltroMultiplo titulo="Dia da semana" opcoes={opcoesDia} selecionados={diasFiltro} onChange={setDiasFiltro} />
    </div>
    <div className="tw-mt-3 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-2">
      <p className="note tw-mb-0">Sem marcações, todos os turnos e dias são aceitos. A turma deve ter ao menos uma aula em um dos dias escolhidos e todas as aulas nos turnos escolhidos.</p>
      {(turnos.length > 0 || diasFiltro.length > 0) && <Button type="button" variant="outline" onClick={() => { setTurnos([]); setDiasFiltro([]); }}>Limpar turno e dia</Button>}
    </div>
    {!quantidade && <p className="note" role="status">Nenhuma disciplina encontrada.</p>}
    <div className="tw-space-y-8">
      {ordenadas.map(([titulo, disciplinas]) => <section key={titulo} aria-label={titulo}>
        <div className="sectionhead"><h3>{titulo}</h3><span className="badge">{disciplinas.length}</span></div>
        <div className="tw-mt-3 tw-grid tw-items-start tw-gap-4 md:tw-grid-cols-2 xl:tw-grid-cols-3">
          {disciplinas.map(turmas => <DisciplinaGaleria key={turmas[0].local ? turmas[0].id : normalizarNome(turmas[0].name)}
            turmas={turmas} titulo={titulo} curso={curso} concluidasSet={concluidasSet}
            selectedSet={selectedSet} requirementFor={requirementFor} statusHorario={statusHorario}
            toggle={toggle} marcarComoCursada={marcarComoCursada} concluidas={concluidas} selecionadas={selecionadas} />)}
        </div>
      </section>)}
    </div>
  </section>;
}
