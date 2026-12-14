import React from "react";
import { DuckMascot } from "../shared/DuckMascot.jsx";
import { nomeExibido } from "../../domain/shared/nomes.js";

export function GradeResumo({ chosen, weekly, hours, conflicts }) {
  const itens = [
    [chosen.length, "Disciplinas selecionadas"],
    [`${hours}h`, "Carga nominal"],
    [`${weekly}h`, "Aulas por semana"],
    [conflicts.length, "Conflitos de horário"],
  ];
  return <section aria-label="Resumo da grade" className="tw-grid tw-grid-cols-2 tw-gap-3 md:tw-grid-cols-4">
    {itens.map(([valor, rotulo], i) => <div key={rotulo} className={`tw-rounded-xl tw-border tw-p-4 ${i === 3 && conflicts.length ? "tw-border-rose-200 tw-bg-rose-50" : "tw-border-slate-200 tw-bg-white"}`}>
      <strong className={`tw-block tw-text-2xl tw-tabular-nums ${i === 3 ? conflicts.length ? "tw-text-rose-700" : "tw-text-emerald-700" : ""}`}>{valor}</strong>
      <span className="tw-text-xs tw-text-slate-500">{rotulo}</span>
    </div>)}
  </section>;
}

export function GradeConflitos({ conflicts, conflictTimes }) {
  if (!conflicts.length) return null;
  return <section className="warning conflict-warning" role="alert" aria-label="Conflitos da grade">
    <DuckMascot state="confused" size={68} />
    <div><h3><span aria-hidden="true">⚠</span> Confira os horários sobrepostos</h3>
      {conflicts.map(([a, b]) => <p className="tw-mt-1" key={a.id + b.id}>{nomeExibido(a.name)} (turma {a.turma}) × {nomeExibido(b.name)} (turma {b.turma}) · {conflictTimes(a, b)}</p>)}
    </div>
  </section>;
}
