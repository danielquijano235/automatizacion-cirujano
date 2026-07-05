import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { Dashboard } from "@/components/dashboard";
import type { EmailClasificado } from "@/lib/types";

export const dynamic = "force-dynamic";

function ConfigMessage({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 dark:bg-zinc-950">
      <p className="max-w-sm text-center text-sm text-zinc-500 dark:text-zinc-400">
        {children}
      </p>
    </main>
  );
}

export default async function Home() {
  if (!isSupabaseConfigured || !supabase) {
    return (
      <ConfigMessage>
        Faltan las variables de entorno{" "}
        <code className="text-zinc-700 dark:text-zinc-300">
          NEXT_PUBLIC_SUPABASE_URL
        </code>{" "}
        y{" "}
        <code className="text-zinc-700 dark:text-zinc-300">
          NEXT_PUBLIC_SUPABASE_ANON_KEY
        </code>
        . Copia <code className="text-zinc-700 dark:text-zinc-300">.env.local.example</code> a{" "}
        <code className="text-zinc-700 dark:text-zinc-300">.env.local</code> y completa tus
        credenciales de Supabase.
      </ConfigMessage>
    );
  }

  const { data, error } = await supabase
    .from("emails_clasificados")
    .select("*")
    .order("fecha_recibido", { ascending: false });

  if (error) {
    return (
      <ConfigMessage>
        No se pudo conectar con Supabase: {error.message}
      </ConfigMessage>
    );
  }

  return <Dashboard emails={(data ?? []) as EmailClasificado[]} />;
}
