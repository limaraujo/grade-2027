import React, {useEffect, useId, useRef, useState} from 'react';
import {nomeExibido} from '../../domain/shared/nomes.js';
import { Button } from '../ui/button.jsx';

export default function PeriodoHistorico({periodo, nomes, marcadas, marcarPeriodo, marcarObrigatoria}) {
  const [aberto, setAberto] = useState(false);
  const conteudoId = useId();
  const checkbox = useRef(null);
  const concluidas = nomes.filter(nome => marcadas.includes(nome)).length;
  const todas = concluidas === nomes.length;

  useEffect(() => {
    checkbox.current.indeterminate = concluidas > 0 && !todas;
  }, [concluidas, todas]);

  return <section className="disclosure">
    <div className="tw-flex tw-flex-wrap tw-items-center tw-gap-x-2 tw-px-3">
      <Button type="button" variant="ghost" aria-expanded={aberto} aria-controls={conteudoId}
        onClick={() => setAberto(valor => !valor)}
        className="tw-flex tw-min-h-14 tw-flex-1 tw-items-center !tw-justify-start tw-gap-2 tw-py-3 tw-text-left tw-text-sm tw-font-semibold hover:tw-bg-transparent">
        <span aria-hidden="true" className="tw-text-blue-700">{aberto ? '▾' : '▸'}</span>
        <span>{periodo}º período</span>
        <span className="tw-text-xs tw-font-normal tw-text-slate-500">{concluidas} / {nomes.length}</span>
      </Button>
      <label className="check-row tw-shrink-0 tw-text-xs tw-font-semibold">
        <input ref={checkbox} type="checkbox" checked={todas}
          aria-label={`Marcar todas do período ${periodo}`}
          onChange={e => marcarPeriodo(nomes, e.target.checked)}/>
        Marcar todas
      </label>
    </div>
    <div id={conteudoId} hidden={!aberto} className="tw-border-t tw-border-slate-100 tw-p-2">
      {nomes.map(nome => <label className="check-row" key={nome}>
        <input type="checkbox" checked={marcadas.includes(nome)} onChange={() => marcarObrigatoria(nome)}/>
        {nomeExibido(nome)}
      </label>)}
    </div>
  </section>;
}
