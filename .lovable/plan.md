# Refinamento de UI da Loja (Storefront)

Manter 100% o conceito atual (estética bold/italic uppercase, banner em destaque, "cardápio" com chips arredondados, página de produto editorial, checkout estilo cupom térmico rasgado, footer informativo). O foco é **calibrar tipografia, hierarquia, espaçamento e microdetalhes** para parecer mais polido e equilibrado em desktop e mobile.

## Escopo

Apenas arquivos de apresentação da loja:
- `views/Storefront.tsx`
- `components/StoreHeader.tsx`
- `components/StoreFooter.tsx`

Sem mexer em: lógica de carrinho/checkout/pedido, store/context, admin, autenticação, dados.

## Princípios de calibração

- **Tipografia**: reduzir o uso excessivo de `font-black` + `italic` + `uppercase` + `tracking-[0.3em/0.4em]` combinados. Manter a "marca" (títulos de seção e CTAs continuam bold/italic), mas usar `font-bold`/`font-semibold` em rótulos pequenos e remover italic onde prejudica leitura (preços de card, labels de form, descrições).
- **Tamanhos micro**: substituir `text-[8px]`/`text-[9px]`/`text-[10px]` por mínimo `text-[11px]` em rótulos legíveis; `text-[10px]` só onde for "eyebrow" curto.
- **Tracking**: padronizar três níveis — `tracking-tight` (títulos grandes), `tracking-wide` (eyebrows curtos), normal (corpo). Eliminar `tracking-[0.4em]`.
- **Espaçamento**: padronizar escala vertical em múltiplos de 4 (gap-4/6/8/12). Reduzir `mt-20/mb-20` exagerados em mobile, manter respiro em desktop via `sm:`/`lg:`.
- **Cores**: manter paleta atual (branco/cinza/preto + `primaryColor`). Trocar `text-gray-300/400` em texto de leitura por `text-gray-500/600` para contraste; manter `gray-300/400` só em divisores e ícones decorativos.
- **Raio**: padronizar cards em `rounded-2xl`, botões grandes em `rounded-2xl`, chips em `rounded-full`. Reduzir `rounded-[48px]`/`rounded-[24px]` aleatórios.

## Mudanças por arquivo

### `components/StoreHeader.tsx`
- Top bar: subir fonte de `text-[10px]/[11px]` para `text-xs`, reduzir altura, alinhar ícones.
- Logo: `text-base sm:text-2xl` → `text-lg sm:text-xl` com `font-bold tracking-tight` (sem `font-black`); ponto colorido continua.
- Input de busca: `rounded-xl`, padding consistente desktop/mobile, placeholder em `text-gray-400`, ícone alinhado.
- Nav desktop: itens em `text-xs font-semibold tracking-wide` (não `[11px] font-semibold`); hover sublinhado fino na cor primária em vez de só mudar bg.
- Drawer mobile: header com `text-base font-bold`, itens `text-sm font-medium`, eyebrow "Categorias" em `text-xs font-semibold tracking-wider text-gray-400` (sem `font-black [10px]`).

### `components/StoreFooter.tsx`
- Headings de coluna: `text-xs font-semibold uppercase tracking-wider text-gray-900` (substitui `text-[10px] font-bold tracking-[0.1em]`).
- Links: `text-sm font-medium text-gray-600 hover:text-[primary]`.
- Cartões internos (selo SSL, horário): manter visual mas com fontes `text-xs`/`text-sm` legíveis e `gap-3`.
- Bandeiras de pagamento: aumentar para `w-12 h-7 text-[10px]`.
- Copyright/CNPJ/endereço: `text-xs font-medium text-gray-500` em vez de `text-[8px]/[9px]`.
- Reduzir `pt-20 pb-10 mt-20` para `pt-16 pb-10 mt-16` (mantém respiro mas evita buracos).
- Manter easter egg de 5 cliques no logo ZapStore.

### `views/Storefront.tsx` (catálogo + detalhe + checkout)

**Catálogo**
- Banner: manter aspect ratios responsivos; trocar `shadow-2xl` por `shadow-lg` e padronizar `rounded-2xl`.
- Título "Cardápio": manter italic uppercase mas reduzir para `text-2xl sm:text-3xl tracking-tight` e trocar `border-b-4 border-gray-900` por `border-b-2` mais sóbrio.
- Chips de categoria: `px-5 py-2.5 text-xs font-bold tracking-wider` (em vez de `px-10 py-3.5 text-[10px] tracking-widest`); ativo com sombra suave (não `scale-105`).
- Card de produto:
  - `gap-x-4 gap-y-8` (em vez de `gap-y-12`).
  - Nome: `text-sm font-bold tracking-tight` (sem `uppercase italic` agressivo).
  - Preço: `text-lg font-bold` na primaryColor (remover italic).
  - Tag "Oferta": manter, mas `text-[10px] font-bold` sem italic.
- Estado vazio: ícone menor, copy `text-base font-semibold` (sem italic widest).

**Detalhe do produto**
- Voltar: `text-xs font-semibold tracking-wider` em `text-gray-500` (sem `[0.3em]`).
- Categoria eyebrow: `text-xs font-bold tracking-wider` (não `[0.4em]`).
- Título do produto: manter italic black, mas `text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight` (corrigir `leading-none` que corta letras descendentes).
- Descrição: `text-base text-gray-600` (subir contraste).
- Stepper de quantidade: `rounded-2xl`, botões `w-11 h-11 text-xl`, sem italic no número.
- Preço total: `text-3xl font-bold` (remover italic).
- CTA "Adicionar à Sacola": `py-4 rounded-2xl text-sm font-bold tracking-wider` (em vez de `py-7 [0.4em]`).

**Checkout (cupom)**
- Manter o conceito de receipt com bordas rasgadas (`tornEdgePath`) e tipografia mono-like nos itens.
- Header do checkout: reduzir `mb-20` para `mb-10 sm:mb-14`; título `text-2xl sm:text-3xl` em vez de gigante.
- Cards de etapa (sacola/form): padding mais consistente (`p-6 sm:p-8`), labels `text-xs font-semibold tracking-wider text-gray-500`, inputs `text-sm rounded-xl`.
- Botões finais (continuar/finalizar): `py-4 rounded-2xl text-sm font-bold tracking-wider`, full width.
- Linhas de resumo (subtotal/entrega/total): `text-sm` para labels, `text-base font-bold` para valores; total final em destaque com a primaryColor.

## Validação

Após as edições, abrir `/` em três viewports e checar:
- 1440×900 (desktop): hierarquia, alinhamento de header/nav, grid de produtos com respiro consistente.
- 768×1024 (tablet): banner, chips e grid de 3 colunas.
- 390×844 (mobile): legibilidade dos textos antes em `[8px]/[9px]`, cabeçalho compacto, drawer, checkout em cards.

Critérios:
- Nenhum texto abaixo de 11px.
- Sem italic em preços de listagem nem em rótulos de formulário.
- Sem overflow horizontal.
- Conceito visual (bold/italic em títulos, cupom rasgado, paleta) preservado.
