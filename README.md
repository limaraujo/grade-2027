# Planejador de grade UFPE 2027.1

Aplicação React + Vite, com servidor Python opcional (biblioteca padrão). Sem login, banco de dados, API ou telemetria. A seleção e a lista de disciplinas cursadas ficam no `localStorage` do navegador.

## Executar no Linux / Zsh

```zsh
npm install
npm run dev
```

Abra o endereço informado pelo Vite (normalmente `http://127.0.0.1:5173`).

## Publicar no GitHub Pages

O workflow `.github/workflows/pages.yml` compila e publica o site a cada envio para a branch `main`. O caminho base é ajustado automaticamente ao nome do repositório. No repositório do GitHub, escolha **Settings → Pages → Build and deployment → Source: GitHub Actions**. Depois do primeiro envio para `main`, acompanhe a execução em **Actions**; o endereço público aparece no resultado do deploy.

## Organização do código

`src/main.jsx` concentra o estado e a composição das páginas. Os componentes React ficam em `src/components/`: `grade/`, `catalogo/`, `historico/` e `ppc/` para cada área da aplicação; `layout/` para cabeçalho, rodapé e aviso; `shared/` para peças usadas em mais de uma área; e `ui/` para controles básicos. As regras sem interface ficam em `src/domain/`, agrupadas em `curriculo/`, `catalogo/`, `grade/`, `historico/`, `storage/` e `shared/`.

## Servir com Python

```zsh
npm install
npm run build
python3 server.py
```

Abra o endereço mostrado no terminal. Se a porta 8000 estiver ocupada, o servidor tentará até a 8010. Você também pode escolher uma porta com `python3 server.py 8011`.

## Como funciona

- As turmas iniciais estão em `data/disciplinas.json` (seleção das ofertas 2027.1 de Ciência da Computação e IA).
- O código SIGAA `2M34 4M56` é decomposto em pares `(dia, hora)`. Uma colisão ocorre quando duas disciplinas compartilham ao menos um par.
- A grade e as marcações "Já cursei" são persistidas nas chaves `ufpe-grade-2027-v1` e `ufpe-done-v1` do `localStorage`.
- A exportação JSON permite guardar uma cópia fora do navegador.
- Em **Minha grade semanal**, os botões **PNG**, **PDF** e **JSON** salvam o horário atual. PNG e PDF incluem o calendário, horários indisponíveis e disciplinas sem horário informado; o JSON contém somente as disciplinas selecionadas e pode ser importado em **Meu histórico**.
- A aplicação não consulta o SIGAA nem verifica matrícula, vagas ou equivalências oficiais. Os requisitos conhecidos são extraídos dos PPCs locais.
- A lista de turmas é curada, **não** exaustiva; confira sempre os PDFs e o SIGAA. A origem da oferta indica presença nas consultas e não garante reserva de vagas.
- Cargas nominais seguem o cadastro inicial, mas exigem validação para casos atípicos.

## Classificação curricular

Os relatórios `cc.pdf`, `ec.pdf`, `ia.pdf` e `si.pdf` em `docs/fontes/` são a fonte de verdade da natureza dos componentes de cada curso. O código no PDF determina se a oferta é obrigatória ou eletiva de perfil; códigos ausentes são tratados como eletivas livres pelo planejador. Nomes semelhantes não estabelecem equivalência entre códigos.

Ofertas de outros cursos com o mesmo nome aparecem no mesmo grupo do catálogo. Cada card mostra o próprio código, origem e classificação; o agrupamento não afirma equivalência curricular.

`data/curriculos.json` conserva código, nome, natureza, tipo, carga horária, período e fonte. `data/periodos.json` é gerado a partir desses mesmos componentes obrigatórios, incluindo TCCs e estágios. Marcações antigas do histórico são preservadas, com atualização de grafias e categorias.

Pré-requisitos reconhecidos exigem conclusão no histórico; correquisitos podem ser atendidos por disciplinas já concluídas ou selecionadas na grade. Listas separadas por vírgula ou ponto e vírgula exigem todos os componentes. Expressões incompletas ou com nomes não reconhecidos aparecem como "a conferir" e não são bloqueadas automaticamente. O arquivo `data/requisitos.json` contém regras para CC, EC e IA; para SI, o app informa que os requisitos do PPC estão indisponíveis.

Os catálogos mostram por padrão apenas disciplinas sem pré-requisitos pendentes. **Mostrar disciplinas com pré-requisitos pendentes** inclui as opções bloqueadas para consulta. Marcar ou desmarcar uma disciplina cursada recalcula a lista; **Atualizar grade**, junto ao histórico, volta a ocultar concluídas e pendentes e leva à lista de disponíveis. Marcações antigas por código são exibidas nos checkboxes do histórico e podem ser desmarcadas ali.

Para atualizar os currículos e períodos sem alterar as ofertas (requer `pdftotext`):

```sh
npm run importar:perfis
```

Para validar a extração contra os PDFs, os subtotais de carga horária, a classificação por curso e a compatibilidade do histórico:

```sh
npm test
npm run build
```

## Disciplinas locais

Em **Disciplinas locais**, cadastre nome, turma, carga horária, professor opcional e encontros semanais opcionais. O cadastro pode ser editado ou excluído e aparece no catálogo e na grade com os mesmos filtros e avisos de conflito das demais turmas. Disciplinas locais não recebem classificação curricular nem requisitos do PPC.

Os cadastros ficam apenas no armazenamento local do navegador, na chave `ufpe-disciplinas-locais-v1`. O backup JSON inclui `localCourses` para restaurá-los em outro navegador; excluir um cadastro também o remove da grade.

## Horários indisponíveis

Em **Minha grade semanal**, use **Excluir horários no calendário** para marcar ou liberar células de uma hora. O modo de marcação mostra todos os turnos e dias, mesmo com a grade vazia. O catálogo exclui turmas com qualquer aula em uma célula marcada, além de turmas sem horário informado. Disciplinas já selecionadas permanecem na grade e recebem um aviso quando ocupam um horário indisponível.

As marcações ficam em `ufpe-horarios-excluidos-v1` no armazenamento local e no campo `excludedSlots` da exportação JSON. **Limpar horários excluídos** ou **Limpar filtros** remove as marcações.

## Interface e estilos

A interface usa Tailwind CSS 3 compilado localmente pelo PostCSS/Vite, com prefixo `tw-`. Não há CDN: `npm run build` inclui os estilos usados no CSS da distribuição. Os componentes ficam em `Historico.jsx`, `Filtros.jsx`, `Catalogo.jsx` e `GradeSemanal.jsx`; `style.css` contém as diretivas Tailwind e componentes visuais compartilhados com `@apply`.

A busca ignora acentos; avisos de horário podem ser abertos por clique, toque ou teclado; filtros sem resultados oferecem uma ação de limpeza. A limpeza da grade pode ser desfeita durante a sessão. Os testes cobrem regras de currículo, horários, exclusões e renderização dos componentes. Para conferir interações e layout no navegador, execute `npm run dev`.

No calendário, aulas consecutivas da mesma turma aparecem em um único bloco, com professor e intervalo completo. Aulas sobrepostas ocupam colunas lado a lado. **Cores por disciplina** permite escolher uma cor para todas as turmas do mesmo código; as escolhas ficam em `ufpe-cores-disciplinas-v1` no navegador. No modo de exclusão, os cliques continuam marcando cada hora individualmente, inclusive sobre um bloco.
