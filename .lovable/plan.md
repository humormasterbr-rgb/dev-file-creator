## Objetivo

Elevar a UI do projeto com foco no painel admin. Hoje o admin mistura estilos (italic uppercase agressivo, paddings gigantes `p-12 / rounded-[48px]`, navbar azul horizontal com dropdowns, tipografia inconsistente entre páginas). A storefront fica de fora exceto por pequenos ajustes de coerência tipográfica.

## Direção de design

- **Layout shell**: substituir a barra azul horizontal por uma **sidebar lateral fixa** (estilo dashboard moderno — claro, branco/cinza, ícones lucide), com versão colapsada em ícone no desktop e drawer no mobile.
- **Paleta**: manter azul `#1D4ED8` como primário, mas em acentos (botão ativo, badges, CTAs) — não como bloco grande de fundo. Fundo geral `#F8FAFC`, cards `white`, bordas `gray-100`, texto `gray-900/600/400`.
- **Tipografia**: padronizar — títulos de página `text-2xl font-bold tracking-tight` (sem italic, sem uppercase forçado), seções `text-sm font-semibold uppercase tracking-wider text-gray-500`, corpo `text-sm`. Aposentar o exagero de `text-5xl italic uppercase` e `text-[9px] font-black tracking-widest` espalhado.
- **Cards**: `rounded-2xl` (não `rounded-[48px]`), `p-6`, `shadow-sm`, `border border-gray-100`. Hovers sutis.
- **Botões**: primário sólido azul, secundário ghost cinza, destrutivo vermelho — todos `rounded-xl px-4 py-2.5 text-sm font-semibold`.

## Páginas a tocar

1. **`App.tsx` — AdminLayout**
   - Remover navbar azul horizontal e dropdowns hover.
   - Nova sidebar fixa (220px) à esquerda com logo, lista de itens (ícones lucide: Home, ShoppingBag, Folder, Package, Palette, Ticket, Image, Settings), separador, "Ver Catálogo" e "Sair" no rodapé.
   - Header superior fino (56px): breadcrumb da rota atual à esquerda, avatar admin + botão "Ver loja" à direita. Botão hambúrguer só `< lg`.
   - Drawer mobile reaproveita a mesma sidebar.

2. **`views/AdminDashboard.tsx`**
   - 4 KPI cards (Vendas, Pedidos novos, Produtos, Categorias) com ícone, label, valor grande, delta.
   - Linha abaixo: card "Últimos pedidos" (lista) + card "Atalhos" (grid de botões compactos). Remover o card azul gigante "Editar design".

3. **`views/AdminProducts.tsx`**
   - **Lista**: trocar grid de 4 cards `rounded-[48px]` por uma **tabela** (imagem, nome, categoria, preço, status, ações) com filtro/busca no topo. Mantém botão "Novo produto" primário.
   - **Form**: reduzir paddings (`p-6` ao invés de `p-10`), `rounded-2xl`, remover `italic uppercase` dos títulos. Inputs com `border` em vez de `bg-gray-50` puro, para legibilidade. Toggle de oferta mais discreto.

4. **`views/AdminOrders.tsx`**
   - Manter kanban (já está ok), mas: colunas com header neutro + ponto colorido por status (em vez de bordas coloridas grossas), cards de pedido com tipografia padronizada, scroll horizontal melhor no mobile (snap).

5. **`views/AdminCategories.tsx` / `AdminCoupons.tsx` / `AdminGallery.tsx`**
   - Aplicar mesma pegada: header padrão + tabela/grid coerente + form em `Card` simples. Sem reescrever lógica.

6. **`views/AdminSettings.tsx`**
   - Tabs verticais à esquerda (estilo Vercel) num card; conteúdo à direita.
   - Inputs e labels padronizados via dois helpers já existentes (`InputLabel`, `StyledInput`) ajustados ao novo estilo.
   - Footer fixo do card com botões "Cancelar" / "Salvar".

7. **`views/Login.tsx`** — pequeno polish para combinar com novo visual (card branco centralizado, sem excessos).

## Detalhes técnicos

- Criar `components/admin/AdminShell.tsx`, `components/admin/AdminSidebar.tsx`, `components/admin/PageHeader.tsx`, `components/admin/Card.tsx`, `components/admin/Button.tsx` — primitivos reutilizáveis para garantir consistência.
- Usar `lucide-react` (já no projeto) ao invés dos SVGs inline repetidos.
- Manter DM Sans como fonte (já configurado). Pesos usados: 400, 500, 600, 700.
- Cor primária continua vinda de `settings.primaryColor` quando aplicável (botões CTA, badge ativo da sidebar) — fallback `#1D4ED8`.
- Nenhuma mudança de rota, store, tipos ou lógica de negócio.

## Fora de escopo

- Redesenhar a storefront (apenas pequenos ajustes de tipografia se necessário para coerência).
- Mexer em autenticação, dados, integrações.
- Adicionar novas funcionalidades ao admin.

## Validação

- Conferir admin em 1440px, 1024px e 390px: sidebar/drawer funcionando, sem overflow horizontal, tabela de produtos com scroll horizontal no mobile, kanban deslizando, settings com tabs ativas.
- Navegar Dashboard → Produtos → Novo Produto → Pedidos → Configurações verificando consistência visual.