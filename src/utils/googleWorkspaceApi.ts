import {
  extractDriveFolderId,
  parsePdaHistoryFrom2DValues,
  PDA_HISTORY_SHEET_HEADERS,
  serializePdaRecordToRow,
} from './pdaSheetSync';
import type { DriveSyncedFile, PdaHistoryRecord, PortCallSofRecord } from '../types/port';
import {
  parseVesselCallsFrom2DValues,
  serializeVesselCallToRow,
  VESSEL_CALL_REGISTRY_TAB_NAME,
  VESSEL_CALL_SHEET_HEADERS,
} from './vesselCallRegistry';

export const PDA_REGISTRY_TAB_NAME = 'PDAs_Registro';

export interface SpreadsheetRef {
  spreadsheetId: string;
  gid?: string;
}

export function extractSpreadsheetRef(rawUrlOrId?: string): SpreadsheetRef | null {
  const trimmed = (rawUrlOrId ?? '').trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/i);
  if (urlMatch?.[1]) {
    const gidMatch = trimmed.match(/[?&#]gid=(\d+)/i);
    return {
      spreadsheetId: urlMatch[1],
      gid: gidMatch?.[1],
    };
  }
  if (/^[a-zA-Z0-9_-]{25,}$/.test(trimmed)) {
    return { spreadsheetId: trimmed };
  }
  return null;
}

export function values2DToTsv(values: unknown[][]): string {
  return values
    .map((row) =>
      row
        .map((cell) =>
          String(cell ?? '')
            .replace(/[\t\r\n]+/g, ' ')
            .trim()
        )
        .join('\t')
    )
    .join('\n');
}

interface SheetTabMeta {
  sheetId: number;
  title: string;
}

async function fetchSpreadsheetMetadata(
  spreadsheetId: string,
  accessToken: string
): Promise<{ title: string; sheets: SheetTabMeta[] }> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=properties.title,sheets(properties(sheetId,title))`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      res.status === 401
        ? 'Sesión de Google expirada. Vuelve a iniciar sesión con Google.'
        : res.status === 403
        ? 'Sin permiso para acceder a esta hoja de Google Sheets.'
        : `Google Sheets API (${res.status}): ${errText.slice(0, 140)}`
    );
  }
  const data = (await res.json()) as {
    properties?: { title?: string };
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  };
  const sheets: SheetTabMeta[] = (data.sheets ?? [])
    .filter((s) => s.properties?.title)
    .map((s) => ({
      sheetId: s.properties?.sheetId ?? 0,
      title: s.properties?.title ?? 'Sheet1',
    }));
  return {
    title: data.properties?.title ?? 'Google Sheet',
    sheets,
  };
}

function escapeSheetRangeTab(tabTitle: string): string {
  return `'${tabTitle.replace(/'/g, "''")}'`;
}

function resolveTabTitle(
  sheets: SheetTabMeta[],
  gid?: string,
  preferredNames?: string[]
): string {
  if (gid !== undefined && gid !== '') {
    const gidNum = Number.parseInt(gid, 10);
    if (Number.isFinite(gidNum)) {
      const byGid = sheets.find((s) => s.sheetId === gidNum);
      if (byGid) return byGid.title;
    }
  }
  if (preferredNames && preferredNames.length > 0) {
    for (const pref of preferredNames) {
      const match = sheets.find(
        (s) => s.title.toLowerCase() === pref.toLowerCase()
      );
      if (match) return match.title;
    }
  }
  return sheets[0]?.title ?? PDA_REGISTRY_TAB_NAME;
}

/**
 * Fetches all rows of a Google Sheet tab using Google Sheets API v4 (supports private sheets).
 */
export async function fetchGoogleSheetAsTsvWithAuth(params: {
  sheetUrlOrId: string;
  accessToken: string;
  preferredTabNames?: string[];
}): Promise<{ tsv: string; tabTitle: string; spreadsheetTitle: string; rowCount: number }> {
  const ref = extractSpreadsheetRef(params.sheetUrlOrId);
  if (!ref) {
    throw new Error('URL o ID de Google Sheet inválido.');
  }
  const meta = await fetchSpreadsheetMetadata(ref.spreadsheetId, params.accessToken);
  const tabTitle = resolveTabTitle(meta.sheets, ref.gid, params.preferredTabNames);
  const range = encodeURIComponent(escapeSheetRangeTab(tabTitle));

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      ref.spreadsheetId
    )}/values/${range}?valueRenderOption=UNFORMATTED_VALUE`,
    {
      headers: { Authorization: `Bearer ${params.accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error(`No se pudieron leer las celdas de "${tabTitle}" (HTTP ${res.status}).`);
  }
  const data = (await res.json()) as { values?: unknown[][] };
  const values = data.values ?? [];
  return {
    tsv: values2DToTsv(values),
    tabTitle,
    spreadsheetTitle: meta.title,
    rowCount: values.length,
  };
}

