import QRCode from "qrcode";

export const generateQRCodeDataURL = async (verificationUrl) => {
  return QRCode.toDataURL(verificationUrl, { errorCorrectionLevel: "H", margin: 1, width: 180 });
};

