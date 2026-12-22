import { BENIN_TIME_ZONE } from "./time";
import type { Branch } from "./types";

export type EventKind = "equipe" | "traiteur";

export type QuoteRequest = {
  kind: EventKind;
  /** "YYYY-MM-DD" */
  date: string;
  guests: number;
  name: string;
  details: string;
};

export const MIN_GUESTS = 5;
export const MAX_GUESTS = 300;

const kindText: Record<EventKind, string> = {
  equipe: "un repas d’équipe",
  traiteur: "un service traiteur pour un événement",
};

const longDate = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: BENIN_TIME_ZONE,
});

/** A quote request for team meals or catering, in French for the staff. */
export function quoteMessage(request: QuoteRequest, branch: Branch): string {
  const details = request.details.trim();
  return [
    `Bonjour LYTE FOOD ${branch.name},`,
    `Je souhaite un devis pour ${kindText[request.kind]}.`,
    `Date : ${longDate.format(new Date(`${request.date}T12:00:00Z`))}`,
    `Nombre de personnes : ${request.guests}`,
    `Nom : ${request.name.trim()}`,
    ...(details ? [`Précisions : ${details}`] : []),
    "",
    "Merci de me répondre avec une proposition.",
  ].join("\n");
}
