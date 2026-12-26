const PDFDocument = require('pdfkit');

const generatePrescriptionPDF = (prescription) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));

      // Header
      doc
        .fillColor('#0F766E')
        .fontSize(22)
        .font('Helvetica-Bold')
        .text('MediCare Hospital Management System', { align: 'left' });
      doc
        .fillColor('#475569')
        .fontSize(10)
        .font('Helvetica')
        .text('Digital Medical Prescription • Smart Healthcare Platform', { align: 'left' });

      doc.moveDown(0.5);
      doc.strokeColor('#0D9488').lineWidth(1.5).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
      doc.moveDown(1);

      // Prescription Metadata
      const rxDate = new Date(prescription.prescriptionDate || prescription.createdAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      doc.fillColor('#0F172A').fontSize(11).font('Helvetica-Bold').text(`Prescription ID: `, { continued: true }).font('Helvetica').text(`${prescription._id}`);
      doc.font('Helvetica-Bold').text(`Date: `, { continued: true }).font('Helvetica').text(rxDate);
      doc.moveDown(0.8);

      // Doctor & Patient Info Box
      const doctorName = prescription.doctor?.user?.name || 'Doctor';
      const doctorSpec = prescription.doctor?.specialization || 'General Medicine';
      const doctorQual = prescription.doctor?.qualifications || '';
      const patientName = prescription.patient?.user?.name || 'Patient';
      const patientGender = prescription.patient?.gender || 'N/A';
      const patientBlood = prescription.patient?.bloodGroup || 'Unknown';

      doc
        .rect(50, doc.y, 495, 70)
        .fillAndStroke('#F0FDFA', '#CCFBF1');

      const boxTop = doc.y + 10;
      doc.fillColor('#0F766E').fontSize(10).font('Helvetica-Bold').text('PRESCRIBING PHYSICIAN', 62, boxTop);
      doc.fillColor('#0F172A').fontSize(11).font('Helvetica-Bold').text(`Dr. ${doctorName}`, 62, boxTop + 15);
      doc.fillColor('#475569').fontSize(9.5).font('Helvetica').text(`${doctorSpec}${doctorQual ? ` (${doctorQual})` : ''}`, 62, boxTop + 31);

      doc.fillColor('#0F766E').fontSize(10).font('Helvetica-Bold').text('PATIENT DETAILS', 310, boxTop);
      doc.fillColor('#0F172A').fontSize(11).font('Helvetica-Bold').text(patientName, 310, boxTop + 15);
      doc.fillColor('#475569').fontSize(9.5).font('Helvetica').text(`Gender: ${patientGender}  |  Blood Group: ${patientBlood}`, 310, boxTop + 31);

      doc.y = boxTop + 72;
      doc.moveDown(0.8);

      // Diagnosis
      doc.fillColor('#0F766E').fontSize(11).font('Helvetica-Bold').text('DIAGNOSIS');
      doc.fillColor('#1E293B').fontSize(10.5).font('Helvetica').text(prescription.diagnosis || 'N/A');
      doc.moveDown(1);

      // Medicines Table Header
      doc.fillColor('#0F766E').fontSize(11).font('Helvetica-Bold').text('PRESCRIBED MEDICATIONS (Rx)');
      doc.moveDown(0.4);

      const tableTop = doc.y;
      doc.rect(50, tableTop, 495, 22).fill('#0F766E');
      doc.fillColor('#FFFFFF').fontSize(9.5).font('Helvetica-Bold');
      doc.text('#', 58, tableTop + 6, { width: 20 });
      doc.text('Medicine Name', 80, tableTop + 6, { width: 145 });
      doc.text('Dosage', 225, tableTop + 6, { width: 70 });
      doc.text('Frequency', 295, tableTop + 6, { width: 85 });
      doc.text('Duration', 380, tableTop + 6, { width: 70 });
      doc.text('Instructions', 450, tableTop + 6, { width: 90 });

      let rowY = tableTop + 26;
      (prescription.medicines || []).forEach((med, idx) => {
        if (rowY > 700) {
          doc.addPage();
          rowY = 50;
        }
        if (idx % 2 === 1) {
          doc.rect(50, rowY - 4, 495, 24).fill('#F8FAFC');
        }
        doc.fillColor('#0F172A').fontSize(9).font('Helvetica');
        doc.text(`${idx + 1}`, 58, rowY, { width: 20 });
        doc.font('Helvetica-Bold').text(med.name, 80, rowY, { width: 140 });
        doc.font('Helvetica').text(med.dosage, 225, rowY, { width: 65 });
        doc.text(med.frequency, 295, rowY, { width: 80 });
        doc.text(med.duration, 380, rowY, { width: 65 });
        doc.text(med.instructions || '-', 450, rowY, { width: 90 });
        rowY += 24;
      });

      doc.y = rowY + 14;

      if (prescription.generalInstructions) {
        doc.fillColor('#0F766E').fontSize(11).font('Helvetica-Bold').text('GENERAL INSTRUCTIONS');
        doc.fillColor('#334155').fontSize(10).font('Helvetica').text(prescription.generalInstructions);
        doc.moveDown(0.8);
      }

      if (prescription.followUpDate) {
        const followDate = new Date(prescription.followUpDate).toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
        doc.fillColor('#0F766E').fontSize(10).font('Helvetica-Bold').text(`Follow-up Date: `, { continued: true }).fillColor('#0F172A').font('Helvetica').text(followDate);
      }

      // Footer
      doc.moveDown(2);
      doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(50, 745).lineTo(545, 745).stroke();
      doc
        .fillColor('#64748B')
        .fontSize(8.5)
        .text('This is an electronically generated prescription from MediCare Hospital Management System.', 50, 755, {
          align: 'center',
        });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

const generateInvoicePDF = (invoice) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));

      // Header
      doc.fillColor('#0369A1').fontSize(22).font('Helvetica-Bold').text('MediCare HMS — TAX INVOICE');
      doc.fillColor('#475569').fontSize(10).font('Helvetica').text('Official Billing & Payment Receipt');
      doc.moveDown(0.5);
      doc.strokeColor('#0284C7').lineWidth(1.5).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
      doc.moveDown(1);

      const invDate = new Date(invoice.createdAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      doc.fillColor('#0F172A').fontSize(10.5).font('Helvetica-Bold').text('Invoice Number: ', { continued: true }).font('Helvetica').text(invoice.invoiceNumber);
      doc.font('Helvetica-Bold').text('Invoice Date: ', { continued: true }).font('Helvetica').text(invDate);
      doc.font('Helvetica-Bold').text('Payment Status: ', { continued: true }).fillColor(invoice.status === 'Paid' ? '#15803D' : '#B45309').text(invoice.status.toUpperCase());
      doc.moveDown(1);

      const patientName = invoice.patient?.user?.name || 'Patient';
      const patientEmail = invoice.patient?.user?.email || '';
      const doctorName = invoice.doctor?.user?.name || 'Doctor';
      const doctorSpec = invoice.doctor?.specialization || '';

      doc.rect(50, doc.y, 495, 65).fillAndStroke('#F0F9FF', '#BAE6FD');
      const boxY = doc.y + 10;
      doc.fillColor('#0369A1').fontSize(9.5).font('Helvetica-Bold').text('BILLED TO', 62, boxY);
      doc.fillColor('#0F172A').fontSize(11).font('Helvetica-Bold').text(patientName, 62, boxY + 14);
      doc.fillColor('#475569').fontSize(9).font('Helvetica').text(patientEmail, 62, boxY + 30);

      doc.fillColor('#0369A1').fontSize(9.5).font('Helvetica-Bold').text('CONSULTING DOCTOR', 310, boxY);
      doc.fillColor('#0F172A').fontSize(11).font('Helvetica-Bold').text(`Dr. ${doctorName}`, 310, boxY + 14);
      doc.fillColor('#475569').fontSize(9).font('Helvetica').text(doctorSpec, 310, boxY + 30);

      doc.y = boxY + 70;
      doc.moveDown(0.8);

      // Items table
      const tTop = doc.y;
      doc.rect(50, tTop, 495, 22).fill('#0369A1');
      doc.fillColor('#FFFFFF').fontSize(9.5).font('Helvetica-Bold');
      doc.text('Description', 60, tTop + 6, { width: 350 });
      doc.text('Amount (INR)', 420, tTop + 6, { width: 115, align: 'right' });

      let rY = tTop + 28;
      (invoice.items || []).forEach((item) => {
        doc.fillColor('#0F172A').fontSize(10).font('Helvetica');
        doc.text(item.description, 60, rY, { width: 350 });
        doc.text(`INR ${Number(item.amount).toFixed(2)}`, 420, rY, { width: 115, align: 'right' });
        rY += 22;
      });

      doc.strokeColor('#CBD5E1').lineWidth(1).moveTo(50, rY + 4).lineTo(545, rY + 4).stroke();
      rY += 14;

      doc.fillColor('#475569').fontSize(10).font('Helvetica').text('Subtotal:', 340, rY, { width: 80, align: 'right' });
      doc.fillColor('#0F172A').text(`INR ${Number(invoice.subtotal).toFixed(2)}`, 420, rY, { width: 115, align: 'right' });
      rY += 18;

      doc.fillColor('#475569').text('Tax:', 340, rY, { width: 80, align: 'right' });
      doc.fillColor('#0F172A').text(`INR ${Number(invoice.tax || 0).toFixed(2)}`, 420, rY, { width: 115, align: 'right' });
      rY += 20;

      doc.fillColor('#0369A1').fontSize(12).font('Helvetica-Bold').text('Total:', 340, rY, { width: 80, align: 'right' });
      doc.text(`INR ${Number(invoice.totalAmount).toFixed(2)}`, 420, rY, { width: 115, align: 'right' });

      doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(50, 745).lineTo(545, 745).stroke();
      doc.fillColor('#64748B').fontSize(8.5).text('Thank you for choosing MediCare Hospital Management System.', 50, 755, { align: 'center' });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = { generatePrescriptionPDF, generateInvoicePDF };
