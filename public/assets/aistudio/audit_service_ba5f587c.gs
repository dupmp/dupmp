/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: audit_service.gs
 * Security Activity Logs & Field-Level Edit History
 * ═══════════════════════════════════════════════════════════════════════
 */

function logActivity_(actorBp, actorRole, actionType, targetBp, details) {
  try {
    const members = sheetToObjects_(SHEETS.MEMBERS);
    const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === normalizeBp_(actorBp); });
    appendObjectRow_(SHEETS.ACTIVITY_LOG, ACTIVITY_LOG_HEADERS, {
      Log_ID: 'LOG-' + Date.now(),
      Timestamp: nowIso_(),
      Actor_BP: normalizeBp_(actorBp),
      Actor_Name: m ? m.Name_BN : actorBp,
      Actor_Role: actorRole || '',
      Action_Type: actionType,
      Target_BP: normalizeBp_(targetBp || ''),
      Details: normText_(details || '')
    });
  } catch (e) {}
}

function logEditHistory_(actorBp, targetBp, changedFields, beforeObj, afterObj, reason) {
  try {
    appendObjectRow_(SHEETS.EDIT_HISTORY, EDIT_HISTORY_HEADERS, {
      Edit_ID: 'EDIT-' + Date.now(),
      Timestamp: nowIso_(),
      Actor_BP: normalizeBp_(actorBp),
      Target_BP: normalizeBp_(targetBp),
      Changed_Fields_JSON: JSON.stringify(changedFields || []),
      Before_JSON: JSON.stringify(beforeObj || {}),
      After_JSON: JSON.stringify(afterObj || {}),
      Reason: normText_(reason || '')
    });
  } catch (e) {}
}

function getAuditLogs(token, actionFilter, searchBp) {
  requirePermission_(token, 'VIEW_AUDIT_LOGS');
  const logs = sheetToObjects_(SHEETS.ACTIVITY_LOG).reverse();
  const q = normKey_(searchBp || '');
  const filtered = logs.filter(function (l) {
    if (actionFilter && l.Action_Type !== actionFilter) return false;
    if (q) {
      const hay = [l.Actor_BP, l.Actor_Name, l.Target_BP, l.Details].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  }).slice(0, 200);

  const edits = sheetToObjects_(SHEETS.EDIT_HISTORY).reverse().slice(0, 100);
  return { success: true, logs: filtered, editHistory: edits };
}
