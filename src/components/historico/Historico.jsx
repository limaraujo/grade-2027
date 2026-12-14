import React from "react";
import { Button } from "../ui/button.jsx";

export default function Historico({ importarJSON, importStatus, exportJSON }) {
  return <section className="panel" id="historico">
    <div><div className="step-label">Meu histórico</div><h2>Salvar planejamento</h2><p className="note tw-mb-0">As disciplinas concluídas são marcadas na tela principal.</p></div>
    <div className="tw-mt-4 tw-border-t tw-border-slate-100 tw-pt-4 tw-space-y-3">
      <div><h3 className="tw-text-base">Salvar configurações atuais</h3><p className="note tw-mb-2">O arquivo inclui curso, histórico, grade, filtros, horários e cores.</p><Button type="button" onClick={exportJSON}>Salvar JSON</Button></div>
      <label className="field">Carregar setup anterior (arquivo JSON)<input className="control" type="file" accept="application/json,.json" onChange={importarJSON} /></label>
      <p className="note" role="status">{importStatus || "Carregue um arquivo exportado anteriormente para restaurar grade, curso e histórico."}</p>
    </div>
  </section>;
}
