import React from "react";
import { Button } from "../ui/button.jsx";
import { ComboboxSelect } from "../ui/combobox.jsx";
import FiltroMultiplo from "../shared/FiltroMultiplo.jsx";

const dias = [[2, "Seg"], [3, "Ter"], [4, "Qua"], [5, "Qui"], [6, "Sex"], [7, "Sáb"], [1, "Dom"]];
const turnosDisponiveis = [["M", "Manhã"], ["T", "Tarde"], ["N", "Noite"]];

function LimiteHorario({ titulo, valor, onChange, primeiraHora }) {
  const horarios = Array.from({ length: 14 }, (_, indice) => indice + primeiraHora);
  const opcoes = [["", "Sem limite"], ...horarios.map(hora => [String(hora), `${String(hora).padStart(2, "0")}:00`])];
  return <label className="field">{titulo}
    <ComboboxSelect value={valor} onChange={onChange} placeholder="Sem limite" options={opcoes} />
  </label>;
}

export default function Filtros({ turnos, setTurnos, diasFiltro, setDiasFiltro, inicio, setInicio, fim, setFim, bloqueados, horariosBusca = [], limpar }) {
  const faixaInvalida = inicio !== "" && fim !== "" && Number(inicio) >= Number(fim);

  return <section className="panel" id="ofertas">
    <div className="sectionhead">
      <div><div className="step-label">02 · Encontrar disciplinas</div><h2>Refine suas opções</h2></div>
      <Button type="button" variant="outline" onClick={limpar}>Limpar filtros</Button>
    </div>
    <div className="tw-mt-4 tw-grid tw-gap-5 lg:tw-grid-cols-2">
      <FiltroMultiplo titulo="Turnos permitidos" opcoes={turnosDisponiveis} selecionados={turnos} onChange={setTurnos} />
      <FiltroMultiplo titulo="Ao menos uma aula nestes dias" opcoes={dias} selecionados={diasFiltro} onChange={setDiasFiltro} />
      <div className="tw-grid tw-grid-cols-2 tw-gap-3">
        <LimiteHorario titulo="A partir de" valor={inicio} onChange={setInicio} primeiraHora={8} />
        <LimiteHorario titulo="Terminando até" valor={fim} onChange={setFim} primeiraHora={9} />
      </div>
      <div className="tw-self-end">
        {(bloqueados.length > 0 || horariosBusca.length > 0) && <div className="tw-flex tw-flex-wrap tw-gap-x-4 tw-gap-y-2">
          {bloqueados.length > 0 && <a href="#grade" className="tw-text-xs tw-text-rose-700 tw-underline">{bloqueados.length} horários indisponíveis · editar</a>}
          {horariosBusca.length > 0 && <a href="#grade" className="tw-text-xs tw-font-semibold tw-text-sky-800 tw-underline">Busca salva: {horariosBusca.length} horários · editar ou limpar</a>}
        </div>}
      </div>
    </div>
    <p className="note tw-mb-0">Sem marcações, todos os turnos e dias são aceitos. Todas as aulas da turma precisam caber nos turnos e na faixa de horário escolhidos.</p>
    {faixaInvalida && <p role="alert" className="warning tw-mt-3">O horário final deve ser posterior ao inicial.</p>}
  </section>;
}
