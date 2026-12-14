import React, { useId, useState } from "react";
import { nomeExibido, normalizarNome } from "../../domain/shared/nomes.js";
import { Button } from "../ui/button.jsx";

export default function GrupoEletivas({ tipo, nomes, marcadas, busca, marcar }) {
  nomes = Array.isArray(nomes) ? nomes : [];
  marcadas = Array.isArray(marcadas) ? marcadas : [];
  const [aberto, setAberto] = useState(false);
  const conteudoId = useId();
  const visiveis = nomes.filter(nome => normalizarNome(nome).includes(normalizarNome(busca)));
  const concluidas = nomes.filter(nome => marcadas.some(item => normalizarNome(item) === normalizarNome(nome))).length;

  return <section className="disclosure">
    <div className="tw-flex tw-flex-wrap tw-items-center tw-gap-x-2 tw-px-3">
      <Button type="button" variant="ghost" aria-expanded={aberto} aria-controls={conteudoId}
        onClick={() => setAberto(valor => !valor)}
        className="tw-flex tw-min-h-14 tw-flex-1 tw-items-center !tw-justify-start tw-gap-2 tw-py-3 tw-text-left tw-text-sm tw-font-semibold hover:tw-bg-transparent">
        <span aria-hidden="true" className="tw-text-blue-700">{aberto ? "▾" : "▸"}</span>
        <span>{tipo}</span>
        <span className="tw-text-xs tw-font-normal tw-text-slate-500">{concluidas} / {nomes.length}</span>
      </Button>
    </div>
    <div id={conteudoId} hidden={!aberto} className="tw-border-t tw-border-slate-100 tw-p-2">
      {!visiveis.length ? <p className="note">Nenhuma eletiva encontrada.</p> : visiveis.map(nome => {
        const marcada = marcadas.some(item => normalizarNome(item) === normalizarNome(nome));
        return <label className="check-row" key={nome}>
          <input type="checkbox" checked={marcada} onChange={() => marcar(nome)} />
          {nomeExibido(nome)}
        </label>;
      })}
    </div>
  </section>;
}
