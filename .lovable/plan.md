## Diagnóstico atual

A loja foi desenhada para desktop e "comprimida" no mobile, gerando os problemas visíveis a 411px:

- **Top bar** (Pedido Mínimo / Bem-Vindo / Estabelecimento): texto cortado à direita ("Minha…").
- **Header principal**: logo + busca + filtro + carrinho + login disputam a mesma linha → overflow horizontal.
- **Barra de navegação** (Início / Categorias / Ofertas / Fale Conosco / ícones sociais): nunca colapsa em hamburger.
- **Banner**: `aspect-[21/9]` fica achatado no celular.
- **Cards de produto**: ok em 2 colunas, mas títulos e preços ficam grandes demais.
- **Checkout**: `p-12`, `rounded-[48px]`, `gap-16`, `text-5xl/6xl` quebram a leitura no mobile.
- **Admin**: sidebar fixa e tabelas sem scroll horizontal — inutilizáveis no celular.
- **Footer**: 4 colunas que ficam empilhadas, mas com paddings (`pt-20 pb-10`, `gap-12`) exagerados.

## Objetivo

Tornar todo o app **mobile-first**, eliminando overflow horizontal e adaptando navegação, tipografia, espaçamentos e tabelas para telas a partir de 360px.

## Escopo das mudanças

### 1. `components/StoreHeader.tsx` — Header responsivo

- **Top bar**: virar scroll horizontal discreto OU esconder no mobile (`hidden md:flex`), mantendo só "Aberto/Fechado".
- **Linha principal**: no mobile mostrar **logo + ícone de busca + ícone de carrinho + hamburger**; busca expande full-width abaixo ao tocar no ícone.
- **Navegação inferior** (Início, Categorias, Ofertas, Fale Conosco): vira **drawer/menu lateral** acionado pelo hamburger; no desktop continua como está.
- Reduzir `text-2xl` da logo para `text-lg` no mobile; `gap-8` → `gap-3`.

### 2. `views/Storefront.tsx` — Conteúdo da loja

- Banner: `aspect-[16/10] sm:aspect-[21/9] md:aspect-[3/1]`.
- Padding do `<main>`: `px-3 sm:px-4 py-4 sm:py-8`.
- Grid de categorias: já é scroll horizontal — só ajustar `gap-2` no mobile.
- Cards: `text-[13px]` no nome, `text-base` no preço no mobile.
- **Tela de produto**: `text-3xl sm:text-5xl` no título, padding/gap menores.
- **Checkout**: substituir `p-12 / rounded-[48px] / gap-16 / text-5xl` por escala mobile (`p-5 sm:p-10`, `rounded-3xl sm:rounded-[40px]`, `gap-6 sm:gap-16`, `text-2xl sm:text-5xl`). Botão "Ir para Entrega" full-width no mobile (já está) — confirmar.
- Garantir `overflow-x-hidden` no container raiz para evitar scroll horizontal acidental.

### 3. `components/StoreFooter.tsx` — Footer mobile

- `pt-20 pb-10` → `pt-10 sm:pt-20 pb-8`.
- `gap-12 mb-20` → `gap-8 mb-10 sm:mb-20`.
- Esconder elementos puramente decorativos no mobile (selo SSL grande, divisores extras).

### 4. `App.tsx` (raiz) — `AdminLayout`

- Sidebar fixa atual vira **drawer** controlado por hamburger no mobile (`lg:static lg:translate-x-0`, fora disso `fixed -translate-x-full` + overlay).
- Header do admin ganha botão hamburger visível só `< lg`.
- Conteúdo principal: `lg:ml-64` em vez de `ml-64` sempre.

### 5. Painéis admin (`views/Admin*.tsx`)

- **Tabelas** (Pedidos, Produtos, Categorias, Cupons): envolver em `<div className="overflow-x-auto">` ou converter em **cards empilhados** no mobile via `hidden md:table` / `md:hidden`.
- **AdminSettings**: grids `grid-cols-2/3` → `grid-cols-1 md:grid-cols-2`.
- **AdminDashboard**: cards de métricas `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`.
- Reduzir paddings e tipografia gigante (`text-5xl` → `text-2xl sm:text-4xl`).

### 6. `views/Login.tsx` e `views/VisualEditor.tsx`

- Login: `p-8 sm:p-12`, garantir `max-w-md w-full` sem padding lateral travado.
- VisualEditor: aviso "use desktop" no mobile (editor visual não é viável em 360px).

### 7. Ajustes globais

- Em `index.html` (ou `index.css` se houver): adicionar `html, body { overflow-x: hidden; }` como rede de segurança.
- Confirmar `<meta name="viewport" content="width=device-width, initial-scale=1">` no `index.html`.

## Como vou validar

Após implementar, abrir o preview em **360×800, 411×702 e 768×1024** e checar:

1. Sem scroll horizontal em nenhuma página.
2. Header não corta texto e o menu abre/fecha.
3. Storefront, produto, carrinho e checkout legíveis sem zoom.
4. Admin acessível pelo hamburger; tabelas roláveis.

## Fora de escopo

- Reescrita visual / mudança de design (cores, fontes, hierarquia) — manter identidade atual.
- Refatorar arquitetura (continuar com HashRouter + `views/*`).
- Adicionar funcionalidades novas.