/**
 * Creates a brand-new Google Sheet ready to store and query all generated PDAs.
 */
export async function createPdaRegistrySpreadsheet(params: {
  accessToken: string;
  title?: string;
  driveFolderUrlOrId?: string;
  initialRecords?: PdaHistoryRecord[];
}): Promise<{
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  tabTitle: string;
  movedToFolder: boolean;
}> {
  const title = params.title?.trim() || 'ISS Port Intelligence — Registro de PDAs';
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title,
        locale: 'es_MX',
      },
      sheets: [
        {
          properties: {
            title: PDA_REGISTRY_TAB_NAME,
            gridProperties: {
              frozenRowCount: 1,
              columnCount: Math.max(32, PDA_HISTORY_SHEET_HEADERS.length + 2),
            },
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => '');
    throw new Error(
      createRes.status === 401
        ? 'Sesión de Google expirada. Vuelve a iniciar sesión.'
        : `No se pudo crear la hoja en Google Sheets (HTTP ${createRes.status}): ${errText.slice(0, 140)}`
    );
  }

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  };

  const spreadsheetId = created.spreadsheetId;
  const sheetId = created.sheets?.[0]?.properties?.sheetId ?? 0;

  // Populate header row + any existing local PDA records
  const rows: string[][] = [
    [...PDA_HISTORY_SHEET_HEADERS],
    ...(params.initialRecords ?? []).map((r) => serializePdaRecordToRow(r)),
  ];

  const writeRange = encodeURIComponent(`${escapeSheetRangeTab(PDA_REGISTRY_TAB_NAME)}!A1`);
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${writeRange}?valueInputOption=RAW`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    }
  );

  // Style header row cleanly (Navy #042447, bold white)
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            repeatCell: {
              range: {
                sheetId,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: PDA_HISTORY_SHEET_HEADERS.length,
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.016, green: 0.141, blue: 0.278 },
                  textFormat: {
                    foregroundColor: { red: 1, green: 1, blue: 1 },
                    bold: true,
                    fontSize: 10,
                  },
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)',
            },
          },
        ],
      }),
    }
  ).catch(() => {
    // Non-blocking visual formatting
  });

  // Optionally place the new spreadsheet inside the user's Drive PDA folder
  let movedToFolder = false;
  const folderId = extractDriveFolderId(params.driveFolderUrlOrId);
  if (folderId) {
    try {
      const metaRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
          spreadsheetId
        )}?fields=parents&supportsAllDrives=true`,
        { headers: { Authorization: `Bearer ${params.accessToken}` } }
      );
      if (metaRes.ok) {
        const metaJson = (await metaRes.json()) as { parents?: string[] };
        const prevParents = (metaJson.parents ?? []).join(',');
        const moveUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
          spreadsheetId
        )}?addParents=${encodeURIComponent(folderId)}${
          prevParents ? `&removeParents=${encodeURIComponent(prevParents)}` : ''
        }&supportsAllDrives=true`;
        const moveRes = await fetch(moveUrl, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${params.accessToken}` },
        });
        movedToFolder = moveRes.ok;
      }
    } catch {
      movedToFolder = false;
    }
  }

  return {
    spreadsheetId,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    title,
    tabTitle: PDA_REGISTRY_TAB_NAME,
    movedToFolder,
  };
}

/**
 * Inserts or updates a single PDA record by its ID directly in Google Sheets API v4.
 */
