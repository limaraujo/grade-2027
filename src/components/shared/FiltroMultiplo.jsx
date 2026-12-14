import React from "react";

export default function FiltroMultiplo({ titulo, opcoes, selecionados, onChange }) {
  const alternar = valor => onChange(atuais =>
    atuais.includes(valor) ? atuais.filter(item => item !== valor) : [...atuais, valor]
  );

  return <fieldset>
    <legend className="tw-mb-2 tw-text-sm tw-font-semibold">{titulo}</legend>
    <div className="tw-flex tw-flex-wrap tw-gap-2">
      {opcoes.map(([valor, nome]) => <label key={valor} className={`tw-flex tw-min-h-11 tw-cursor-pointer tw-items-center tw-gap-2 tw-rounded-lg tw-border tw-px-3 tw-text-sm ${selecionados.includes(valor) ? "tw-border-blue-300 tw-bg-blue-50 tw-text-blue-800" : "tw-border-slate-200 tw-bg-white"}`}>
        <input type="checkbox" checked={selecionados.includes(valor)} onChange={() => alternar(valor)} />{nome}
      </label>)}
    </div>
  </fieldset>;
}
