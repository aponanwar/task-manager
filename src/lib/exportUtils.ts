/**
 * Task Export & Printing Utilities (PDF & Document Formats)
 * ---------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই মডিউলে প্রতিটি টাস্ককে PDF ফরম্যাট (.pdf), মাইক্রোসফট ওয়ার্ড ডকুমেন্ট (.docx)
 * এবং সরাসরি প্রিন্ট (Print View) করার সমস্ত ফাংশনালিটি অন্তর্ভুক্ত রয়েছে।
 */

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  WidthType,
  BorderStyle,
  AlignmentType,
} from 'docx';
import { Task } from '@/types';

// স্ট্যাটাস ও প্রায়োরিটির বাংলা ও ইংরেজি লেবেল
const getStatusLabel = (status: string) => {
  switch (status) {
    case 'completed':
      return 'Completed (সম্পন্ন)';
    case 'in_progress':
      return 'In Progress (চলমান)';
    case 'pending':
    default:
      return 'Pending (অপেক্ষমান)';
  }
};

const getPriorityLabel = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'High (জরুরি)';
    case 'medium':
      return 'Medium (মাঝারি)';
    case 'low':
    default:
      return 'Low (সাধারণ)';
  }
};

// নিরাপদ ফাইলের নাম তৈরি
const sanitizeFilename = (text: string) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]/gi, '_')
    .slice(0, 30);
};

/**
 * ১. একক টাস্ক PDF ফরম্যাটে ডাউনলোড করা (jsPDF)
 * @param task টাস্ক অবজেক্ট
 */