export async function upsertPdaRowInGoogleSheet(params: {
  sheetUrlOrId: string;
  record: PdaHistoryRecord;
  accessToken: string;
}): Promise<{ action: 'inserted' | 'updated'; rowNumber: number; tabTitle: string }> {
  const ref = extractSpreadsheetRef(params.sheetUrlOrId);
  if (!ref) {
    throw new Error('URL de Google Sheet de PDAs inválida.');
  }

  const meta = await fetchSpreadsheetMetadata(ref.spreadsheetId, params.accessToken);
  const tabTitle = resolveTabTitle(meta.sheets, ref.gid, [
    PDA_REGISTRY_TAB_NAME,
    'PDAs_Historial',
    'PDAs',
  ]);
  const tabPrefix = escapeSheetRangeTab(tabTitle);

  // Read column A to check headers & locate existing ID
  const colARange = encodeURIComponent(`${tabPrefix}!A1:A5000`);
  const readRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      ref.spreadsheetId
    )}/values/${colARange}`,
    {
      headers: { Authorization: `Bearer ${params.accessToken}` },
    }
  );
  if (!readRes.ok) {
    throw new Error(`Error al consultar filas de "${tabTitle}" (HTTP ${readRes.status}).`);
  }
  const readData = (await readRes.json()) as { values?: string[][] };
  const colA = readData.values ?? [];

  // Initialize header row if empty
  if (colA.length === 0 || !String(colA[0]?.[0] ?? '').trim()) {
    const headerRange = encodeURIComponent(`${tabPrefix}!A1`);
    await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        ref.spreadsheetId
      )}/values/${headerRange}?valueInputOption=RAW`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [[...PDA_HISTORY_SHEET_HEADERS]] }),
      }
    );
  }

  const rowValues = serializePdaRecordToRow(params.record);

  let existingRowNumber = -1;
  for (let i = 1; i < colA.length; i++) {
    if (String(colA[i]?.[0] ?? '').trim() === params.record.id) {
      existingRowNumber = i + 1;
      break;
    }
  }

  if (existingRowNumber > 0) {
    const updateRange = encodeURIComponent(`${tabPrefix}!A${existingRowNumber}`);
    const updateRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        ref.spreadsheetId
      )}/values/${updateRange}?valueInputOption=RAW`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [rowValues] }),
      }
    );
    if (!updateRes.ok) {
      throw new Error(`No se pudo actualizar la fila ${existingRowNumber} (HTTP ${updateRes.status}).`);
    }
    return { action: 'updated', rowNumber: existingRowNumber, tabTitle };
  }

  const appendRange = encodeURIComponent(`${tabPrefix}!A1`);
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      ref.spreadsheetId
    )}/values/${appendRange}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [rowValues] }),
    }
  );
  if (!appendRes.ok) {
    throw new Error(`No se pudo insertar la PDA en Google Sheets (HTTP ${appendRes.status}).`);
  }
  return {
    action: 'inserted',
    rowNumber: Math.max(2, colA.length + 1),
    tabTitle,
  };
}

/**
 * Loads all saved PDAs from Google Sheets using Google Sheets API v4.
 */
export async function fetchPdaHistoryFromGoogleSheet(params: {
  sheetUrlOrId: string;
  accessToken: string;
}): Promise<{
  records: PdaHistoryRecord[];
  skippedRows: number;
  tabTitle: string;
  spreadsheetTitle: string;
}> {
  const ref = extractSpreadsheetRef(params.sheetUrlOrId);
  if (!ref) {
    throw new Error('URL o ID de Google Sheet de PDAs inválido.');
  }
  const meta = await fetchSpreadsheetMetadata(ref.spreadsheetId, params.accessToken);
  const tabTitle = resolveTabTitle(meta.sheets, ref.gid, [
    PDA_REGISTRY_TAB_NAME,
    'PDAs_Historial',
    'PDAs',
  ]);
  const range = encodeURIComponent(escapeSheetRangeTab(tabTitle));
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      ref.spreadsheetId
    )}/values/${range}?valueRenderOption=UNFORMATTED_VALUE`,
    {
      headers: { Authorization: `Bearer ${params.accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error(`No se pudo leer el historial desde "${tabTitle}" (HTTP ${res.status}).`);
  }
  const data = (await res.json()) as { values?: unknown[][] };
  const parsed = parsePdaHistoryFrom2DValues(data.values ?? []);
  return {
    ...parsed,
    tabTitle,
    spreadsheetTitle: meta.title,
  };
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Uploads (or updates) a generated PDA PDF directly inside the user's Google Drive PDA folder.
 */
export async function uploadPdaPdfToDriveFolder(params: {
  accessToken: string;
  filename: string;
  pdfBase64: string;
  folderUrlOrId?: string;
}): Promise<{
  fileId: string;
  webViewLink: string;
  updatedExisting: boolean;
}> {
  const safeFilename = params.filename.toLowerCase().endsWith('.pdf')
    ? params.filename
    : `${params.filename}.pdf`;
  const folderId = extractDriveFolderId(params.folderUrlOrId);
  const pdfBytes = base64ToUint8Array(params.pdfBase64);

  // Check if a file with this exact name already exists in the target folder (so edits replace cleanly)
  let existingFileId: string | null = null;
  try {
    const escapedName = safeFilename.replace(/'/g, "\\'");
    const qParts = [`name = '${escapedName}'`, 'trashed = false'];
    if (folderId) {
      qParts.push(`'${folderId}' in parents`);
    }
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      qParts.join(' and ')
    )}&fields=files(id,name,webViewLink)&supportsAllDrives=true&includeItemsFromAllDrives=true`;
    const searchRes = await fetch(searchUrl, {
      headers: { Authorization: `Bearer ${params.accessToken}` },
    });
    if (searchRes.ok) {
      const searchJson = (await searchRes.json()) as {
        files?: Array<{ id: string; webViewLink?: string }>;
      };
      if (searchJson.files && searchJson.files.length > 0) {
        existingFileId = searchJson.files[0].id;
      }
    }
  } catch {
    existingFileId = null;
  }

  if (existingFileId) {
    const patchRes = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(
        existingFileId
      )}?uploadType=media&fields=id,name,webViewLink&supportsAllDrives=true`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/pdf',
        },
        body: new Blob([pdfBytes.slice()], { type: 'application/pdf' }),
      }
    );
    if (!patchRes.ok) {
      throw new Error(`No se pudo actualizar el PDF en Google Drive (HTTP ${patchRes.status}).`);
    }
    const updated = (await patchRes.json()) as { id: string; webViewLink?: string };
    return {
      fileId: updated.id,
      webViewLink:
        updated.webViewLink || `https://drive.google.com/file/d/${updated.id}/view`,
      updatedExisting: true,
    };
  }

  const metadata: Record<string, unknown> = {
    name: safeFilename,
    mimeType: 'application/pdf',
  };
  if (folderId) {
    metadata.parents = [folderId];
  }

  const boundary = `iss_pda_boundary_${Date.now().toString(36)}`;
  const metaPart = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
    metadata
  )}\r\n--${boundary}\r\nContent-Type: application/pdf\r\n\r\n`;
  const endPart = `\r\n--${boundary}--`;

  const encoder = new TextEncoder();
  const metaBytes = encoder.encode(metaPart);
  const endBytes = encoder.encode(endPart);
  const combined = new Uint8Array(metaBytes.length + pdfBytes.length + endBytes.length);
  combined.set(metaBytes, 0);
  combined.set(pdfBytes, metaBytes.length);
  combined.set(endBytes, metaBytes.length + pdfBytes.length);

  const uploadRes = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink&supportsAllDrives=true',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: combined,
    }
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => '');
    throw new Error(
      uploadRes.status === 404 && folderId
        ? 'No se encontró la carpeta de Google Drive especificada o no tienes permiso de escritura en ella.'
        : `No se pudo subir el PDF a Google Drive (HTTP ${uploadRes.status}): ${errText.slice(0, 140)}`
    );
  }

  const uploaded = (await uploadRes.json()) as { id: string; webViewLink?: string };
  return {
    fileId: uploaded.id,
    webViewLink:
      uploaded.webViewLink || `https://drive.google.com/file/d/${uploaded.id}/view`,
    updatedExisting: false,
  };
}

