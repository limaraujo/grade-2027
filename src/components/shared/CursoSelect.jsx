import React from "react";
import { ComboboxSelect } from "../ui/combobox.jsx";

export const opcoesCurso = [
  ["all", "Selecione seu curso"],
  ["CC", "Ciência da Computação · 2024.1"],
  ["EC", "Engenharia da Computação · 2024.1"],
  ["IA", "Inteligência Artificial · 2025.1"],
  ["SI", "Sistemas de Informação · 2024.1"],
];

export default function CursoSelect({ value, onChange }) {
  return <label className="field">Curso e perfil<ComboboxSelect value={value} onChange={onChange} placeholder="Selecione seu curso" options={opcoesCurso} /></label>;
}
