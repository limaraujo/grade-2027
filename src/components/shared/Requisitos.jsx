import { nomeExibido } from "../../domain/shared/nomes.js";
import React from "react";
import dados from "../../../data/requisitos.json";
import { verificarExpressao } from "../../domain/curriculo/elegibilidade.js";
import { nomesConhecidos, nomeParaRequisito, regraPpc } from "../../domain/curriculo/regrasPpc.js";

export function avaliar(texto, concluidas, selecionadas = [], canonico = nome => nome) {
  if (!texto) return "Sem exig\xEAncia indicada no PPC";
  const concluido = verificarExpressao(texto, concluidas, nomesConhecidos, canonico);
  if (concluido.estado === "ok") return "Conclu\xEDdo";
  if (concluido.estado === "desconhecido") return "Exigência a conferir no PPC";
  if (selecionadas.length && verificarExpressao(texto, [...concluidas, ...selecionadas], nomesConhecidos, canonico).estado === "ok") return "Atendido com disciplina selecionada neste semestre";
  return "Pendente de conclus\xE3o ou confer\xEAncia";
}
export default function Requisitos({ curso, nome, concluidas, selecionadas, livre }) {
  if (livre) return null;
  const perfil = dados[curso];
  const regra = regraPpc(curso, nome);
  if (!perfil) return <small>{curso === "all" ? "Selecione o currículo para consultar os requisitos." : "Requisitos do PPC indisponíveis para este curso."}</small>;
  if (!regra) return <small>Requisitos não identificados no PPC para este nome.</small>;
  const canonico = item => nomeParaRequisito(curso, item);
  return <details className="requisitos"><summary>Requisitos do PPC</summary><p>Pré-requisitos: {nomeExibido(regra.pre) || "Nenhum indicado"}{regra.pre && <><br /><strong>{avaliar(regra.pre, concluidas, [], canonico)}</strong></>}</p><p>Correquisitos: {nomeExibido(regra.co) || "Nenhum indicado"}{regra.co && <><br /><strong>{avaliar(regra.co, concluidas, selecionadas, canonico)}</strong></>}</p>{regra.ch && <p>Carga horária exigida: {regra.ch} — conferir no histórico acadêmico.</p>}<a href={perfil.fonte} target="_blank" rel="noreferrer">Consultar PPC</a></details>;
}