/**
 * Creates a brand-new Google Sheet ready to store ISS Vessel Calls, Daily Prospects & SOF milestones.
 */
export async function createVesselCallRegistrySpreadsheet(params: {
  accessToken: string;
  title?: string;
  initialRecords?: PortCallSofRecord[];
}): Promise<{
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  tabTitle: string;
}> {
  const title =
    params.title?.trim() || 'ISS Port Intelligence — Registro de Escalas y SOF';
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title,
        locale: 'es_MX',
      },
      sheets: [
        {
          properties: {
            title: VESSEL_CALL_REGISTRY_TAB_NAME,
            gridProperties: {
              frozenRowCount: 1,
              columnCount: Math.max(26, VESSEL_CALL_SHEET_HEADERS.length + 2),
            },
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => '');
    throw new Error(
      createRes.status === 401
        ? 'Sesión de Google expirada. Vuelve a iniciar sesión.'
        : `No se pudo crear la hoja de Escalas y SOF (HTTP ${createRes.status}): ${errText.slice(0, 140)}`
    );
  }

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  };

  const spreadsheetId = created.spreadsheetId;
  const sheetId = created.sheets?.[0]?.properties?.sheetId ?? 0;

  const rows: string[][] = [
    [...VESSEL_CALL_SHEET_HEADERS],
    ...(params.initialRecords ?? []).map((r) => serializeVesselCallToRow(r)),
  ];

  const writeRange = encodeURIComponent(
    `${escapeSheetRangeTab(VESSEL_CALL_REGISTRY_TAB_NAME)}!A1`
  );
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${writeRange}?valueInputOption=RAW`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    }
  );

  // Format header row with ISS Navy
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            repeatCell: {
              range: {
                sheetId,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: VESSEL_CALL_SHEET_HEADERS.length,
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.016, green: 0.141, blue: 0.278 },
                  textFormat: {
                    foregroundColor: { red: 1, green: 1, blue: 1 },
                    bold: true,
                    fontSize: 10,
                  },
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)',
            },
          },
        ],
      }),
    }
  ).catch(() => {
    // Non-blocking formatting
  });

  return {
    spreadsheetId,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    title,
    tabTitle: VESSEL_CALL_REGISTRY_TAB_NAME,
  };
}

/**
 * Inserts or updates a Vessel Call / SOF record by ID in Google Sheets API v4.
 */
export async function upsertVesselCallRowInGoogleSheet(params: {
  sheetUrlOrId: string;
  record: PortCallSofRecord;
  accessToken: string;
}): Promise<{ action: 'inserted' | 'updated'; rowNumber: number; tabTitle: string }> {
  const ref = extractSpreadsheetRef(params.sheetUrlOrId);
  if (!ref) {
    throw new Error('URL o ID de Google Sheet de Escalas inválido.');
  }

  const meta = await fetchSpreadsheetMetadata(ref.spreadsheetId, params.accessToken);
  const tabTitle = resolveTabTitle(meta.sheets, ref.gid, [
    VESSEL_CALL_REGISTRY_TAB_NAME,
    'Escalas_ISS',
    'SOF_Registro',
  ]);
  const tabPrefix = escapeSheetRangeTab(tabTitle);

  const colARange = encodeURIComponent(`${tabPrefix}!A1:A5000`);
  const readRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      ref.spreadsheetId
    )}/values/${colARange}`,
    {
      headers: { Authorization: `Bearer ${params.accessToken}` },
    }
  );
  if (!readRes.ok) {
    throw new Error(
      `No se pudo leer la pestaña "${tabTitle}" (HTTP ${readRes.status}).`
    );
  }
  const readData = (await readRes.json()) as { values?: string[][] };
  const colA = readData.values ?? [];

  if (colA.length === 0 || !String(colA[0]?.[0] ?? '').trim()) {
    const headerRange = encodeURIComponent(`${tabPrefix}!A1`);
    await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        ref.spreadsheetId
      )}/values/${headerRange}?valueInputOption=RAW`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [[...VESSEL_CALL_SHEET_HEADERS]] }),
      }
    );
  }

  const rowValues = serializeVesselCallToRow(params.record);

  let existingRowNumber = -1;
  for (let i = 1; i < colA.length; i++) {
    if (String(colA[i]?.[0] ?? '').trim() === params.record.id) {
      existingRowNumber = i + 1;
      break;
    }
  }

  if (existingRowNumber > 0) {
    const updateRange = encodeURIComponent(`${tabPrefix}!A${existingRowNumber}`);
    const updateRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        ref.spreadsheetId
      )}/values/${updateRange}?valueInputOption=RAW`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [rowValues] }),
      }
    );
    if (!updateRes.ok) {
      throw new Error(
        `No se pudo actualizar la fila ${existingRowNumber} (HTTP ${updateRes.status}).`
      );
    }
    return { action: 'updated', rowNumber: existingRowNumber, tabTitle };
  }

  const appendRange = encodeURIComponent(`${tabPrefix}!A1`);
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      ref.spreadsheetId
    )}/values/${appendRange}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [rowValues] }),
    }
  );
  if (!appendRes.ok) {
    throw new Error(
      `No se pudo guardar la escala en Google Sheets (HTTP ${appendRes.status}).`
    );
  }
  return {
    action: 'inserted',
    rowNumber: Math.max(2, colA.length + 1),
    tabTitle,
  };
}

