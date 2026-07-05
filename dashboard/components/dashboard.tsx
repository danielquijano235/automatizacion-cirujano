"use client";

import { useMemo, useState } from "react";
import type { Categoria, EmailClasificado } from "@/lib/types";
import { CATEGORIA_STYLE } from "@/lib/categorias";
import { formatFecha, formatRelativo } from "@/lib/format";
import { Sidebar } from "./sidebar";

export function Dashboard({ emails }: { emails: EmailClasificado[] }) {
  const [query, setQuery] = useState("");
  const [categoria, setCategoria] = useState<Categoria | "Todas">("Todas");
  const [soloUrgentes, setSoloUrgentes] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [revisados, setRevisados] = useState<Set<string>>(() => new Set());

  const conteoPorCategoria = useMemo(() => {
    const conteo = new Map<Categoria, number>();
    for (const email of emails) {
      conteo.set(email.categoria, (conteo.get(email.categoria) ?? 0) + 1);
    }
    return conteo;
  }, [emails]);

  const urgentes = useMemo(
    () => emails.filter((email) => email.urgente).length,
    [emails]
  );

  const filtrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    return emails.filter((email) => {
      if (categoria !== "Todas" && email.categoria !== categoria) return false;
      if (soloUrgentes && !email.urgente) return false;
      if (!q) return true;
      return (
        email.remitente.toLowerCase().includes(q) ||
        (email.asunto ?? "").toLowerCase().includes(q) ||
        (email.resumen ?? "").toLowerCase().includes(q) ||
        (email.cuerpo ?? "").toLowerCase().includes(q)
      );
    });
  }, [emails, query, categoria, soloUrgentes]);

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <div className="mx-auto flex max-w-6xl gap-8 px-6 py-16 sm:px-8">
        <Sidebar
          conteoPorCategoria={conteoPorCategoria}
          total={emails.length}
          categoriaActiva={categoria}
          onSelect={setCategoria}
        />
        <div className="min-w-0 max-w-4xl flex-1">
          <header className="mb-12 flex flex-col gap-1">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">
              Consultorio · Correspondencia
            </p>
            <h1 className="font-serif text-3xl text-zinc-900 dark:text-zinc-50">
              Correos clasificados
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {emails.length} correos procesados automáticamente desde Gmail
            </p>
          </header>

          <section className="mb-10 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-zinc-200 bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-800">
            <Estadistica etiqueta="Total" valor={emails.length} />
            <Estadistica
              etiqueta="Urgentes"
              valor={urgentes}
              resaltar={urgentes > 0}
            />
            <Estadistica
              etiqueta="Categorías activas"
              valor={conteoPorCategoria.size}
            />
          </section>

          <div className="mb-6 flex flex-col gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <svg
                className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.75}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z"
                />
              </svg>
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar remitente, asunto o resumen"
                className="w-full border-b border-transparent bg-transparent py-1 pl-6 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:text-zinc-100"
              />
            </div>

            <label className="flex select-none items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <input
                type="checkbox"
                checked={soloUrgentes}
                onChange={(event) => setSoloUrgentes(event.target.checked)}
                className="h-3.5 w-3.5 rounded-sm border-zinc-300 text-rose-500 focus:ring-0 focus:ring-offset-0 dark:border-zinc-700"
              />
              Solo urgentes
            </label>
          </div>

          <ol className="divide-y divide-zinc-100 dark:divide-zinc-900">
            {filtrados.map((email) => (
              <EmailRow
                key={email.id}
                email={email}
                expandido={email.id === expandedId}
                revisado={revisados.has(email.id)}
                onToggle={() =>
                  setExpandedId((id) => (id === email.id ? null : email.id))
                }
                onToggleRevisado={() =>
                  setRevisados((ids) => {
                    const next = new Set(ids);
                    if (next.has(email.id)) {
                      next.delete(email.id);
                    } else {
                      next.add(email.id);
                    }
                    return next;
                  })
                }
              />
            ))}
          </ol>

          {filtrados.length === 0 && (
            <p className="py-16 text-center text-sm text-zinc-400">
              No hay correos que coincidan con este filtro.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Estadistica({
  etiqueta,
  valor,
  resaltar,
}: {
  etiqueta: string;
  valor: number;
  resaltar?: boolean;
}) {
  return (
    <div className="bg-white px-5 py-4 dark:bg-zinc-950">
      <p className="text-xs uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
        {etiqueta}
      </p>
      <p
        className={`mt-1 font-serif text-2xl ${
          resaltar
            ? "text-rose-600 dark:text-rose-400"
            : "text-zinc-900 dark:text-zinc-50"
        }`}
      >
        {valor}
      </p>
    </div>
  );
}

function EmailRow({
  email,
  expandido,
  revisado,
  onToggle,
  onToggleRevisado,
}: {
  email: EmailClasificado;
  expandido: boolean;
  revisado: boolean;
  onToggle: () => void;
  onToggleRevisado: () => void;
}) {
  const estilo = CATEGORIA_STYLE[email.categoria];
  const remitente = parseRemitente(email.remitente);
  const resumen = email.resumen?.trim();
  const cuerpo = email.cuerpo?.trim();
  const gmailUrl = `https://mail.google.com/mail/u/0/#inbox/${encodeURIComponent(
    email.gmail_message_id
  )}`;

  const copiarResumen = async () => {
    const texto = resumen || email.asunto || cuerpo || "";
    if (!texto || !navigator.clipboard) return;
    await navigator.clipboard.writeText(texto);
  };

  return (
    <li
      className={`group relative py-3 pl-3 pr-2 transition-colors ${
        email.urgente
          ? "border-l-2 border-rose-500 bg-rose-50/70 dark:bg-rose-950/20"
          : "border-l-2 border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
      } ${revisado ? "opacity-70" : ""}`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expandido}
        className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-3 text-left sm:grid-cols-[minmax(9rem,13rem)_minmax(0,1fr)_auto]"
      >
        <div className="min-w-0 sm:pr-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${estilo.dot}`} />
            <p className="min-w-0 truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              {remitente.nombre}
            </p>
          </div>
          {remitente.email && (
            <p className="ml-4 mt-0.5 truncate text-xs text-zinc-400 dark:text-zinc-500">
              {remitente.email}
            </p>
          )}
        </div>

        <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span
              className={`inline-flex shrink-0 items-center rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${estilo.text} ${estilo.ring} dark:bg-zinc-950/80`}
            >
              {email.categoria}
            </span>
            {email.urgente && (
              <span className="inline-flex shrink-0 items-center rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white ring-1 ring-inset ring-rose-500 dark:bg-rose-500 dark:ring-rose-400">
                Urgente
              </span>
            )}
            {revisado && (
              <span className="inline-flex shrink-0 items-center rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-500 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:ring-zinc-800">
                Revisado
              </span>
            )}
          </div>
          <p className="mt-1 truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {email.asunto || "(sin asunto)"}
          </p>
          {resumen && (
            <p className="mt-1 line-clamp-2 text-sm leading-5 text-zinc-600 dark:text-zinc-300">
              {resumen}
            </p>
          )}
        </div>

        <div className="col-start-2 row-start-1 flex shrink-0 items-start gap-2 sm:col-start-3 sm:row-start-1">
          <time
            dateTime={email.fecha_recibido}
            title={formatFecha(email.fecha_recibido)}
            className="pt-0.5 text-xs text-zinc-400"
          >
            {formatRelativo(email.fecha_recibido)}
          </time>
          <svg
            className={`mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform ${
              expandido ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {expandido && (
        <div className="mt-3 rounded-md border border-zinc-200 bg-white p-3 text-sm text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 sm:ml-[13rem]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
              Mensaje original
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={gmailUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
              >
                Ver correo
              </a>
              <button
                type="button"
                onClick={onToggleRevisado}
                className="rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
              >
                {revisado ? "Quitar revisado" : "Marcar revisado"}
              </button>
              <button
                type="button"
                onClick={copiarResumen}
                disabled={!resumen && !email.asunto && !cuerpo}
                className="rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
              >
                Copiar resumen
              </button>
            </div>
          </div>
          {cuerpo ? (
            <p className="whitespace-pre-wrap leading-6">{cuerpo}</p>
          ) : (
            <p className="italic text-zinc-400 dark:text-zinc-500">
              (cuerpo no disponible para este correo)
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function parseRemitente(remitente: string) {
  const limpio = remitente.trim();
  if (!limpio) {
    return { nombre: "(remitente desconocido)", email: "" };
  }

  const match = limpio.match(/^(?:"?([^"<]+?)"?\s*)?<([^>]+)>$/);
  if (match) {
    const nombre = match[1]?.trim();
    const email = match[2]?.trim() ?? "";
    return {
      nombre: nombre || email || "(remitente desconocido)",
      email: nombre ? email : "",
    };
  }

  const esEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio);
  return {
    nombre: esEmail ? limpio : limpio.replace(/^"|"$/g, ""),
    email: "",
  };
}
