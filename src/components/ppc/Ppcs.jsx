import React from "react";
import { FileText, Download, ExternalLink } from "lucide-react";

const cursos = [
  ["CC", "Ciência da Computação"],
  ["EC", "Engenharia da Computação"],
  ["IA", "Inteligência Artificial"],
  ["SI", "Sistemas de Informação"],
];

export default function Ppcs() {
  return <section className="panel" id="ppc" aria-labelledby="titulo-ppcs">
    <div className="step-label">Documentos dos cursos</div>
    <h2 id="titulo-ppcs">Projetos pedagógicos dos cursos</h2>
    <p className="note">Consulte a estrutura curricular, as ementas e as regras de cada curso nos PPCs reunidos neste planejador.</p>
    <div className="tw-mt-6 tw-grid tw-gap-4 md:tw-grid-cols-2">
      {cursos.map(([sigla, nome]) => <article key={sigla} className="tw-rounded-xl tw-border tw-border-slate-200 tw-bg-white tw-p-5">
        <div className="tw-mb-3 tw-flex tw-items-center tw-gap-3"><FileText aria-hidden="true" className="tw-text-blue-700" /><span className="badge">{sigla}</span></div>
        <h3>{nome}</h3>
        <p className="note">Projeto pedagógico · PDF</p>
        <div className="tw-mt-4 tw-flex tw-flex-wrap tw-gap-4">
          <a className="tw-inline-flex tw-min-h-11 tw-items-center tw-gap-2 tw-font-semibold tw-text-blue-800 tw-underline" href={`./ppc/${sigla}.pdf`} target="_blank" rel="noreferrer" aria-label={`Abrir PPC de ${nome} em nova aba`}><ExternalLink size={18} aria-hidden="true" />Abrir PDF</a>
          <a className="tw-inline-flex tw-min-h-11 tw-items-center tw-gap-2 tw-text-slate-700 tw-underline" href={`./ppc/${sigla}.pdf`} download={`PPC-${sigla}.pdf`} aria-label={`Baixar PPC de ${nome}`}><Download size={18} aria-hidden="true" />Baixar</a>
        </div>
      </article>)}
    </div>
  </section>;
}
