"""Atualiza perfis e ofertas a partir dos relatórios SIGAA locais.

Fontes de currículo: docs/fontes/cc.pdf, ia.pdf, si.pdf e ec.pdf.
Fonte da oferta de SI 2027.1: relatório SIGAA de Sistemas de Informação.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import unicodedata
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def pdf_text(filename: str) -> str:
    return subprocess.check_output(
        ["pdftotext", "-raw", str(ROOT / filename), "-"], text=True
    )


def clean(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


def title_name(value: str) -> str:
    value = clean(value).title()
    for particle in ("De", "Da", "Das", "Do", "Dos", "E"):
        value = re.sub(rf"\b{particle}\b", particle.lower(), value)
    return value


def normalize_teacher_names(rows: list[list[object]]) -> None:
    """Abrevia docentes e distingue homônimos pelo penúltimo nome."""
    names = {clean(str(row[4])) for row in rows if len(row) > 4 and clean(str(row[4]))}
    names = {name for name in names if name.casefold() not in {"a definir", "professor a definir"}}

    def key(name: str) -> tuple[str, str]:
        parts = name.split()
        return parts[0].casefold(), parts[-1].casefold()

    groups: dict[tuple[str, str], list[str]] = {}
    for name in names:
        groups.setdefault(key(name), []).append(name)

    normalized: dict[str, str] = {}
    for group in groups.values():
        for name in group:
            parts = name.split()
            short = f"{parts[0]} {parts[-1]}"
            if len(group) > 1 and len(parts) > 2:
                short = f"{parts[0]} {parts[-2][0].upper()}. {parts[-1]}"
            normalized[name] = short
        # Se a inicial ainda deixar dois docentes indistinguíveis, mantém os
        # nomes completos desse grupo para preservar a identificação.
        labels = [normalized[name].casefold() for name in group]
        if len(labels) != len(set(labels)):
            for name in group:
                normalized[name] = name

    for row in rows:
        if len(row) > 4:
            name = clean(str(row[4]))
            row[4] = normalized.get(name, name)


def profile(filename: str) -> dict:
    """Lê natureza, código e período sem perder componentes nas quebras de página."""
    text = pdf_text(filename).replace("\f", "\n")
    headers = list(re.finditer(r"^([A-Z]{2,5}\d{3,4})\s+", text, re.M))
    levels = list(re.finditer(r"^(\d+)º Nível", text, re.M))
    components = []
    for index, header in enumerate(headers):
        end = headers[index + 1].start() if index + 1 < len(headers) else len(text)
        block = text[header.end():end]
        match = re.match(
            r"([\s\S]*?)\s*-\s*(\d+)h\s+[\s\S]*?"
            r"(DISCIPLINA|MÓDULO|ESTÁGIO)\s+(ELETIVO|OBRIGATÓRIO)\b", block
        )
        if not match:
            raise ValueError(f"{filename}: componente não reconhecido: {header.group(1)}")
        name, hours, kind, nature = match.groups()
        previous = [level for level in levels if level.start() < header.start()]
        period = int(previous[-1].group(1)) if previous else None
        if nature == "OBRIGATÓRIO" and period is None:
            raise ValueError(f"{filename}: obrigatória sem período: {name}")
        components.append({"codigo": header.group(1), "nome": clean(name),
                           "natureza": nature, "tipo": kind, "cargaHoraria": int(hours),
                           "periodo": period})
    if not components or len({c["codigo"] for c in components}) != len(components):
        raise ValueError(f"{filename}: currículo vazio ou códigos duplicados")
    # Toda linha de natureza do relatório precisa ter sido importada.
    expected = len(re.findall(r"(?:DISCIPLINA|MÓDULO|ESTÁGIO)\s+(?:ELETIVO|OBRIGATÓRIO)[ \t]*$", text, re.M))
    if len(components) != expected:
        raise ValueError(f"{filename}: {len(components)} componentes de {expected}")
    return {
        "fonte": filename,
        "obrigatorias": [c["nome"] for c in components if c["natureza"] == "OBRIGATÓRIO"],
        "eletivas": [c["nome"] for c in components if c["natureza"] == "ELETIVO"],
        "componentes": components,
    }


def profile_hours(filename: str) -> dict[str, int]:
    return {c["codigo"]: c["cargaHoraria"] for c in profile(filename)["componentes"]}


def offerings(filename: str, course: str, hours_by_code: dict[str, int]) -> list[list[object]]:
    text = pdf_text(filename)
    headers = list(re.finditer(r"^([A-Z]{2,5}\d{3,4}) - (.+?)\s+�GRADUAÇÃO�", text, re.M))
    rows = []
    for index, header in enumerate(headers):
        code, name = header.group(1), clean(header.group(2))
        block = text[header.end() : headers[index + 1].start() if index + 1 < len(headers) else len(text)]
        for section in re.split(r"(?=2027\.1\s+Turma)", block):
            match = re.match(r"2027\.1\s+Turma\s+([A-Z0-9]+)\s*([\s\S]*)", section)
            if not match:
                continue
            turma, detail = match.group(1), match.group(2)
            teacher_match = re.search(r"([\s\S]*?)\bREGULAR\b", detail)
            if not teacher_match:
                continue
            teacher = re.sub(r"\(\d+h\)", "", teacher_match.group(1))
            teacher = title_name(teacher) if clean(teacher) else "A definir"
            slots = re.findall(r"\b[1-7]+[MTN][1-6]+\b", detail)
            hours = re.search(r"\((\d+)h\)", teacher_match.group(1))
            load = int(hours.group(1)) if hours else hours_by_code.get(code, 0)
            rows.append([code, name, turma, course, teacher, " ".join(dict.fromkeys(slots)), load])
    return rows


def update_offerings(rows: list[list[object]]) -> None:
    path = ROOT / "data" / "disciplinas.json"
    existing: list[list[object]] = []
    by_key: dict[tuple[str, str], list[object]] = {}
    for row in rows:
        key = (row[0], row[2])
        if key in by_key:
            courses = set(str(by_key[key][3]).split(" / ")) | {str(row[3])}
            by_key[key][3] = " / ".join(course for course in ("CC", "EC", "IA", "SI") if course in courses)
            if not by_key[key][6] and row[6]:
                by_key[key][6] = row[6]
        else:
            existing.append(row)
            by_key[key] = row
    existing.sort(key=lambda row: (row[1], row[2]))
    path.write_text(json.dumps(existing, ensure_ascii=False, indent=2) + "\n")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--somente-perfis", action="store_true")
    args = parser.parse_args()
    files = {"CC": "docs/fontes/cc.pdf", "EC": "docs/fontes/ec.pdf", "IA": "docs/fontes/ia.pdf", "SI": "docs/fontes/si.pdf"}
    profiles = {course: profile(filename) for course, filename in files.items()}
    hours = {course: profile_hours(filename) for course, filename in files.items()}
    curriculum_path = ROOT / "data" / "curriculos.json"
    curriculum_path.write_text(json.dumps(profiles, ensure_ascii=False, indent=2) + "\n")
    periods = {}
    for course, data in profiles.items():
        periods[course] = {}
        for component in data["componentes"]:
            if component["natureza"] == "OBRIGATÓRIO":
                periods[course].setdefault(str(component["periodo"]), []).append(component["nome"])
    (ROOT / "data" / "periodos.json").write_text(json.dumps(periods, ensure_ascii=False, indent=2) + "\n")
    print("Perfis:", {course: {key: len(data[key]) for key in ("obrigatorias", "eletivas")} for course, data in profiles.items()})
    if args.somente_perfis:
        return
    all_offerings = [
        *offerings("docs/fontes/SIGAA - Sistema Integrado de Gestão de Atividades Acadêmicas.pdf", "CC", hours["CC"]),
        *offerings("docs/fontes/SIGAA - Sistema Integrado de Gestão de Atividades Acadêmicas-ec.pdf", "EC", hours["EC"]),
        *offerings("docs/fontes/SIGAA - Sistema Integrado de Gestão de Atividades Acadêmicas-ia.pdf", "IA", hours["IA"]),
        *offerings("docs/fontes/SIGAA - Sistema Integrado de Gestão de Atividades Acadêmicas-si.pdf", "SI", hours["SI"]),
    ]
    normalize_teacher_names(all_offerings)
    update_offerings(all_offerings)
    print("Ofertas importadas:", len(all_offerings))


if __name__ == "__main__":
    main()
