import Ppcs from "./components/ppc/Ppcs.jsx";
import { armazenamento, validarBackup } from "./domain/storage/persistencia.js";
import { criarClassificador, atualizarHistorico } from "./domain/curriculo/curriculo.js";
import { aulasDoSigaa, horarioLegivel, statusDoHorario } from "./domain/grade/horarios.js";
import { filtrarHorario, validarHorariosExcluidos } from "./domain/grade/filtros.js";
import eletivasLivres from "../data/eletivas_livres.json";
import { verificarExpressao } from "./domain/curriculo/elegibilidade.js";
import { nomesConhecidos, nomeParaRequisito, regraPpc } from "./domain/curriculo/regrasPpc.js";
import { conclusoesLegadas, limparConclusaoLegada } from "./domain/historico/historicoLocal.js";
import { alterarConclusoes, sincronizarHistorico } from "./domain/historico/historicoCompartilhado.js";
import { nomesVisiveisDoCurso, ofertaVisivelNoCurso } from "./domain/catalogo/ofertasDoCurso.js";
import { nomeExibido, normalizarNome } from "./domain/shared/nomes.js";
import Historico from "./components/historico/Historico.jsx";
import GradePage from "./components/grade/GradePage.jsx";
import GradeSemanal from "./components/grade/GradeSemanal.jsx";
import { lerLinkGrade } from "./domain/grade/linkGrade.js";
import CatalogoGaleria from "./components/catalogo/CatalogoGaleria.jsx";
import CadastroLocal from "./components/catalogo/CadastroLocal.jsx";
import { validarDisciplinasLocais } from "./domain/catalogo/disciplinasLocais.js";
import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { SiteHeader, SiteFooter, DataNotice } from "./components/layout/SiteLayout.jsx";
import raw from "../data/disciplinas.json";
import "./style.css";
import curriculos from "../data/curriculos.json";
import eletivasAvancadas from "../data/eletivas_avancadas.json";
const baseCourses = raw.map(([code, name, turma, origin, teacher, slot, hours]) => ({ id: `${code}-${turma}`, code, name, turma, origin, teacher, slot, hours }));
const parse = aulasDoSigaa;
function overlaps(a, b) {
  let slots = new Set(parse(a.slot).map((x) => `${x.day}:${x.hour}`));
  return parse(b.slot).some((x) => slots.has(`${x.day}:${x.hour}`));
}
function conflictTimes(a, b) {
  const weekday = {1: "Dom", 2: "Seg", 3: "Ter", 4: "Qua", 5: "Qui", 6: "Sex", 7: "Sáb"};
  const otherSlots = new Set(parse(b.slot).map(slot => `${slot.day}:${slot.hour}`));
  return parse(a.slot).filter(slot => otherSlots.has(`${slot.day}:${slot.hour}`))
    .map(slot => `${weekday[slot.day]} ${String(slot.hour).padStart(2, "0")}:00`).join(", ");
}
function load(courses) {
  try {
    let s = JSON.parse(armazenamento.getItem("ufpe-grade-2027-v1"));
    if (s && Array.isArray(s.selected)) return s.selected.filter((id) => courses.some((c) => c.id === id));
  } catch {
  }
  return [];
}
const { classificar, nomeCanonico } = criarClassificador(curriculos);
function carregarHistorico() {
  try {
    return atualizarHistorico(curriculos, JSON.parse(armazenamento.getItem("ufpe-obrigatorias-v1") || "{}"), JSON.parse(armazenamento.getItem("ufpe-eletivas-v1") || "{}"));
  } catch {
    return { obrigatorias: {}, eletivas: {} };
  }
}
function carregarFiltrosSalvos() {
  try {
    const filtros = JSON.parse(armazenamento.getItem("ufpe-filtros-permanentes-v1") || "{}");
    return filtros && typeof filtros === "object" && !Array.isArray(filtros) ? filtros : {};
  } catch { return {}; }
}
function App() {
  const [erroArmazenamento, setErroArmazenamento] = useState(armazenamento.erro);
  useEffect(() => { const avisar = () => setErroArmazenamento(true); window.addEventListener("armazenamento-falhou", avisar); return () => window.removeEventListener("armazenamento-falhou", avisar); }, []);
  const [locais, setLocais] = useState(() => {
    try { return validarDisciplinasLocais(JSON.parse(armazenamento.getItem("ufpe-disciplinas-locais-v1") || "[]")); }
    catch { return []; }
  });
  useEffect(() => armazenamento.setItem("ufpe-disciplinas-locais-v1", JSON.stringify(locais)), [locais]);
  const courses = useMemo(() => [...baseCourses, ...locais], [locais]);
  const courseById = useMemo(() => new Map(courses.map(c => [c.id, c])), [courses]);
  const courseSchedule = useMemo(() => new Map(courses.map(c => [c.id, parse(c.slot)])), [courses]);
  const [filtrosSalvos] = useState(carregarFiltrosSalvos);
  const [atualizacaoGrade, setAtualizacaoGrade] = useState(0);
  const [atualizacaoStatus, setAtualizacaoStatus] = useState("");
  const [gradeAnterior, setGradeAnterior] = useState(null);
  const [historicoAnterior, setHistoricoAnterior] = useState(null);
  const [importStatus, setImportStatus] = useState("");
  const [pagina, setPagina] = useState(() => window.location.hash === "#ppc" ? "ppc" : window.location.hash === "#historico" ? "historico" : window.location.hash === "#catalogo" ? "catalogo" : "grade");
  useEffect(() => {
    const atualizarPagina = () => setPagina(window.location.hash === "#ppc" ? "ppc" : window.location.hash === "#historico" ? "historico" : window.location.hash === "#catalogo" ? "catalogo" : "grade");
    window.addEventListener("hashchange", atualizarPagina);
    return () => window.removeEventListener("hashchange", atualizarPagina);
  }, []);
  useEffect(() => {
    const destino = window.location.hash.slice(1);
    if (destino && destino !== "historico" && destino !== "catalogo") document.getElementById(destino)?.scrollIntoView();
  }, [pagina]);
  const [cores, setCores] = useState(() => {try {const salvo=JSON.parse(armazenamento.getItem("ufpe-cores-disciplinas-v1")||"{}");return salvo&&typeof salvo==="object"&&!Array.isArray(salvo)?salvo:{}} catch{return {}}});
  useEffect(() => {armazenamento.setItem("ufpe-cores-disciplinas-v1",JSON.stringify(cores))},[cores]);
  const [turnos, setTurnos] = useState(() => Array.isArray(filtrosSalvos.turnos) ? filtrosSalvos.turnos.filter(t=>["M","T","N"].includes(t)) : []);
  const [diasFiltro, setDiasFiltro] = useState(() => Array.isArray(filtrosSalvos.dias) ? filtrosSalvos.dias.filter(d=>[1,2,3,4,5,6,7].includes(d)) : []);
  const [inicio, setInicio] = useState(() => typeof filtrosSalvos.inicio === "string" ? filtrosSalvos.inicio : "");
  const [fim, setFim] = useState(() => typeof filtrosSalvos.fim === "string" ? filtrosSalvos.fim : "");
  const [tipo, setTipo] = useState(() => ["all","Obrigatória","Eletiva de perfil","Eletiva livre","Eletiva avançada","Local"].includes(filtrosSalvos.tipo) ? filtrosSalvos.tipo : "all");
  const [buscaEletivas, setBuscaEletivas] = useState("");
  const [selected, setSelected] = useState(() => load(courses));
  const [query, setQuery] = useState(() => typeof filtrosSalvos.query === "string" ? filtrosSalvos.query : "");
  const [filter, setFilter] = useState(() => {
    const curso = armazenamento.getItem("ufpe-curso-v1");
    return curriculos[curso] ? curso : "all";
  });
  const [showDone, setShowDone] = useState(() => typeof filtrosSalvos.ocultarCursadas === "boolean" ? filtrosSalvos.ocultarCursadas : true);
  const [mostrarConflitos, setMostrarConflitos] = useState(() => filtrosSalvos.mostrarConflitos === true);
  const [mostrarPendentes, setMostrarPendentes] = useState(() => filtrosSalvos.mostrarPendentes === true);
  const [done, setDone] = useState(() => {
    try {
      const salvo = JSON.parse(armazenamento.getItem("ufpe-done-v1"));
      return Array.isArray(salvo) ? salvo.filter(code => typeof code === "string") : [];
    } catch {
      return [];
    }
  });
  const [horariosBusca,setHorariosBusca]=useState(()=>{
    if(Array.isArray(filtrosSalvos.horariosBusca)) return validarHorariosExcluidos(filtrosSalvos.horariosBusca);
    try{return validarHorariosExcluidos(JSON.parse(armazenamento.getItem("ufpe-horarios-busca-v1")||"[]"))}catch{return []}
  });
  useEffect(()=>{armazenamento.setItem("ufpe-horarios-busca-v1",JSON.stringify(horariosBusca))},[horariosBusca]);
  useEffect(() => armazenamento.setItem("ufpe-curso-v1", filter), [filter]);
  useEffect(() => armazenamento.setItem("ufpe-filtros-permanentes-v1", JSON.stringify({turnos,dias:diasFiltro,inicio,fim,tipo,query,horariosBusca,ocultarCursadas:showDone,mostrarConflitos,mostrarPendentes})), [turnos,diasFiltro,inicio,fim,tipo,query,showDone,horariosBusca,mostrarConflitos,mostrarPendentes]);
  useEffect(() => armazenamento.setItem("ufpe-grade-2027-v1", JSON.stringify({ selected })), [selected]);
  useEffect(() => armazenamento.setItem("ufpe-done-v1", JSON.stringify(done)), [done]);
  const [bloqueados, setBloqueados] = useState(() => {
    try {
      return validarHorariosExcluidos(JSON.parse(armazenamento.getItem("ufpe-horarios-excluidos-v1") || "[]"));
    } catch {
      return [];
    }
  });
  useEffect(() => {
    armazenamento.setItem("ufpe-horarios-excluidos-v1", JSON.stringify(bloqueados));
  }, [bloqueados]);
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const chosen = useMemo(() => selected.map((id) => courseById.get(id)).filter(Boolean), [selected, courseById]);
  const conflicts = useMemo(() => {
    let result = [];
    for (let i = 0; i < chosen.length; i++) for (let j = i + 1; j < chosen.length; j++) if (overlaps(chosen[i], chosen[j])) result.push([chosen[i], chosen[j]]);
    return result;
  }, [chosen]);
  const [historico, setHistorico] = useState(() => carregarHistorico().obrigatorias);
  useEffect(() => armazenamento.setItem("ufpe-obrigatorias-v1", JSON.stringify(historico)), [historico]);
  const [eletivasFeitas, setEletivasFeitas] = useState(() => carregarHistorico().eletivas);
  useEffect(() => armazenamento.setItem("ufpe-eletivas-v1", JSON.stringify(eletivasFeitas)), [eletivasFeitas]);
  useEffect(() => setAtualizacaoStatus(""), [historico, eletivasFeitas, done, filter]);
  const historicoCompartilhado = useMemo(() => sincronizarHistorico(curriculos, historico, eletivasFeitas), [historico, eletivasFeitas]);
  const legadas = conclusoesLegadas(done, courses, filter, classificar, nomeCanonico);
  const eletivasMarcadas = [...new Set([...(historicoCompartilhado.eletivas[filter] || []), ...legadas.eletivas])];
  const marcadas = [...new Set([...(historicoCompartilhado.obrigatorias[filter] || []), ...legadas.obrigatorias])];
  const limparMarcacaoAntiga = (nome) => setDone((old) => limparConclusaoLegada(old, courses, filter, nome, nomeCanonico));
  const alterarHistorico = (nomes, marcar) => {
    setHistoricoAnterior(null);
    const atualizado = alterarConclusoes(curriculos, historico, eletivasFeitas, filter, nomes, marcar);
    setHistorico(atualizado.obrigatorias);
    setEletivasFeitas(atualizado.eletivas);
  };
  const marcarEletiva = (nome) => {
    const marcada = eletivasMarcadas.some((n) => normalizarNome(n) === normalizarNome(nome));
    if (marcada) limparMarcacaoAntiga(nome);
    alterarHistorico([nome], !marcada);
  };
  const marcarObrigatoria = (nome) => {
    const marcada = marcadas.includes(nome);
    if (marcada) limparMarcacaoAntiga(nome);
    alterarHistorico([nome], !marcada);
  };
  const marcarComoCursada = (disciplina) => {
    if (filter === "all") return;
    const nome = disciplina.local ? disciplina.name : curriculos[filter].componentes.find(item => item.codigo === disciplina.code)?.nome || nomeCanonico(filter, disciplina.name);
    if (!disciplina.local && classificar(filter, disciplina) === "Obrigatória") marcarObrigatoria(nome);
    else marcarEletiva(nome);
  };
  const classificacao = (c) => c.local ? "Local" : eletivasAvancadas.some(item => item.codigo === c.code || normalizarNome(item.nome) === normalizarNome(c.name)) ? "Eletiva avançada" : classificar(filter, c);
  const concluidasNomes = [...marcadas, ...eletivasMarcadas];
  const requisitosDe = (c) => {
    if (c.local) return { pre: { estado: "ok" }, co: { estado: "ok" }, avisos: [] };
    if (classificacao(c) === "Eletiva livre") return { pre: { estado: "ok" }, co: { estado: "ok" }, avisos: [] };
    const regra = regraPpc(filter, c.name);
    if (!regra) return { pre: { estado: "desconhecido" }, co: { estado: "desconhecido" }, avisos: ["Requisitos n\xE3o identificados: conferir no PPC."] };
    const canonico = nome => nomeParaRequisito(filter, nome);
    const pre = verificarExpressao(regra.pre, concluidasNomes, nomesConhecidos, canonico), co = verificarExpressao(regra.co, [...concluidasNomes, ...chosen.map((c2) => c2.name)], nomesConhecidos, canonico);
    const avisos = [];
    if (pre.estado !== "ok") avisos.push("Pr\xE9-requisitos " + (pre.estado === "pendente" ? "pendentes: " : "a conferir: ") + nomeExibido(regra.pre));
    if (co.estado !== "ok") avisos.push("Correquisitos " + (co.estado === "pendente" ? "pendentes: " : "a conferir: ") + nomeExibido(regra.co));
    if (regra.ch) avisos.push("Carga hor\xE1ria a conferir: " + regra.ch);
    return { pre, co, avisos };
  };
  const requirementResults = useMemo(() => new Map(courses.map((c) => [c.id, requisitosDe(c)])), [filter, historico, eletivasFeitas, done, selected, courses, atualizacaoGrade]);
  const requirementFor = (c) => requirementResults.get(c.id);
  const toggle = (id) => setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : requirementResults.get(id).pre.estado === "pendente" ? prev : [...prev, id]);
  const statusHorario = (c) => statusDoHorario(c, chosen);
  const completedSet = new Set(concluidasNomes.map((nome) => normalizarNome(nomeCanonico(filter, nome))));
  const nomesVisiveis = nomesVisiveisDoCurso(filter, courses, curriculos);
  const list = courses.filter((c) => ofertaVisivelNoCurso(c, filter, nomesVisiveis) && normalizarNome(`${c.name} ${c.teacher}`).includes(normalizarNome(query)) && (!showDone || c.local || !completedSet.has(normalizarNome(nomeCanonico(filter, c.name)))) && (mostrarPendentes || requirementFor(c).pre.estado !== "pendente") && (mostrarConflitos || statusDoHorario(c, chosen).texto !== "Horário incompatível") && filtrarHorario(courseSchedule.get(c.id), { turnos, dias: diasFiltro, inicio, fim, bloqueados, horariosBusca }));
  const grupos = /* @__PURE__ */ new Map();
  for (const turma of list) {
    const nome = turma.local ? turma.id : normalizarNome(turma.name);
    if (!grupos.has(nome)) grupos.set(nome, []);
    grupos.get(nome).push(turma);
  }
  if (filter !== "all" && tipo !== "all") for (const [nome, turmas] of grupos) {
    if (!turmas.some(turma => classificacao(turma) === tipo)) grupos.delete(nome);
  }
  const totalVisivel = [...grupos.values()].reduce((total, turmas) => total + turmas.length, 0);
  const hours = chosen.reduce((sum, c) => sum + c.hours, 0);
  const weekly = chosen.reduce((sum, c) => sum + parse(c.slot).length, 0);
  function exportJSON() {
    let data = { semester: "2027.1", selected: chosen, localCourses: locais, completed: done, completedRequired: historico, completedElectives: eletivasFeitas, course: filter, excludedSlots: bloqueados, searchSlots: horariosBusca, colors: cores, filters: { turnos, dias: diasFiltro, inicio, fim, tipo, query, ocultarCursadas: showDone, mostrarConflitos, mostrarPendentes } };
    let a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = "grade-ufpe-2027-1.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  async function importarJSON(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const data = validarBackup(JSON.parse(await file.text()));
      if (!data || typeof data !== "object" || !Array.isArray(data.selected)) throw new Error("Formato inválido");
      const locaisNoArquivo = data.localCourses ?? data.selected.filter(item => item?.local === true);
      const importadas = validarDisciplinasLocais(locaisNoArquivo);
      if (data.localCourses !== undefined || importadas.length) setLocais(importadas);
      const idsValidos = new Set([...baseCourses, ...(data.localCourses !== undefined || importadas.length ? importadas : locais)].map(item => item.id));
      const ids = data.selected.map(item => typeof item === "string" ? item : item?.id).filter(id => typeof id === "string" && idsValidos.has(id));
      setSelected([...new Set(ids)]);
      if (data.course === "all" || curriculos[data.course]) setFilter(data.course);
      if (Array.isArray(data.completed)) setDone(data.completed.filter(code => typeof code === "string"));
      if (data.completedRequired && typeof data.completedRequired === "object") setHistorico(data.completedRequired);
      if (data.completedElectives && typeof data.completedElectives === "object") setEletivasFeitas(data.completedElectives);
      if (Array.isArray(data.excludedSlots)) setBloqueados(validarHorariosExcluidos(data.excludedSlots));
      if (Array.isArray(data.searchSlots)) setHorariosBusca(validarHorariosExcluidos(data.searchSlots));
      if (data.colors && typeof data.colors === "object" && !Array.isArray(data.colors)) setCores(data.colors);
      const filtros = data.filters;
      if (filtros && typeof filtros === "object" && !Array.isArray(filtros)) {
        if (Array.isArray(filtros.turnos)) setTurnos(filtros.turnos.filter(t => ["M", "T", "N"].includes(t)));
        if (Array.isArray(filtros.dias)) setDiasFiltro(filtros.dias.filter(d => [1, 2, 3, 4, 5, 6, 7].includes(d)));
        if (typeof filtros.inicio === "string") setInicio(filtros.inicio);
        if (typeof filtros.fim === "string") setFim(filtros.fim);
        if (["all", "Obrigatória", "Eletiva de perfil", "Eletiva livre", "Eletiva avançada", "Local"].includes(filtros.tipo)) setTipo(filtros.tipo);
        if (typeof filtros.query === "string") setQuery(filtros.query);
        if (typeof filtros.ocultarCursadas === "boolean") setShowDone(filtros.ocultarCursadas);
        if (typeof filtros.mostrarConflitos === "boolean") setMostrarConflitos(filtros.mostrarConflitos);
        if (typeof filtros.mostrarPendentes === "boolean") setMostrarPendentes(filtros.mostrarPendentes);
      }
      setImportStatus(`Setup carregado: ${ids.length} disciplina(s) restaurada(s).`);
    } catch { setImportStatus("Arquivo inválido. Selecione um JSON exportado pela Grade UFPE."); }
    finally { input.value = ""; }
  }
  const limparFiltros = () => {
    setTurnos([]);
    setDiasFiltro([]);
    setInicio("");
    setFim("");
    setHorariosBusca([]);
    setTipo("all");
    setQuery("");
    setShowDone(true);
    setMostrarConflitos(false);
    setMostrarPendentes(false);
    setBloqueados([]);
  };
  const livres = [...new Map([...courses.filter((c) => classificacao(c) === "Eletiva livre").map((c) => c.name), ...eletivasLivres.map((e) => e.nome)].filter((name) => classificacao({ name }) === "Eletiva livre").map((nome) => [normalizarNome(nome), nome])).values()].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const marcarPeriodo = (nomes, selecionar) => {
    if (!selecionar) nomes.forEach(limparMarcacaoAntiga);
    alterarHistorico(nomes, selecionar);
  };
  const temCursadas = done.length > 0 || Object.values(historico).some(nomes => nomes.length > 0) || Object.values(eletivasFeitas).some(nomes => nomes.length > 0);
  const limparCursadas = () => {
    setHistoricoAnterior({ done, historico, eletivasFeitas });
    setDone([]);
    setHistorico({});
    setEletivasFeitas({});
  };
  const desfazerLimpezaCursadas = () => {
    if (!historicoAnterior) return;
    setDone(historicoAnterior.done);
    setHistorico(historicoAnterior.historico);
    setEletivasFeitas(historicoAnterior.eletivasFeitas);
    setHistoricoAnterior(null);
  };
  const cadastroLocal = <CadastroLocal disciplinas={locais} selectedSet={selectedSet} onToggle={toggle} onSave={disciplina => setLocais(atuais => atuais.some(item => item.id === disciplina.id) ? atuais.map(item => item.id === disciplina.id ? disciplina : item) : [...atuais, disciplina])} onRemove={id => { setLocais(atuais => atuais.filter(item => item.id !== id)); setSelected(atuais => atuais.filter(item => item !== id)); setGradeAnterior(atuais => { const restantes = atuais?.filter(item => item !== id); return restantes?.length ? restantes : null; }); }} />;
  const atualizarGrade = () => {
    setShowDone(true);
    setMostrarPendentes(false);
    setAtualizacaoGrade(valor => valor + 1);
    setAtualizacaoStatus("Disciplinas disponíveis atualizadas.");
    requestAnimationFrame(() => document.getElementById("titulo-catalogo")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const onClearGrade = () => {
    setGradeAnterior(selected);
    setSelected([]);
  };
  const onUndoGrade = () => {
    setSelected(atuais => [...new Set([...atuais, ...gradeAnterior])]);
    setGradeAnterior(null);
  };
  const propsTurmas = { requirementFor, statusHorario, selectedSet, toggle, concluidas: concluidasNomes, chosen };

  return <div className="tw-mx-auto tw-max-w-[1500px] tw-space-y-6 tw-px-3 tw-pb-0 tw-pt-3 sm:tw-px-4 sm:tw-pb-0 sm:tw-pt-3 lg:tw-px-5 lg:tw-pb-0 lg:tw-pt-4">
    <a href="#ofertas" className="tw-sr-only focus:tw-not-sr-only">Ir para as disciplinas</a>
    <SiteHeader pagina={pagina} />
    <main className="tw-space-y-6">
      {erroArmazenamento && <p role="alert">Não foi possível acessar o armazenamento do navegador. Exporte seu planejamento em Histórico para preservar as alterações.</p>}
      {(pagina === "grade" || pagina === "catalogo") && cadastroLocal}
      {pagina === "ppc" ? <Ppcs /> : pagina === "historico" ? <Historico importarJSON={importarJSON} importStatus={importStatus} exportJSON={exportJSON} /> : pagina === "catalogo" ?
        <CatalogoGaleria
          courses={courses} curso={filter} setCurso={setFilter} marcarComoCursada={marcarComoCursada}
          {...propsTurmas} turnos={turnos} setTurnos={setTurnos} diasFiltro={diasFiltro} setDiasFiltro={setDiasFiltro}
        /> :
        <GradePage
          historico={{
            curso: filter, setCurso: setFilter, marcadas, marcarObrigatoria, marcarPeriodo,
            eletivasMarcadas, marcarEletiva, livres, busca: buscaEletivas, setBusca: setBuscaEletivas,
            showDone, setShowDone, onAtualizarGrade: atualizarGrade, onLimparCursadas: limparCursadas,
            temCursadas, onDesfazerLimpeza: desfazerLimpezaCursadas,
            podeDesfazerLimpeza: historicoAnterior !== null, atualizacaoStatus,
          }}
          filtros={{
            turnos, setTurnos, diasFiltro, setDiasFiltro, inicio, setInicio, fim, setFim,
            bloqueados, horariosBusca, limpar: limparFiltros,
          }}
          grade={{
            chosen, hours, weekly, conflicts, conflictTimes, courseSchedule, bloqueados,
            setBloqueados, horariosBusca, setHorariosBusca, cores, requirementFor, toggle,
            gradeAnterior, onClear: onClearGrade, onUndo: onUndoGrade,
            onChangeColor: (codigo, cor) => setCores(atuais => ({ ...atuais, [codigo]: cor })),
          }}
          catalogo={{
            ...propsTurmas, grupos, total: totalVisivel, query, setQuery, tipo, setTipo,
            curso: filter, classificacao, limpar: limparFiltros, horariosBusca, setHorariosBusca,
            mostrarConflitos, setMostrarConflitos, mostrarPendentes, setMostrarPendentes,
          }}
        />}
    </main>
    <DataNotice />
    <SiteFooter />
  </div>;
}
const catalogoPorId = new Map(baseCourses.map(t => [t.id, t]));

function Planejador() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const atualizar = () => setHash(window.location.hash);
    window.addEventListener('hashchange', atualizar);
    return () => window.removeEventListener('hashchange', atualizar);
  }, []);
  const grade = lerLinkGrade(hash, catalogoPorId);
  if (!grade) return <App />;
  return <main className="tw-mx-auto tw-max-w-6xl tw-space-y-4 tw-p-4">
    <a className="btn" href="#grade">Abrir minha grade</a>
    {grade.invalido ? <p role="alert">Link inválido ou turma indisponível. Peça um novo link da grade.</p> : <>
      <GradeSemanal key={hash} compartilhada chosen={grade.turmas} cores={grade.cores} bloqueados={[]}
        courseSchedule={new Map(grade.turmas.map(t => [t.id, parse(t.slot)]))} />
      <section className="panel">
        <h2>Turmas compartilhadas</h2>
        <p className="note">Esta visualização não altera a sua grade.</p>
        {grade.turmas.map(t => <div key={t.id} className="tw-mt-3">
          <strong>{nomeExibido(t.name)} · Turma {t.turma}</strong>
          <p>{horarioLegivel(t.slot)} · {t.teacher || 'Professor a definir'}</p>
        </div>)}
      </section>
    </>}
  </main>;
}
createRoot(document.getElementById("root")).render(<Planejador />);
