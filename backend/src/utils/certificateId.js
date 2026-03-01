import { v4 as uuidv4 } from "uuid";

export const generateCertificateId = () => {
  const token = uuidv4().replace(/-/g, "").slice(0, 16).toUpperCase();
  return `CERT-${token}`;
};

