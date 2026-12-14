import React from "react";
import { Button } from "../ui/button.jsx";

export function StatusHorario({ status, compacto = false }) {
  return <details className={compacto ? "tw-my-2 tw-text-xs" : "tw-mt-2 tw-text-xs"}>
    <summary title={status.detalhe} className={`${status.classe} ${compacto ? "" : "tw-min-h-8 tw-py-1 tw-font-semibold"}`}>{status.texto}</summary>
    <p className={compacto ? "tw-whitespace-pre-line tw-p-2" : "tw-mt-1 tw-whitespace-pre-line tw-rounded-lg tw-bg-white tw-p-3 tw-leading-relaxed tw-text-slate-600"}>{status.detalhe}</p>
  </details>;
}

export function BotaoTurma({ selecionada, pendente, onClick }) {
  return <Button type="button" variant={selecionada ? "outline" : "default"} className="tw-w-full" disabled={pendente} onClick={onClick}>
    {selecionada ? "Remover da grade" : "Adicionar à grade"}
  </Button>;
}
