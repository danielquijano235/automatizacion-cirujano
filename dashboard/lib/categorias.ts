import type { Categoria } from "./types";

export const CATEGORIAS: Categoria[] = [
  "Urgencia",
  "Solicitud de cita",
  "Consulta de paciente",
  "Resultados/exámenes",
  "Facturación/pagos",
  "Spam/otros",
];

export const CATEGORIA_NAV_LABEL: Record<Categoria, string> = {
  Urgencia: "Urgentes",
  "Solicitud de cita": "Citas",
  "Consulta de paciente": "Consultas",
  "Resultados/exámenes": "Resultados",
  "Facturación/pagos": "Pagos",
  "Spam/otros": "Spam",
};

export const CATEGORIA_STYLE: Record<
  Categoria,
  { dot: string; text: string; ring: string }
> = {
  Urgencia: {
    dot: "bg-rose-500",
    text: "text-rose-700 dark:text-rose-300",
    ring: "ring-rose-200 dark:ring-rose-900",
  },
  "Solicitud de cita": {
    dot: "bg-sky-400",
    text: "text-sky-700 dark:text-sky-300",
    ring: "ring-sky-200 dark:ring-sky-900",
  },
  "Consulta de paciente": {
    dot: "bg-violet-400",
    text: "text-violet-700 dark:text-violet-300",
    ring: "ring-violet-200 dark:ring-violet-900",
  },
  "Resultados/exámenes": {
    dot: "bg-emerald-400",
    text: "text-emerald-700 dark:text-emerald-300",
    ring: "ring-emerald-200 dark:ring-emerald-900",
  },
  "Facturación/pagos": {
    dot: "bg-amber-400",
    text: "text-amber-700 dark:text-amber-300",
    ring: "ring-amber-200 dark:ring-amber-900",
  },
  "Spam/otros": {
    dot: "bg-zinc-400",
    text: "text-zinc-600 dark:text-zinc-400",
    ring: "ring-zinc-200 dark:ring-zinc-800",
  },
};