/**
 * Loads all saved ISS Vessel Call / SOF records from Google Sheets API v4.
 */
export async function fetchVesselCallsFromGoogleSheet(params: {
  sheetUrlOrId: string;
  accessToken: string;
}): Promise<{
  records: PortCallSofRecord[];
  skippedRows: number;
  tabTitle: string;
  spreadsheetTitle: string;
}> {
  const ref = extractSpreadsheetRef(params.sheetUrlOrId);
  if (!ref) {
    throw new Error('URL o ID de Google Sheet de Escalas inválido.');
  }
  const meta = await fetchSpreadsheetMetadata(ref.spreadsheetId, params.accessToken);
  const tabTitle = resolveTabTitle(meta.sheets, ref.gid, [
    VESSEL_CALL_REGISTRY_TAB_NAME,
    'Escalas_ISS',
    'SOF_Registro',
  ]);
  const range = encodeURIComponent(escapeSheetRangeTab(tabTitle));
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      ref.spreadsheetId
    )}/values/${range}?valueRenderOption=UNFORMATTED_VALUE`,
    {
      headers: { Authorization: `Bearer ${params.accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error(
      `No se pudo leer la hoja "${tabTitle}" (HTTP ${res.status}).`
    );
  }
  const data = (await res.json()) as { values?: unknown[][] };
  const parsed = parseVesselCallsFrom2DValues(data.values ?? []);
  return {
    ...parsed,
    tabTitle,
    spreadsheetTitle: meta.title,
  };
}

