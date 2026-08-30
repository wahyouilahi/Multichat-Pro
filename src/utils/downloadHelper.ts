export const downloadFileBlob = (fileName: string, fileType?: string, customContent?: string) => {
  let mimeType = 'text/plain';
  let content = customContent || `Document: ${fileName}\nSource: MultiChat Pro\nTimestamp: ${new Date().toLocaleString()}\nVerified Status: Active\nContact: app.creator.id@gmail.com\n\n--- DOKUMEN SISTEM MULTICHAT PRO ---\nDokumen ini diekspor secara aman dari platform MultiChat Pro terpadu.\n`;

  if (fileName.toLowerCase().endsWith('.pdf') || fileType?.toLowerCase().includes('pdf')) {
    mimeType = 'application/pdf';
    content = customContent || `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Contents 4 0 R>>endobj\n4 0 obj<</Length 140>>stream\nBT /F1 16 Tf 50 720 Td (${fileName}) Tj 0 -24 Td (MultiChat Pro Enterprise Document Archive) Tj 0 -20 Td (Copyright: app.creator.id@gmail.com) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000056 00000 n \n0000000111 00000 n \n0000000212 00000 n \ntrailer<</Size 5/Root 1 0 R>>\nstartxref\n410\n%%EOF`;
  } else if (fileName.toLowerCase().endsWith('.csv') || fileType?.toLowerCase().includes('csv')) {
    mimeType = 'text/csv';
    content = customContent || `Timestamp,Device_ID,Channel,Status,Telemetry_Value,Operator\n${new Date().toISOString()},NODE_BERAU_01,Telegram,NORMAL,145.2,Wahyu Ilahi\n${new Date().toISOString()},SOLAR_MPPT_T3,WhatsApp 2,CHARGING,78.4,Andi Tech\n`;
  } else if (fileName.toLowerCase().endsWith('.xlsx') || fileName.toLowerCase().endsWith('.xls')) {
    mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  } else if (fileName.toLowerCase().endsWith('.json')) {
    mimeType = 'application/json';
  }

  const blob = new Blob([content], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};
