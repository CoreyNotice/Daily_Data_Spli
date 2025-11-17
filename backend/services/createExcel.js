import xlsx from 'xlsx';
import { today } from './date.js';

export function createExcel(schoolDistricts, centralDistricts, specialDistricts, masterFile) {
  // Workbooks
  const workbook  = xlsx.utils.book_new(); // main
  const workbook2 = xlsx.utils.book_new(); // Central TLUMP
  const workbook3 = xlsx.utils.book_new(); // Schools TLUMP

  // Headers
  const headers = [[
    "Allocation Category","Location","Location Amount","Tlump comments","Comments","SAM/CAM",
    "District","Fund Source Code","Grant#","Type","Title","Tracking#"
  ]];

  const Daily_File_Formatted_headers = [[
    "Location","Location Amount","Grant#","Fund Source Code","Funding Source","Type","Title",
    "Comments","District","Amount","From","To","Tracking#","Contact","Phone","LogDate",
    "FS10_Project_Number","Donor"
  ]];

  const T_headers = [[
    "Allocation Category","Location","Amount","Comments","SAM/CAM","Comment"
  ]];

  // Helpers
  const rowsFrom = (data, cols) =>
    (Array.isArray(data) ? data : Object.values(data)).map(row => cols.map(h => row?.[h] ?? ""));

  const addThreadedComment = (ws, addr, text, author = "SheetJS") => {
    const cell = ws[addr] || (ws[addr] = { t: 's', v: '' });
    if (!cell.c) cell.c = [];
    cell.c.push({ a: author, t: text, hidden:true }); // T:true -> threaded
  };

  // ===== Main sheets =====
  const sheetA = xlsx.utils.aoa_to_sheet([headers[0], ...rowsFrom(schoolDistricts, headers[0])]);
  const sheetB = xlsx.utils.aoa_to_sheet([headers[0], ...rowsFrom(centralDistricts, headers[0])]);
  const sheetC = xlsx.utils.aoa_to_sheet([headers[0], ...rowsFrom(specialDistricts, headers[0])]);
  const sheetD = xlsx.utils.aoa_to_sheet([headers[0], ...rowsFrom(masterFile, headers[0])]);

  const sheetE = xlsx.utils.aoa_to_sheet([
    Daily_File_Formatted_headers[0],
    ...(Array.isArray(masterFile) ? masterFile : Object.values(masterFile)).map(r => Object.values(r))
  ]);

  // ===== TLUMP: Central =====
  {
    const T = T_headers[0];
    const title = 'SAM Competitive Grants via Grant Tracking System';

    // Row1 title, Row2 blank, Row3 headers, then data
    const aoa = [
      [title],
      [],
      T,
      ...rowsFrom(centralDistricts, T),
    ];
    const ws = xlsx.utils.aoa_to_sheet(aoa);

    // Title styling
    ws['A1'] = ws['A1'] || { t: 's', v: title };
    ws['A1'].s = { font: { name: 'Arial', sz: 16, bold: true } };
    ws['!merges'] = (ws['!merges'] || []).concat([{ s: { r: 0, c: 0 }, e: { r: 0, c: T.length - 1 } }]);

    // --- Threaded comments on A3 and C3 ---
    addThreadedComment(ws, 'A3', 'Text,maximum 50 characters');
    addThreadedComment(ws, 'C3', 'Integer, no decimal points');

    // Amount total (number only)
    const amountCol = T.findIndex(h => String(h).toLowerCase() === 'amount');
    const targetAmountCol = amountCol >= 0 ? amountCol : T.length - 1;
    const arr = Array.isArray(centralDistricts) ? centralDistricts : Object.values(centralDistricts);
    const total = Number(arr.at(-1)?.['Amount total']) || 0;

    const rng = xlsx.utils.decode_range(ws['!ref'] || 'A1:A1');
    const nextRow = rng.e.r + 1;

    const amountCell = xlsx.utils.encode_cell({ r: nextRow, c: targetAmountCol });
    ws[amountCell] = { t: 'n', v: total, z: '#,##0.00' };

    ws['!ref'] = xlsx.utils.encode_range({
      s: { r: rng.s.r, c: rng.s.c },
      e: { r: nextRow, c: Math.max(rng.e.c, targetAmountCol) }
    });

    xlsx.utils.book_append_sheet(workbook2, ws, 'FY25 Central TLUMP');
  }

  // ===== TLUMP: Schools =====
  {
    const T = T_headers[0];
    const title = 'SAM Competitive Grants via Grant Tracking System';

    const aoa = [
      [title],
      [],
      T,
      ...rowsFrom(schoolDistricts, T),
    ];
    const ws = xlsx.utils.aoa_to_sheet(aoa);

    ws['A1'] = ws['A1'] || { t: 's', v: title };
    ws['A1'].s = { font: { name: 'Arial', sz: 16, bold: true } };
    ws['!merges'] = (ws['!merges'] || []).concat([{ s: { r: 0, c: 0 }, e: { r: 0, c: T.length - 1 } }]);

    // --- Threaded comments on A3 and C3 ---
    addThreadedComment(ws, 'A3', 'Text,maximum 50 characters');
    addThreadedComment(ws, 'C3', 'Integer, no decimal points');

    const amountCol = T.findIndex(h => String(h).toLowerCase() === 'amount');
    const targetAmountCol = amountCol >= 0 ? amountCol : T.length - 1;
    const arr = Array.isArray(schoolDistricts) ? schoolDistricts : Object.values(schoolDistricts);
    const total = Number(arr.at(-1)?.['Amount total']) || 0;

    const rng = xlsx.utils.decode_range(ws['!ref'] || 'A1:A1');
    const nextRow = rng.e.r + 1;

    const amountCell = xlsx.utils.encode_cell({ r: nextRow, c: targetAmountCol });
    ws[amountCell] = { t: 'n', v: total, z: '#,##0.00' };

    ws['!ref'] = xlsx.utils.encode_range({
      s: { r: rng.s.r, c: rng.s.c },
      e: { r: nextRow, c: Math.max(rng.e.c, targetAmountCol) }
    });

    xlsx.utils.book_append_sheet(workbook3, ws, 'FY25 Schools TLUMP');
  }

  // Append main sheets
  xlsx.utils.book_append_sheet(workbook, sheetA, 'Schools CSDs 1-32');
  xlsx.utils.book_append_sheet(workbook, sheetB, 'Central All Others');
  xlsx.utils.book_append_sheet(workbook, sheetC, 'Special CSDs 79 85 97');
  xlsx.utils.book_append_sheet(workbook, sheetD, 'Daily File_1');
  xlsx.utils.book_append_sheet(workbook, sheetE, 'Daily File Formatted');

  return { workbook, workbook2, workbook3 };
}

  // If you want to write files here, uncomment:
  // const date = today();
  // xlsx.writeFile(workbook,  `Daily File Report ${date}.xlsx`);
  // xlsx.writeFile(workbook2, `FY25 Central TLUMP ${date}.xlsx`);
  // xlsx.writeFile(workbook3, `FY25 Schools TLUMP ${date}.xlsx`);



