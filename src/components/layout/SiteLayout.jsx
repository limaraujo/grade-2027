import React from "react";
import { CalendarDays, BookOpen, History, FileText, Settings } from "lucide-react";
import { DuckMascot } from "../shared/DuckMascot.jsx";
import { WalkingDuck } from "../shared/WalkingDuck.jsx";

const paginas = [
  ["grade", "Grade", CalendarDays],
  ["catalogo", "Catálogo", BookOpen],
  ["historico", "Histórico", History],
  ["ppc", "PPC", FileText],
];

export function SiteHeader({ pagina }) {
  return <header className="site-header">
    <div className="site-topbar">
      <div className="site-hero">
        <DuckMascot state="studying" size={152} className="site-hero-mascot" />
        <div className="site-hero-copy">
          <p className="site-eyebrow">Ferramenta não oficial</p>
          <h1>Sua próxima <mark>grade.</mark></h1>
          <p>Desenvolvida por aluno para facilitar a vida acadêmica.</p>
        </div>
      </div>
      <nav className="site-nav" aria-label="Navegação principal">
        {paginas.map(([id, nome, Icon]) => <a key={id} className={pagina === id ? "active" : ""} href={`#${id}`} aria-current={pagina === id ? "page" : undefined}><Icon aria-hidden="true" />{nome}</a>)}
        <a href="#configuracoes"><Settings aria-hidden="true" />Configurações</a>
      </nav>
    </div>
  </header>;
}

export function DataNotice() {
  return <aside className="tw-rounded-xl tw-border tw-border-amber-300 tw-bg-amber-100 tw-p-4 tw-text-sm tw-leading-relaxed tw-text-amber-950" aria-label="Sobre os dados">
    <p>Os dados foram obtidos do SIGAA. As eletivas de perfil são classificadas conforme os perfis indicados; as demais disciplinas são listadas como eletivas livres. Essas informações podem variar.</p>
    <p className="tw-mt-2 tw-font-semibold">Última atualização dos dados: 15/11/2026</p>
  </aside>;
}

export function SiteFooter() {
  return <footer className="site-footer"><div><strong>Desenvolvido por &lt;frqal&gt; · 2027.1</strong><p>Confira vagas, equivalências e integralização no SIGAA.</p></div><WalkingDuck /></footer>;
}
