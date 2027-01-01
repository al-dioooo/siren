/** Satu baris GET /api/v1/audit. */
export interface AuditEntry {
  id: string
  action: string
  targetType: string
  targetId: string
  actorName: string | null
  actorEmail: string | null
  metaJson: Record<string, unknown>
  createdAt: string
}

/** Semua aksi yang ditulis API ke audit log. */
export const ACTION_LABELS: Record<string, string> = {
  "alert.dispatch": "Alert di-dispatch",
  "alert.escalate": "Alert dieskalasi",
  "alert.false_positive": "Alert ditandai false positive",
  "case.open": "Case dibuka",
  "case.status_change": "Status case diubah",
  "case.note": "Catatan case ditambahkan",
  "case.handoff": "Case dialihkan",
  "case.attachment_upload": "Lampiran case diunggah",
  "case.evidence_generated": "Berkas bukti dibuat",
  "user.tutorial_complete": "Tutorial diselesaikan",
  "console.vessel_spawn": "Kapal uji dibuat",
  "console.vessel_step": "Kapal uji digerakkan",
  "console.alert_inject": "Alert uji dibuat",
  "console.engine_run": "Alert engine dijalankan",
  "console.seed": "Data demo dimuat",
  "console.reset": "Data demo dihapus",
}

export const AUDIT_FILTERS = ["action", "actor", "from", "to"] as const