export function formatDriveFileSize(sizeBytes?: number): string | undefined {
  if (!sizeBytes || !Number.isFinite(sizeBytes) || sizeBytes <= 0) return undefined;
  if (sizeBytes < 1024) return `${sizeBytes} B`;
  if (sizeBytes < 1024 * 1024) return `${(sizeBytes / 1024).toFixed(0)} KB`;
  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function detectDriveDocTypeLabel(mimeType: string, filename = ''): string {
  const mime = (mimeType || '').toLowerCase();
  const ext = filename.toLowerCase();
  if (mime === 'application/vnd.google-apps.document') return 'Google Doc (PDF)';
  if (mime === 'application/vnd.google-apps.spreadsheet') return 'Google Sheet (XLSX)';
  if (mime === 'application/vnd.google-apps.presentation') return 'Google Slides (PDF)';
  if (mime.includes('pdf') || ext.endsWith('.pdf')) return 'PDF';
  if (mime.includes('spreadsheet') || mime.includes('excel') || /\.xlsx?$/i.test(ext)) return 'Excel';
  if (mime.includes('wordprocessingml') || mime.includes('msword') || /\.docx?$/i.test(ext)) return 'Word';
  if (mime.includes('image/') || /\.(png|jpe?g|webp)$/i.test(ext)) return 'Imagen';
  if (mime.includes('csv') || ext.endsWith('.csv')) return 'CSV';
  return 'Archivo';
}

export function normalizeDriveApiFile(
  raw: {
    id: string;
    name: string;
    mimeType?: string;
    size?: string | number;
    modifiedTime?: string;
    webViewLink?: string;
    webContentLink?: string;
  },
  folderId?: string
): DriveSyncedFile {
  const mimeType = raw.mimeType || 'application/octet-stream';
  const isGoogleDoc = mimeType === 'application/vnd.google-apps.document';
  const isGoogleSheet = mimeType === 'application/vnd.google-apps.spreadsheet';
  const isGoogleSlides = mimeType === 'application/vnd.google-apps.presentation';
  const isGoogleNative = isGoogleDoc || isGoogleSheet || isGoogleSlides;

  let downloadUrl = raw.webContentLink || `https://drive.google.com/uc?export=download&id=${raw.id}`;
  if (isGoogleDoc) {
    downloadUrl = `https://docs.google.com/document/d/${raw.id}/export?format=pdf`;
  } else if (isGoogleSheet) {
    downloadUrl = `https://docs.google.com/spreadsheets/d/${raw.id}/export?format=xlsx`;
  } else if (isGoogleSlides) {
    downloadUrl = `https://docs.google.com/presentation/d/${raw.id}/export?format=pdf`;
  }

  const parsedSize =
    typeof raw.size === 'number'
      ? raw.size
      : typeof raw.size === 'string' && raw.size.trim()
      ? Number.parseInt(raw.size, 10)
      : undefined;

  return {
    id: raw.id,
    name: raw.name || 'Documento Drive',
    mimeType,
    docTypeLabel: detectDriveDocTypeLabel(mimeType, raw.name),
    sizeBytes: Number.isFinite(parsedSize) ? parsedSize : undefined,
    sizeLabel: formatDriveFileSize(parsedSize),
    modifiedTime: raw.modifiedTime,
    webViewLink: raw.webViewLink || `https://drive.google.com/file/d/${raw.id}/view`,
    downloadUrl,
    isGoogleNative,
    folderId,
  };
}

/**
 * Lists all non-folder, non-trashed files inside a Google Drive folder using Drive API v3.
 */
export async function listFilesInDriveFolder(params: {
  folderUrlOrId: string;
  accessToken: string;
}): Promise<{
  folderId: string;
  files: DriveSyncedFile[];
}> {
  const folderId = extractDriveFolderId(params.folderUrlOrId);
  if (!folderId) {
    throw new Error(
      'URL o ID de carpeta de Google Drive inválido. Copia el enlace completo de tu carpeta (drive.google.com/drive/folders/...).'
    );
  }

  const query = `'${folderId}' in parents and trashed = false and mimeType != 'application/vnd.google-apps.folder'`;
  const url =
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}` +
    `&fields=${encodeURIComponent(
      'files(id,name,mimeType,size,modifiedTime,webViewLink,webContentLink)'
    )}` +
    `&orderBy=modifiedTime%20desc&pageSize=100&supportsAllDrives=true&includeItemsFromAllDrives=true`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${params.accessToken}` },
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      res.status === 401
        ? 'Sesión de Google expirada. Vuelve a conectar tu cuenta de Google.'
        : res.status === 403
        ? 'No tienes permiso para leer esta carpeta de Google Drive.'
        : res.status === 404
        ? 'No se encontró la carpeta de Google Drive especificada.'
        : `Google Drive API (${res.status}): ${errText.slice(0, 140)}`
    );
  }

  const data = (await res.json()) as {
    files?: Array<{
      id: string;
      name: string;
      mimeType?: string;
      size?: string;
      modifiedTime?: string;
      webViewLink?: string;
      webContentLink?: string;
    }>;
  };

  const files = (data.files ?? []).map((f) => normalizeDriveApiFile(f, folderId));
  return { folderId, files };
}

