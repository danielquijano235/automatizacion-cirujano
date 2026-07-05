export type Categoria =
  | "Solicitud de cita"
  | "Consulta de paciente"
  | "Resultados/exámenes"
  | "Urgencia"
  | "Facturación/pagos"
  | "Spam/otros";

export interface EmailClasificado {
  id: string;
  gmail_message_id: string;
  remitente: string;
  asunto: string | null;
  cuerpo: string | null;
  resumen: string | null;
  categoria: Categoria;
  urgente: boolean;
  fecha_recibido: string;
  fecha_procesado: string;
}
