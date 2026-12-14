import React from "react";
import Obrigatorias from "../historico/Obrigatorias.jsx";
import Filtros from "./Filtros.jsx";
import GradeSemanal from "./GradeSemanal.jsx";
import Catalogo from "../catalogo/Catalogo.jsx";
import GradeSelecionada from "./GradeSelecionada.jsx";
import { GradeResumo, GradeConflitos } from "./GradeResumo.jsx";
import eletivasAvancadas from "../../../data/eletivas_avancadas.json";

export default function GradePage({ historico, filtros, grade, catalogo }) {
  return <>
    <Obrigatorias {...historico} avancadas={eletivasAvancadas.map(item => item.nome)} />
    <Filtros {...filtros} />
    <GradeResumo chosen={grade.chosen} hours={grade.hours} weekly={grade.weekly} conflicts={grade.conflicts} />
    <GradeConflitos conflicts={grade.conflicts} conflictTimes={grade.conflictTimes} />
    <div className="tw-grid tw-items-stretch tw-gap-6 xl:tw-grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="tw-min-w-0 tw-space-y-6" id="grade">
        <GradeSemanal chosen={grade.chosen} courseSchedule={grade.courseSchedule} bloqueados={grade.bloqueados} setBloqueados={grade.setBloqueados} horariosBusca={grade.horariosBusca} setHorariosBusca={grade.setHorariosBusca} cores={grade.cores} />
        <GradeSelecionada chosen={grade.chosen} courseSchedule={grade.courseSchedule} bloqueados={grade.bloqueados} cores={grade.cores} requirementFor={grade.requirementFor} onRemove={grade.toggle} onChangeColor={grade.onChangeColor} onClear={grade.onClear} gradeAnterior={grade.gradeAnterior} onUndo={grade.onUndo} />
      </div>
      <div className="tw-min-w-0 xl:tw-relative"><Catalogo {...catalogo} /></div>
    </div>
  </>;
}
