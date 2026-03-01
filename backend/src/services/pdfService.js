import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";

const templates = {
  "emerald-gold": {
    accent: "#047857",
    borderOuter: "#B45309",
    borderInner: "#047857",
    metal: "#D4AF37",
    body: "#14532D"
  },
  "royal-blue-silver": {
    accent: "#1D4ED8",
    borderOuter: "#64748B",
    borderInner: "#1E3A8A",
    metal: "#94A3B8",
    body: "#1E3A8A"
  },
  "maroon-gold": {
    accent: "#7F1D1D",
    borderOuter: "#92400E",
    borderInner: "#7F1D1D",
    metal: "#C08A2E",
    body: "#7F1D1D"
  }
};

const themeAliases = {
  "modern-teal": "emerald-gold",
  "minimal-blue": "royal-blue-silver",
  "classic-gold": "maroon-gold",
  "executive-slate": "royal-blue-silver",
  "event-participation": "emerald-gold",
  internship: "royal-blue-silver",
  workshop: "maroon-gold",
  achievement: "royal-blue-silver"
};

const resolveTheme = (templateUsed, certificateType) => {
  const resolved = templates[templateUsed] ? templateUsed : themeAliases[templateUsed] || themeAliases[certificateType] || "emerald-gold";
  return templates[resolved];
};

const fitText = (doc, text, opts) => {
  const { maxSize, minSize, width, maxHeight, font, x, y, color = "#111827", align = "center" } = opts;
  let size = maxSize;
  while (size > minSize) {
    doc.font(font).fontSize(size);
    const h = doc.heightOfString(text, { width, align });
    if (h <= maxHeight) break;
    size -= 1;
  }
  doc.fillColor(color).font(font).fontSize(size).text(text, x, y, { width, align });
};

const drawBackgroundPattern = (doc) => {
  doc.save();
  doc.opacity(0.06).lineWidth(0.6).strokeColor("#64748B");
  for (let x = -120; x < 940; x += 22) {
    doc.moveTo(x, 0).lineTo(x + 240, 595).stroke();
  }
  doc.restore();
};

const drawDecorativeCorners = (doc, theme) => {
  const corners = [
    { x: 30, y: 30, dx: 36, dy: 0, ex: 0, ey: 36 },
    { x: 812, y: 30, dx: -36, dy: 0, ex: 0, ey: 36 },
    { x: 30, y: 565, dx: 36, dy: 0, ex: 0, ey: -36 },
    { x: 812, y: 565, dx: -36, dy: 0, ex: 0, ey: -36 }
  ];
  corners.forEach((c) => {
    doc.lineWidth(2).strokeColor(theme.metal).moveTo(c.x, c.y).lineTo(c.x + c.dx, c.y + c.dy).stroke();
    doc.lineWidth(2).strokeColor(theme.metal).moveTo(c.x, c.y).lineTo(c.x + c.ex, c.y + c.ey).stroke();
  });
};

const drawFrame = (doc, theme) => {
  doc.lineWidth(5).strokeColor(theme.borderOuter).rect(20, 20, 802, 555).stroke();
  doc.lineWidth(1.8).strokeColor(theme.borderInner).rect(32, 32, 778, 531).stroke();
  drawDecorativeCorners(doc, theme);
};

const drawLogoAndHeader = (doc, theme) => {
  const logoPath = path.resolve("assets/college-logo.png");
  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, 70, 56, { fit: [86, 86], align: "left" });
  }

  doc
    .fillColor(theme.accent)
    .font("Times-Bold")
    .fontSize(34)
    .text("Srinivas Institute of Technology", 130, 64, { width: 560, align: "center" });
  doc
    .fillColor("#1F2937")
    .font("Helvetica")
    .fontSize(13)
    .text("Center for Academic Excellence and Professional Achievement", 130, 104, { width: 560, align: "center" });
  doc
    .moveTo(66, 140)
    .lineTo(775, 140)
    .lineWidth(1)
    .strokeColor(theme.borderInner)
    .stroke();
};

export const generateCertificatePdf = async ({
  certificate,
  qrDataUrl,
  fileNameOverride,
  outputDir = path.resolve("uploads")
}) => {
  const theme = resolveTheme(certificate.templateUsed, certificate.certificateType);
  const fileName = fileNameOverride || `${certificate.certificateId}.pdf`;
  const filePath = path.join(outputDir, fileName);

  await fs.promises.mkdir(outputDir, { recursive: true });

  await new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 0 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    drawBackgroundPattern(doc);
    drawFrame(doc, theme);
    drawLogoAndHeader(doc, theme);

    doc.fillColor("#6B7280").font("Times-Bold").fontSize(74).opacity(0.08).text("SIT OFFICIAL", 210, 256, { angle: -18 });
    doc.opacity(1);

    fitText(doc, "Certificate of Participation", {
      maxSize: 44,
      minSize: 30,
      width: 660,
      maxHeight: 52,
      font: "Times-Bold",
      x: 90,
      y: 162,
      color: theme.metal
    });

    doc.fillColor("#111827").font("Helvetica").fontSize(18).text("This certifies that", 90, 232, { width: 660, align: "center" });
    fitText(doc, certificate.studentName, {
      maxSize: 42,
      minSize: 28,
      width: 660,
      maxHeight: 56,
      font: "Times-Bold",
      x: 90,
      y: 268,
      color: theme.body
    });
    doc
      .moveTo(230, 318)
      .lineTo(610, 318)
      .lineWidth(1)
      .strokeColor("#A8A29E")
      .stroke();

    fitText(
      doc,
      `has successfully completed ${certificate.course} for ${certificate.eventName} on ${new Date(
        certificate.eventDate
      ).toDateString()}.`,
      {
        maxSize: 15,
        minSize: 11,
        width: 600,
        maxHeight: 50,
        font: "Helvetica",
        x: 120,
        y: 344,
        color: "#1F2937"
      }
    );

    doc.font("Helvetica").fontSize(12).fillColor("#374151").text(`Certificate ID: ${certificate.certificateId}`, 90, 430);
    doc.text(`Issued Date: ${new Date(certificate.issuedDate).toDateString()}`, 90, 450);
    doc.text(`Certificate Type: ${certificate.certificateType}`, 90, 470);

    if (certificate.signaturePath && fs.existsSync(certificate.signaturePath)) {
      doc.image(certificate.signaturePath, 90, 495, { fit: [170, 55] });
    }
    doc
      .moveTo(90, 522)
      .lineTo(280, 522)
      .lineWidth(0.8)
      .strokeColor("#6B7280")
      .stroke();
    doc.font("Helvetica").fontSize(10).fillColor("#374151").text("Authorized Signatory", 94, 530, {
      lineBreak: false
    });

    const qrImage = qrDataUrl.replace(/^data:image\/png;base64,/, "");
    doc.image(Buffer.from(qrImage, "base64"), 655, 405, { fit: [122, 122] });
    doc.font("Helvetica-Bold").fontSize(10).fillColor(theme.accent).text("Scan to Verify", 684, 533, {
      lineBreak: false
    });

    doc.font("Helvetica").fontSize(10).fillColor("#6B7280").text("Issued by Examination Cell, Srinivas Institute of Technology", 120, 536, {
      width: 560,
      align: "center",
      lineBreak: false
    });
    doc.end();

    stream.on("finish", resolve);
    stream.on("error", reject);
  });

  return `/uploads/${fileName}`;
};
