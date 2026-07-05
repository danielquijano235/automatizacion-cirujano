import type { Categoria } from "@/lib/types";
import { CATEGORIAS, CATEGORIA_NAV_LABEL, CATEGORIA_STYLE } from "@/lib/categorias";

export function Sidebar({
  conteoPorCategoria,
  total,
  categoriaActiva,
  onSelect,
}: {
  conteoPorCategoria: Map<Categoria, number>;
  total: number;
  categoriaActiva: Categoria | "Todas";
  onSelect: (categoria: Categoria | "Todas") => void;
}) {
  const items = CATEGORIAS.filter((cat) => (conteoPorCategoria.get(cat) ?? 0) > 0);

  return (
    <>
      <nav
        aria-label="Categorías"
        className="hidden md:sticky md:top-16 md:flex md:w-48 md:shrink-0 md:flex-col md:gap-1 md:self-start"
      >
        <SidebarItem
          activo={categoriaActiva === "Todas"}
          onClick={() => onSelect("Todas")}
        >
          Todos · {total}
        </SidebarItem>
        {items.map((cat) => (
          <SidebarItem
            key={cat}
            activo={categoriaActiva === cat}
            onClick={() => onSelect(cat)}
            dot={CATEGORIA_STYLE[cat].dot}
          >
            {CATEGORIA_NAV_LABEL[cat]} · {conteoPorCategoria.get(cat) ?? 0}
          </SidebarItem>
        ))}
      </nav>

      <nav
        aria-label="Categorías"
        className="mb-8 flex gap-2 overflow-x-auto md:hidden"
      >
        <FiltroPill
          activo={categoriaActiva === "Todas"}
          onClick={() => onSelect("Todas")}
        >
          Todas · {total}
        </FiltroPill>
        {items.map((cat) => (
          <FiltroPill
            key={cat}
            activo={categoriaActiva === cat}
            onClick={() => onSelect(cat)}
            dot={CATEGORIA_STYLE[cat].dot}
          >
            {CATEGORIA_NAV_LABEL[cat]} · {conteoPorCategoria.get(cat) ?? 0}
          </FiltroPill>
        ))}
      </nav>
    </>
  );
}

function SidebarItem({
  children,
  activo,
  onClick,
  dot,
}: {
  children: React.ReactNode;
  activo: boolean;
  onClick: () => void;
  dot?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-left text-sm font-medium transition-colors ${
        activo
          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
          : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
      }`}
    >
      {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />}
      <span className="truncate">{children}</span>
    </button>
  );
}

function FiltroPill({
  children,
  activo,
  onClick,
  dot,
}: {
  children: React.ReactNode;
  activo: boolean;
  onClick: () => void;
  dot?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        activo
          ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
          : "border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
      }`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}
      {children}
    </button>
  );
}