/**
 * Downloads a private Google Drive file directly via Bearer token (exporting native Docs/Sheets/Slides).
 */
export async function downloadDriveFileWithToken(params: {
  fileId: string;
  filename: string;
  mimeType?: string;
  accessToken: string;
}): Promise<void> {
  const mime = (params.mimeType || '').toLowerCase();
  let endpoint = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
    params.fileId
  )}?alt=media&supportsAllDrives=true`;
  let outName = params.filename || 'documento-drive';

  if (mime === 'application/vnd.google-apps.document') {
    endpoint = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      params.fileId
    )}/export?mimeType=${encodeURIComponent('application/pdf')}`;
    if (!outName.toLowerCase().endsWith('.pdf')) outName += '.pdf';
  } else if (mime === 'application/vnd.google-apps.spreadsheet') {
    endpoint = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      params.fileId
    )}/export?mimeType=${encodeURIComponent(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )}`;
    if (!outName.toLowerCase().endsWith('.xlsx')) outName += '.xlsx';
  } else if (mime === 'application/vnd.google-apps.presentation') {
    endpoint = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      params.fileId
    )}/export?mimeType=${encodeURIComponent('application/pdf')}`;
    if (!outName.toLowerCase().endsWith('.pdf')) outName += '.pdf';
  }

  const res = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${params.accessToken}` },
  });
  if (!res.ok) {
    throw new Error(`No se pudo descargar "${outName}" desde Drive (HTTP ${res.status}).`);
  }
  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = outName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
}

