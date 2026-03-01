const toCSV = (rows, headers) => {
  const head = headers.join(",");
  const body = rows
    .map((row) =>
      headers
        .map((h) => `"${String(row[h] ?? "").replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");
  return `${head}\n${body}`;
};

export const certificatesToCSV = (certs) =>
  toCSV(certs, [
    "certificateId",
    "studentName",
    "usn",
    "course",
    "eventName",
    "certificateType",
    "issuedDate",
    "status"
  ]);

export const verificationLogsToCSV = (logs) => toCSV(logs, ["certificateId", "verifiedAt", "ipAddress"]);