export function exportTaskToPDF(task: Task) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // হেডার ব্যাকগ্রাউন্ড
  doc.setFillColor(79, 70, 100); // Indigo 600
  doc.rect(0, 0, 210, 28, 'F');

  // হেডার টাইটেল
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('TASK REPORT', 14, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleString()}`, 130, 18);

  // সাব-হেডার
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`Task #${task.id}: ${task.title}`, 14, 38);

  // মেটাডাটা টেবিল (jsPDF-AutoTable)
  autoTable(doc, {
    startY: 44,
    theme: 'grid',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [51, 65, 85],
      fontStyle: 'bold',
    },
    body: [
      ['Task ID', `#${task.id}`],
      ['Status', getStatusLabel(task.status)],
      ['Priority', getPriorityLabel(task.priority)],
      ['Due Date', task.due_date ? task.due_date : 'Not Assigned'],
      ['Created At', new Date(task.created_at).toLocaleString()],
      ['Last Updated', new Date(task.updated_at).toLocaleString()],
    ],
    styles: {
      cellPadding: 3.5,
      fontSize: 10,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 45, fillColor: [248, 250, 252] },
      1: { cellWidth: 135 },
    },
  });

  // বিবরণ সেকশন (Description)
  const finalY = (doc as any).lastAutoTable.finalY || 100;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('Description / বিবরণ:', 14, finalY + 12);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);

  const descriptionText = task.description || 'No description provided for this task.';
  const splitDescription = doc.splitTextToSize(descriptionText, 180);
  doc.text(splitDescription, 14, finalY + 20);

  // ফুটার
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Task Manager Application • Page ${i} of ${pageCount}`,
      105,
      288,
      { align: 'center' }
    );
  }

  const filename = `task_${task.id}_${sanitizeFilename(task.title)}.pdf`;
  doc.save(filename);
}

/**
 * ২. একক টাস্ক Word Document (.docx) ফরম্যাটে ডাউনলোড করা (docx library)
 * @param task টাস্ক অবজেক্ট
 */
export async function exportTaskToDOCX(task: Task) {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // ডকুমেন্ট হেডার
          new Paragraph({
            text: 'TASK REPORT',
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Generated On: ${new Date().toLocaleString()}`,
                italics: true,
                color: '666666',
                size: 20,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 },
          }),

          // টাস্ক শিরোনাম
          new Paragraph({
            text: `Task #${task.id}: ${task.title}`,
            heading: HeadingLevel.HEADING_2,
            spacing: { after: 200 },
          }),

          // মেটাডাটা টেবিল
          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 30, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ children: [new TextRun({ text: 'Task ID', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 70, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ text: `#${task.id}` })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: 'Status', bold: true })] })],
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: getStatusLabel(task.status) })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: 'Priority', bold: true })] })],
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: getPriorityLabel(task.priority) })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: 'Due Date', bold: true })] })],
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: task.due_date || 'Not Assigned' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: 'Created At', bold: true })] })],
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: new Date(task.created_at).toLocaleString() })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: 'Last Updated', bold: true })] })],
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: new Date(task.updated_at).toLocaleString() })],
                  }),
                ],
              }),
            ],
          }),

          // বিবরণ সেকশন
          new Paragraph({
            text: 'Description / বিবরণ:',
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 300, after: 120 },
          }),
          new Paragraph({
            text: task.description || 'No description provided for this task.',
            spacing: { after: 400 },
          }),
        ],
      },
    ],
  });

  // ব্লব তৈরি ও ডাউনলোড
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `task_${task.id}_${sanitizeFilename(task.title)}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * ৩. একক টাস্ক সরাসরি প্রিন্ট করা (Print Window / Native Print Dialog)
 * @param task টাস্ক অবজেক্ট
 */
export function printTask(task: Task) {
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  if (!printWindow) return;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="bn">
    <head>
      <meta charset="UTF-8">
      <title>Print Task #${task.id} - ${task.title}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          margin: 40px;
          color: #1e293b;
          background: #ffffff;
        }
        .header {
          border-bottom: 2px solid #4f46e5;
          padding-bottom: 12px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .header h1 {
          color: #4f46e5;
          margin: 0;
          font-size: 24px;
        }
        .date {
          font-size: 12px;
          color: #64748b;
        }
        .task-title {
          font-size: 20px;
          font-weight: bold;
          margin-bottom: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 24px;
        }
        th, td {
          border: 1px solid #cbd5e1;
          padding: 10px 14px;
          text-align: left;
          font-size: 14px;
        }
        th {
          background-color: #f8fafc;
          width: 30%;
          font-weight: 600;
        }
        .description-box {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 16px;
          margin-top: 12px;
          font-size: 14px;
          line-height: 1.6;
          white-space: pre-line;
        }
        .footer {
          margin-top: 40px;
          border-top: 1px solid #e2e8f0;
          padding-top: 12px;
          text-align: center;
          font-size: 11px;
          color: #94a3b8;
        }
        @media print {
          body { margin: 20px; }
          button { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Task Manager Report</h1>
        <div class="date">Printed: ${new Date().toLocaleString()}</div>
      </div>

      <div class="task-title">Task #${task.id}: ${task.title}</div>

      <table>
        <tr>
          <th>Task ID</th>
          <td>#${task.id}</td>
        </tr>
        <tr>
          <th>Status</th>
          <td>${getStatusLabel(task.status)}</td>
        </tr>
        <tr>
          <th>Priority</th>
          <td>${getPriorityLabel(task.priority)}</td>
        </tr>
        <tr>
          <th>Due Date</th>
          <td>${task.due_date || 'Not Assigned'}</td>
        </tr>
        <tr>
          <th>Created At</th>
          <td>${new Date(task.created_at).toLocaleString()}</td>
        </tr>
        <tr>
          <th>Last Updated</th>
          <td>${new Date(task.updated_at).toLocaleString()}</td>
        </tr>
      </table>

      <h3>Description / বিবরণ:</h3>
      <div class="description-box">
        ${task.description ? task.description.replace(/</g, '&lt;').replace(/>/g, '&gt;') : '<em>No description provided.</em>'}
      </div>

      <div class="footer">
        Task Manager Application • Developed with Next.js & Raw PostgreSQL
      </div>

      <script>
        window.onload = function() {
          window.print();
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
}

/**
 * ৪. একাধিক/সকল টাস্কের সারাংশ PDF ডাউনলোড করা (Bulk PDF)
 * @param tasks টাস্ক লিস্ট
 */
export function exportAllTasksToPDF(tasks: Task[]) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  // হেডার
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, 297, 24, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('ALL TASKS SUMMARY REPORT', 14, 16);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Tasks: ${tasks.length} | Date: ${new Date().toLocaleDateString()}`, 200, 16);

  // টেবিল ডাটা
  const tableData = tasks.map((t) => [
    `#${t.id}`,
    t.title,
    getStatusLabel(t.status),
    getPriorityLabel(t.priority),
    t.due_date || '-',
    new Date(t.created_at).toLocaleDateString(),
  ]);

  autoTable(doc, {
    startY: 32,
    head: [['ID', 'Title', 'Status', 'Priority', 'Due Date', 'Created']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [51, 65, 85],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
  });

  doc.save(`all_tasks_report_${new Date().toISOString().slice(0, 10)}.pdf`);
}
