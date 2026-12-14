import React from "react";
import PeriodoHistorico from "./PeriodoHistorico.jsx";
import GrupoEletivas from "./GrupoEletivas.jsx";
import curriculos from "../../../data/curriculos.json";
import periodos from "../../../data/periodos.json";
import CursoSelect from "../shared/CursoSelect.jsx";
import { Button } from "../ui/button.jsx";

export default function Obrigatorias({ curso, setCurso, marcadas, marcarPeriodo, marcarObrigatoria, eletivasMarcadas, marcarEletiva, livres, avancadas, busca, setBusca, showDone, setShowDone, onAtualizarGrade, onLimparCursadas, temCursadas, onDesfazerLimpeza, podeDesfazerLimpeza, atualizacaoStatus }) {
  const gruposEletivas = curso === "all" ? [] : [
    ["Eletivas de perfil", curriculos[curso].eletivas],
    ["Eletivas livres", livres],
    ["Eletivas avançadas", avancadas],
  ];
  return <section className="panel" id="obrigatorias">
    <div className="tw-grid tw-gap-4 md:tw-grid-cols-2 md:tw-items-center">
      <div><div className="step-label">01 · Meu currículo</div><h2>Disciplinas obrigatórias cursadas</h2><p className="note tw-mb-0">Marque as disciplinas que você já concluiu para atualizar as opções da grade.</p></div>
      <CursoSelect value={curso} onChange={setCurso} />
    </div>
    {curso !== "all" && <details className="disclosure tw-mt-5"><summary>Obrigatórias cursadas <span className="badge tw-ml-2">{marcadas.length} / {curriculos[curso].obrigatorias.length}</span></summary>
      <div className="tw-grid tw-gap-2 tw-border-t tw-border-slate-100 tw-p-3 md:tw-grid-cols-2">{Object.entries(periodos[curso]).map(([periodo, nomes]) =>
        <PeriodoHistorico key={`${curso}-${periodo}`} periodo={periodo} nomes={nomes} marcadas={marcadas} marcarPeriodo={marcarPeriodo} marcarObrigatoria={marcarObrigatoria} />
      )}</div>
    </details>}
    {curso !== "all" && <details className="disclosure tw-mt-3"><summary>Eletivas cursadas <span className="badge tw-ml-2">{eletivasMarcadas.length} concluídas</span></summary>
      <div className="tw-space-y-3 tw-border-t tw-border-slate-100 tw-p-3">
        <label className="field">Buscar eletiva<input className="control" type="search" placeholder="Nome da eletiva" value={busca} onChange={e => setBusca(e.target.value)} /></label>
        <div className="tw-max-h-96 tw-space-y-2 tw-overflow-y-auto tw-overscroll-contain">
          {gruposEletivas.map(([tipo, nomes]) => <GrupoEletivas key={tipo} tipo={tipo} nomes={nomes} marcadas={eletivasMarcadas} busca={busca} marcar={marcarEletiva} />)}
        </div>
        <p className="note tw-mb-0">Eletivas livres incluem disciplinas fora da oferta deste semestre.</p>
      </div>
    </details>}
    <div className="tw-mt-5 tw-border-t tw-border-slate-100 tw-pt-3">
      <label className="check-row tw-font-medium"><input type="checkbox" checked={showDone} onChange={e => setShowDone(e.target.checked)} />Ocultar disciplinas já cursadas</label>
      <p className="note tw-mb-0 tw-mt-1">Com esta opção ativa, disciplinas concluídas deixam de aparecer nos catálogos. Desmarque uma disciplina cursada para vê-la novamente.</p>
      <div className="tw-mt-3 tw-flex tw-flex-wrap tw-items-center tw-gap-3"><Button type="button" onClick={onAtualizarGrade}>Atualizar grade</Button><Button type="button" variant="destructive" disabled={!temCursadas} onClick={onLimparCursadas}>Limpar disciplinas cursadas</Button>{podeDesfazerLimpeza && <><span role="status" className="tw-text-sm">Marcações removidas.</span><Button type="button" variant="outline" onClick={onDesfazerLimpeza}>Desfazer</Button></>}{atualizacaoStatus && <span role="status" className="tw-text-sm tw-text-emerald-800">{atualizacaoStatus}</span>}</div>
      <p className="note tw-mb-0 tw-mt-2">A limpeza remove as marcações de todos os cursos.</p>
    </div>
  </section>;
}
