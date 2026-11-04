const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

class InvoiceService {
  /**
   * Generates a GST-compliant invoice PDF using pdfkit
   */
  static async generateInvoicePDF({ payment, therapist, client, itemDescription = 'Clinical Psychology Consultation' }) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        const invoiceDir = path.join(__dirname, '../../uploads/invoices');
        if (!fs.existsSync(invoiceDir)) {
          fs.mkdirSync(invoiceDir, { recursive: true });
        }

        const invoiceNumber = payment.invoice_number || `INV-${Date.now().toString().slice(-6)}`;
        const filePath = path.join(invoiceDir, `${invoiceNumber}.pdf`);
        const writeStream = fs.createWriteStream(filePath);
        doc.pipe(writeStream);

        // Header / Branding
        doc
          .fillColor('#0f766e')
          .fontSize(22)
          .text('UNFAZED PRACTICE INVOICE', 50, 50, { bold: true })
          .fillColor('#64748b')
          .fontSize(10)
          .text('Tax Invoice / Healthcare Services Receipt', 50, 78);

        doc
          .fillColor('#0f172a')
          .fontSize(10)
          .text(`Invoice No: ${invoiceNumber}`, 380, 50, { align: 'right' })
          .text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 380, 65, { align: 'right' })
          .text(`Status: PAID`, 380, 80, { align: 'right' });

        doc.moveTo(50, 105).lineTo(545, 105).strokeColor('#e2e8f0').stroke();

        // Clinician & Client Info Columns
        doc
          .fontSize(11)
          .fillColor('#0f766e')
          .text('SERVICE PROVIDER (THERAPIST)', 50, 120)
          .fillColor('#1e293b')
          .fontSize(10)
          .text(therapist.name || 'Practicing Clinical Psychologist', 50, 138)
          .text(therapist.credentials || 'Licensed Psychologist, RCI Reg.', 50, 153)
          .text(therapist.clinic_address || 'Online Consultation Practice', 50, 168)
          .text(`Email: ${therapist.email}`, 50, 183)
          .text(`SAC Code: 999312 (Mental Health Services)`, 50, 198);

        doc
          .fontSize(11)
          .fillColor('#0f766e')
          .text('BILLED TO (CLIENT)', 340, 120)
          .fillColor('#1e293b')
          .fontSize(10)
          .text(client.name || 'Client', 340, 138)
          .text(`Email: ${client.email}`, 340, 153)
          .text(`Phone: ${client.phone || 'N/A'}`, 340, 168)
          .text('Place of Supply: India', 340, 183);

        doc.moveTo(50, 225).lineTo(545, 225).strokeColor('#e2e8f0').stroke();

        // Table Header
        const tableTop = 240;
        doc
          .rect(50, tableTop, 495, 25)
          .fill('#f8fafc');

        doc
          .fillColor('#334155')
          .fontSize(10)
          .text('Description', 60, tableTop + 7)
          .text('Qty', 290, tableTop + 7)
          .text('Rate', 350, tableTop + 7)
          .text('Amount (INR)', 450, tableTop + 7, { align: 'right' });

        // Calculation
        const totalAmount = payment.amount || 1500;
        // Assume price inclusive of 18% GST (CGST 9% + SGST 9%)
        const taxableValue = Math.round((totalAmount / 1.18) * 100) / 100;
        const totalGst = Math.round((totalAmount - taxableValue) * 100) / 100;
        const cgst = Math.round((totalGst / 2) * 100) / 100;
        const sgst = Math.round((totalGst / 2) * 100) / 100;

        // Line Item
        const itemY = tableTop + 35;
        doc
          .fillColor('#0f172a')
          .fontSize(9)
          .text(itemDescription, 60, itemY)
          .text('1', 295, itemY)
          .text(`₹${taxableValue.toFixed(2)}`, 350, itemY)
          .text(`₹${taxableValue.toFixed(2)}`, 450, itemY, { align: 'right' });

        doc.moveTo(50, itemY + 25).lineTo(545, itemY + 25).strokeColor('#e2e8f0').stroke();

        // Subtotals & Tax Breakdown
        let totalsY = itemY + 40;
        doc
          .fontSize(9)
          .fillColor('#64748b')
          .text('Taxable Value:', 350, totalsY)
          .text(`₹${taxableValue.toFixed(2)}`, 450, totalsY, { align: 'right' });

        totalsY += 18;
        doc
          .text('CGST (9%):', 350, totalsY)
          .text(`₹${cgst.toFixed(2)}`, 450, totalsY, { align: 'right' });

        totalsY += 18;
        doc
          .text('SGST (9%):', 350, totalsY)
          .text(`₹${sgst.toFixed(2)}`, 450, totalsY, { align: 'right' });

        totalsY += 22;
        doc
          .rect(340, totalsY - 5, 205, 28)
          .fill('#f0fdf4');

        doc
          .fontSize(11)
          .fillColor('#166534')
          .text('Total Paid:', 350, totalsY + 3, { bold: true })
          .text(`₹${totalAmount.toFixed(2)}`, 450, totalsY + 3, { align: 'right', bold: true });

        // Payment Info
        const footerY = 480;
        doc
          .fillColor('#0f766e')
          .fontSize(10)
          .text('Payment Verification Details', 50, footerY)
          .fillColor('#475569')
          .fontSize(9)
          .text(`Razorpay Transaction ID: ${payment.gateway_transaction_id || 'rzp_test_sim_' + payment._id}`, 50, footerY + 16)
          .text(`Order ID: ${payment.gateway_order_id || 'order_' + payment._id}`, 50, footerY + 30)
          .text(`Payment Gateway Status: Success`, 50, footerY + 44);

        // Compliance Footer
        doc
          .fillColor('#94a3b8')
          .fontSize(8)
          .text(
            'This is a computer-generated tax invoice generated via Unfazed Healthcare SaaS Platform. For questions or refunds, please reach out to your consulting therapist.',
            50,
            680,
            { align: 'center', width: 495 }
          );

        doc.end();

        writeStream.on('finish', () => {
          resolve({
            filePath,
            relativeUrl: `/invoices/${invoiceNumber}.pdf`,
            invoiceNumber,
          });
        });

        writeStream.on('error', (err) => {
          reject(err);
        });
      } catch (err) {
        reject(err);
      }
    });
  }
}

module.exports = InvoiceService;
