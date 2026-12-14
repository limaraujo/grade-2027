import React from "react";
import { nomeExibido } from "../../domain/shared/nomes.js";
import { horarioLegivel } from "../../domain/grade/horarios.js";
import { corDaDisciplina } from "../../domain/grade/blocosHorario.js";
import { Button } from "../ui/button.jsx";

function TurmaSelecionada({ turma, courseSchedule, bloqueados, cores, requirementFor, onRemove, onChangeColor }) {
  const codigo = turma.code || turma.id;
  return <li className="tw-py-4">
    <div className="tw-flex tw-items-start tw-justify-between tw-gap-3">
      <div className="tw-flex tw-items-start tw-gap-2">
        <input type="color" aria-label={`Cor de ${nomeExibido(turma.name)}`} title={`Escolher cor de ${nomeExibido(turma.name)}`} className="tw-mt-0.5 tw-h-9 tw-w-10 tw-shrink-0 tw-cursor-pointer tw-rounded tw-border tw-border-slate-300 tw-bg-white tw-p-0.5" value={corDaDisciplina(codigo, cores)} onChange={event => onChangeColor(codigo, event.target.value)} />
        <div><h3 className="tw-text-sm">{nomeExibido(turma.name)}</h3><p className="note tw-my-1">{turma.teacher?.trim() || "Professor a definir"} · {turma.hours}h<br />{horarioLegivel(turma.slot)}</p></div>
      </div>
      <Button type="button" variant="outline" className="tw-shrink-0 tw-px-3 tw-text-rose-700" aria-label={`Remover ${nomeExibido(turma.name)}, turma ${turma.turma}`} onClick={() => onRemove(turma.id)}>Remover</Button>
    </div>
    {courseSchedule.get(turma.id).some(aula => bloqueados.includes(`${aula.day}:${aula.hour}`)) && <p className="tw-mt-2 tw-text-xs tw-text-rose-700">Ocupa um horário marcado como indisponível.</p>}
    {requirementFor(turma).avisos.map(aviso => <p key={aviso} className="tw-mt-2 tw-text-xs tw-text-amber-800">{aviso}</p>)}
  </li>;
}

export default function GradeSelecionada({ chosen, courseSchedule, bloqueados, cores, requirementFor, onRemove, onChangeColor, onClear, gradeAnterior, onUndo }) {
  return <section className="panel" id="configuracoes">
    <div className="sectionhead"><h2>Na minha grade <span className="badge">{chosen.length}</span></h2></div>
    {!chosen.length ? <p className="note">Escolha uma turma no catálogo para começar seu planejamento.</p> : <ul className="tw-mt-4 tw-divide-y tw-divide-slate-100">
      {chosen.map(turma => <TurmaSelecionada key={turma.id} turma={turma} courseSchedule={courseSchedule} bloqueados={bloqueados} cores={cores} requirementFor={requirementFor} onRemove={onRemove} onChangeColor={onChangeColor} />)}
    </ul>}
    {chosen.length > 0 && <div className="tw-mt-3 tw-border-t tw-border-slate-100 tw-pt-4"><Button type="button" variant="destructive" onClick={onClear}>Limpar grade</Button></div>}
    {gradeAnterior && <div role="status" className="tw-mt-3 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-2 tw-rounded-lg tw-bg-blue-50 tw-p-3 tw-text-sm"><span>Grade removida.</span><Button type="button" variant="ghost" className="tw-min-h-11 tw-font-semibold tw-text-blue-800 tw-underline" onClick={onUndo}>Desfazer</Button></div>}
  </section>;
}
