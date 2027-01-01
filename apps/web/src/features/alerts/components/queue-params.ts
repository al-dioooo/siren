import { ALERT_STATUSES, AGENCY_CODES, RULE_TYPES, SEARCH_SINCE_VALUES, SEVERITIES, WPP_ZONE_IDS } from "@siren/shared/constants"
import { createLoader, createSerializer, parseAsString, parseAsStringLiteral } from "nuqs/server"

/** Filter antrean di URL. Nama field sama dengan SearchFilter, jadi pencarian bahasa sehari-hari menulis URL yang sama. */
export const queueFilterParsers = {
  severity: parseAsStringLiteral(SEVERITIES),
  status: parseAsStringLiteral(ALERT_STATUSES),
  ruleType: parseAsStringLiteral(RULE_TYPES),
  agencyCode: parseAsStringLiteral(AGENCY_CODES),
  wppZone: parseAsStringLiteral(WPP_ZONE_IDS),
  since: parseAsStringLiteral(SEARCH_SINCE_VALUES),
  vesselQuery: parseAsString,
}

const queueParsers = {
  ...queueFilterParsers,
  scope: parseAsStringLiteral(["mine", "all"] as const).withDefault("mine"),
  cursor: parseAsString,
}

/** Dibaca server dengan parser yang sama, jadi filter yang berlaku selalu yang terlihat di layar. */
export const loadQueueParams = createLoader(queueParsers)
export const serializeQueueParams = createSerializer(queueParsers)
