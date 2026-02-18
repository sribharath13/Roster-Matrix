
import * as XLSX from 'xlsx';
import { RawRosterRow, RosterContext, ProcessedStaff } from '../types';
import { getMonthIndex, getDaysInMonth } from '../constants';

export const parseExcelFile = async (file: File): Promise<RawRosterRow[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json<RawRosterRow>(sheet);
        resolve(json);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsBinaryString(file);
  });
};

export const processRosterData = (data: RawRosterRow[], defaultYear: number): RosterContext => {
  if (data.length === 0) {
    throw new Error("No data found in file.");
  }

  // Use the month from the first valid row
  const firstValidRow = data.find(row => row["Select Month"]);
  const monthName = firstValidRow?.["Select Month"] || "January";
  const monthIndex = getMonthIndex(monthName);
  const daysInMonth = getDaysInMonth(defaultYear, monthIndex);

  const staff: ProcessedStaff[] = data.map((row, index) => {
    const shifts: Record<number, string> = {};
    const datesStr = row.Dates || "";
    
    // Parse pattern: "1 - AM;1 - PM;2 - AM;3 - PM"
    const entries = datesStr.split(';').filter(e => e.trim().length > 0);
    
    const dayMap: Record<number, Set<string>> = {};

    entries.forEach(entry => {
      const match = entry.match(/(\d+)\s*-\s*(AM|PM)/i);
      if (match) {
        const day = parseInt(match[1], 10);
        const shiftType = match[2].toUpperCase();
        
        if (day >= 1 && day <= daysInMonth) {
          if (!dayMap[day]) dayMap[day] = new Set();
          dayMap[day].add(shiftType);
        }
      }
    });

    // Determine shift string for each day
    Object.keys(dayMap).forEach(dayKey => {
      const day = parseInt(dayKey, 10);
      const types = dayMap[day];
      if (types.has('AM') && types.has('PM')) {
        shifts[day] = "AM/PM";
      } else if (types.has('AM')) {
        shifts[day] = "AM";
      } else if (types.has('PM')) {
        shifts[day] = "PM";
      }
    });

    return {
      sNo: index + 1,
      email: row.Email1 || "",
      contract: row["Contracted Hours"] || "",
      name: row.Name1 || "Unknown",
      shifts
    };
  });

  return {
    monthName,
    year: defaultYear,
    daysInMonth,
    staff
  };
};

export const exportToMatrix = (context: RosterContext) => {
  const monthIdx = getMonthIndex(context.monthName);
  
  // Create headers
  const headers = [
    "S.No",
    "Email",
    "Contract",
    "Name"
  ];

  // Add date columns
  for (let d = 1; d <= context.daysInMonth; d++) {
    const dayStr = String(d).padStart(2, '0');
    const monthStr = String(monthIdx + 1).padStart(2, '0');
    const dateObj = new Date(context.year, monthIdx, d);
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    headers.push(`${dayStr}/${monthStr}/${context.year} (${dayName})`);
  }

  // Create rows
  const rows = context.staff.map(person => {
    const rowData: (string | number)[] = [
      person.sNo,
      person.email,
      person.contract,
      person.name
    ];

    for (let d = 1; d <= context.daysInMonth; d++) {
      rowData.push(person.shifts[d] || "");
    }
    return rowData;
  });

  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  
  // Formatting: Bold headers and Freeze Panes
  worksheet['!cols'] = [
    { wch: 5 },  // S.No
    { wch: 25 }, // Email
    { wch: 10 }, // Contract
    { wch: 20 }, // Name
    ...Array(context.daysInMonth).fill({ wch: 15 }) // Date cols
  ];

  // Create workbook and download
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Matrix Roster");
  XLSX.writeFile(workbook, `Roster_Matrix_${context.monthName}_${context.year}.xlsx`);
};
