import React, { useState } from 'react';
import { Button } from '../ui/button.jsx';
import { horarioLegivel } from '../../domain/grade/horarios.js';
import { validarDisciplinaLocal } from '../../domain/catalogo/disciplinasLocais.js';

const dias = [[2, 'Segunda'], [3, 'Terça'], [4, 'Quarta'], [5, 'Quinta'], [6, 'Sexta'], [7, 'Sábado'], [1, 'Domingo']];
const inicial = { name: '', turma: 'Única', teacher: '', hours: '60', meetings: [] };
const horas = Array.from({ length: 15 }, (_, i) => i + 8);

export default function CadastroLocal({ disciplinas, selectedSet, onToggle, onSave, onRemove }) {
  const [aberto, setAberto] = useState(false);
  const [edicao, setEdicao] = useState(null);
  const [dados, setDados] = useState(inicial);
  const [encontro, setEncontro] = useState({ day: 2, start: 8, end: 10 });
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const atualizar = (campo, valor) => setDados(atuais => ({ ...atuais, [campo]: valor }));
  const abrirNovo = () => { setDados(inicial); setEdicao(null); setErro(''); setAviso(''); setAberto(true); };
  const editar = disciplina => {
    setDados({ name: disciplina.name, turma: disciplina.turma, teacher: disciplina.teacher, hours: String(disciplina.hours), meetings: disciplina.meetings });
    setEdicao(disciplina.id); setErro(''); setAviso(''); setAberto(true);
  };
  const adicionarEncontro = () => {
    const novo = { day: Number(encontro.day), start: Number(encontro.start), end: Number(encontro.end) };
    if (novo.start >= novo.end) { setErro('O fim do encontro deve ser posterior ao início.'); return; }
    if (dados.meetings.some(item => item.day === novo.day && item.start < novo.end && novo.start < item.end)) { setErro('Este encontro se sobrepõe a outro da mesma disciplina.'); return; }
    atualizar('meetings', [...dados.meetings, novo]); setErro('');
  };
  const salvar = event => {
    event.preventDefault();
    try {
      const disciplina = validarDisciplinaLocal(dados, edicao);
      onSave(disciplina);
      setAberto(false); setEdicao(null); setDados(inicial); setErro('');
      setAviso(`${disciplina.name} ${edicao ? 'atualizada' : 'cadastrada'} neste navegador.`);
    } catch (error) { setErro(error.message); }
  };
  const excluir = disciplina => {
    if (!window.confirm(`Excluir ${disciplina.name} do cadastro local e da grade?`)) return;
    onRemove(disciplina.id);
    setAviso(`${disciplina.name} excluída deste navegador.`);
    if (edicao === disciplina.id) {
      setEdicao(null);
      setAberto(false);
    }
  };

  return <section className="panel" id="cadastro-local" aria-labelledby="titulo-cadastro-local">
    <div className="sectionhead">
      <div><div className="step-label">Planejamento pessoal</div><h2 id="titulo-cadastro-local">Disciplinas locais</h2></div>
      <Button type="button" variant="outline" onClick={() => aberto ? setAberto(false) : abrirNovo()}>
        {aberto ? 'Fechar cadastro' : 'Cadastrar disciplina'}
      </Button>
    </div>
    <p className="note">Cadastre uma disciplina para aparecer no catálogo e na grade. Os dados ficam apenas neste navegador e podem ser incluídos no backup JSON.</p>
    {aviso && <p role="status" className="tw-rounded-lg tw-bg-emerald-50 tw-p-3 tw-text-sm tw-text-emerald-900">{aviso}</p>}

    {aberto && <form onSubmit={salvar} className="tw-mt-4 tw-space-y-4 tw-rounded-xl tw-border tw-border-slate-200 tw-bg-slate-50 tw-p-4">
      <div className="tw-grid tw-gap-3 sm:tw-grid-cols-2">
        <label className="field">Nome da disciplina<input className="control" required maxLength={120} value={dados.name} onChange={event => atualizar('name', event.target.value)} /></label>
        <label className="field">Turma<input className="control" required maxLength={40} value={dados.turma} onChange={event => atualizar('turma', event.target.value)} /></label>
        <label className="field">Professor (opcional)<input className="control" maxLength={120} value={dados.teacher} onChange={event => atualizar('teacher', event.target.value)} /></label>
        <label className="field">Carga horária nominal<input className="control" type="number" min="1" max="300" step="1" required value={dados.hours} onChange={event => atualizar('hours', event.target.value)} /></label>
      </div>
      <fieldset>
        <legend className="tw-mb-2 tw-text-sm tw-font-semibold">Encontros semanais (opcional)</legend>
        <div className="tw-grid tw-gap-3 sm:tw-grid-cols-[1fr_120px_120px_auto] sm:tw-items-end">
          <label className="field">Dia
            <select className="control" value={encontro.day} onChange={event => setEncontro(atual => ({ ...atual, day: Number(event.target.value) }))}>
              {dias.map(([valor, nome]) => <option key={valor} value={valor}>{nome}</option>)}
            </select>
          </label>
          <label className="field">Início
            <select className="control" value={encontro.start} onChange={event => setEncontro(atual => ({ ...atual, start: Number(event.target.value) }))}>
              {horas.slice(0, -1).map(hora => <option key={hora} value={hora}>{String(hora).padStart(2, '0')}:00</option>)}
            </select>
          </label>
          <label className="field">Fim
            <select className="control" value={encontro.end} onChange={event => setEncontro(atual => ({ ...atual, end: Number(event.target.value) }))}>
              {horas.slice(1).map(hora => <option key={hora} value={hora}>{String(hora).padStart(2, '0')}:00</option>)}
            </select>
          </label>
          <Button type="button" variant="outline" onClick={adicionarEncontro}>Adicionar horário</Button>
        </div>
        <p className="note tw-mb-0">Sem encontros, a disciplina aparece com horário a definir.</p>
      </fieldset>
      {dados.meetings.length > 0 && <ul className="tw-flex tw-flex-wrap tw-gap-2">
        {dados.meetings.map((item, indice) => <li key={`${item.day}-${item.start}-${indice}`} className="tw-flex tw-items-center tw-gap-2 tw-rounded-lg tw-border tw-border-slate-200 tw-bg-white tw-px-3 tw-py-1 tw-text-sm">
          <span>{dias.find(([dia]) => dia === item.day)?.[1]} · {String(item.start).padStart(2, '0')}:00–{String(item.end).padStart(2, '0')}:00</span>
          <button type="button" aria-label={`Remover encontro ${indice + 1}`} className="tw-min-h-9 tw-px-2 tw-text-rose-700" onClick={() => atualizar('meetings', dados.meetings.filter((_, i) => i !== indice))}>×</button>
        </li>)}
      </ul>}
      {erro && <p role="alert" className="tw-text-sm tw-text-rose-700">{erro}</p>}
      <Button type="submit">{edicao ? 'Salvar alterações' : 'Salvar disciplina'}</Button>
    </form>}

    {disciplinas.length > 0 && <ul className="tw-mt-4 tw-divide-y tw-divide-slate-100">
      {disciplinas.map(disciplina => <li key={disciplina.id} className="tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-3 tw-py-3">
        <div>
          <strong className="tw-text-sm">{disciplina.name}</strong>
          <p className="note tw-my-1">{disciplina.teacher?.trim() || "Professor a definir"} · {horarioLegivel(disciplina.slot)}</p>
        </div>
        <div className="tw-flex tw-flex-wrap tw-gap-2">
          <Button type="button" variant={selectedSet.has(disciplina.id) ? 'outline' : 'default'} onClick={() => onToggle(disciplina.id)}>
            {selectedSet.has(disciplina.id) ? 'Remover da grade' : 'Adicionar à grade'}
          </Button>
          <Button type="button" variant="outline" onClick={() => editar(disciplina)}>Editar</Button>
          <Button type="button" variant="outline" className="tw-text-rose-700" onClick={() => excluir(disciplina)}>Excluir</Button>
        </div>
      </li>)}
    </ul>}
  </section>;
}
