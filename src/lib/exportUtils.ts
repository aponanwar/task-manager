/**
 * Task Export & Printing Utilities (PDF & Document Formats - MongoDB Edition)
 * ---------------------------------------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই মডিউলে প্রতিটি টাস্ককে PDF ফরম্যাট (.pdf), মাইক্রোসফট ওয়ার্ড ডকুমেন্ট (.docx)
 * এবং সরাসরি প্রিন্ট (Print View) করার সমস্ত ফাংশনালিটি অন্তর্ভুক্ত রয়েছে।
 * এতে আপলোডারের নাম ও ট্রেস, মাল্টি-অ্যাসাইনি তালিকা এবং ট্যাগস অন্তর্ভুক্ত।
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
  AlignmentType,
} from 'docx';
import { Task } from '@/types';

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'completed':
      return 'Completed (সম্পন্ন)';
    case 'in_review':
      return 'In Review (পর্যালোচনাধীন)';
    case 'in_progress':
      return 'In Progress (চলমান)';
    case 'pending':
    default:
      return 'Pending (অপেক্ষমান)';
  }
};

const getPriorityLabel = (priority: string) => {
  switch (priority) {
    case 'urgent':
      return 'Urgent (জরুরি)';
    case 'high':
      return 'High (উচ্চ)';
    case 'medium':
      return 'Medium (মাঝারি)';
    case 'low':
    default:
      return 'Low (সাধারণ)';
  }
};

const sanitizeFilename = (text: string) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]/gi, '_')
    .slice(0, 30);
};

/**
 * ১. একক টাস্ক PDF ফরম্যাটে ডাউনলোড করা (jsPDF)
 */
export function exportTaskToPDF(task: Task) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // হেডার ব্যাকগ্রাউন্ড
  doc.setFillColor(79, 70, 229); // Indigo 600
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
  const taskId = task._id || task.id || 'N/A';
  doc.text(`Task #${taskId.toString().slice(-6)}: ${task.title}`, 14, 38);

  // অ্যাসাইনিদের নাম তালিকা
  const assigneesText =
    task.assignees && task.assignees.length > 0
      ? task.assignees.map((a) => `${a.name} (${a.email})`).join(', ')
      : 'Unassigned';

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
      ['Task ID', `#${taskId}`],
      ['Uploaded By', `${task.uploaderName} (${task.uploaderEmail})`],
      ['Status', getStatusLabel(task.status)],
      ['Priority', getPriorityLabel(task.priority)],
      ['Metro Station', task.station || 'Not Specified'],
      ['Due Date', task.dueDate ? task.dueDate : 'Not Assigned'],
      ['Assignees', assigneesText],
      ['Attached Image', task.imageUrl ? task.imageUrl : 'None'],
      ['Tags', task.tags && task.tags.length > 0 ? task.tags.join(', ') : 'None'],
      ['Created At', new Date(task.createdAt).toLocaleString()],
      ['Last Updated', new Date(task.updatedAt).toLocaleString()],
    ],
    styles: {
      cellPadding: 3.5,
      fontSize: 9.5,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 45, fillColor: [248, 250, 252] },
      1: { cellWidth: 135 },
    },
  });

  // বিবরণ সেকশন (Description)
  const finalY = (doc as any).lastAutoTable.finalY || 110;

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
      `Task Manager Collaboration Platform • Page ${i} of ${pageCount}`,
      105,
      288,
      { align: 'center' }
    );
  }

  const filename = `task_${taskId.toString().slice(-6)}_${sanitizeFilename(task.title)}.pdf`;
  doc.save(filename);
}

/**
 * ২. একক টাস্ক Word Document (.docx) ফরম্যাটে ডাউনলোড করা (docx library)
 */
export async function exportTaskToDOCX(task: Task) {
  const taskId = task._id || task.id || 'N/A';
  const assigneesText =
    task.assignees && task.assignees.length > 0
      ? task.assignees.map((a) => `${a.name} (${a.email})`).join(', ')
      : 'Unassigned';

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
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

          new Paragraph({
            text: `Task: ${task.title}`,
            heading: HeadingLevel.HEADING_2,
            spacing: { after: 200 },
          }),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 30, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ children: [new TextRun({ text: 'Task ID', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 70, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ text: `#${taskId}` })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: 'Uploaded By', bold: true })] })],
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: `${task.uploaderName} (${task.uploaderEmail})` })],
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
                    children: [new Paragraph({ children: [new TextRun({ text: 'Metro Station', bold: true })] })],
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: task.station || 'Not Specified' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: 'Assignees', bold: true })] })],
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: assigneesText })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: 'Due Date', bold: true })] })],
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: task.dueDate || 'Not Assigned' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    children: [new Paragraph({ children: [new TextRun({ text: 'Created At', bold: true })] })],
                  }),
                  new TableCell({
                    children: [new Paragraph({ text: new Date(task.createdAt).toLocaleString() })],
                  }),
                ],
              }),
            ],
          }),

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

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `task_${taskId.toString().slice(-6)}_${sanitizeFilename(task.title)}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * ৩. একক টাস্ক সরাসরি প্রিন্ট করা (Print Window)
 */
export function printTask(task: Task) {
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  if (!printWindow) return;

  const taskId = task._id || task.id || 'N/A';
  const assigneesText =
    task.assignees && task.assignees.length > 0
      ? task.assignees.map((a) => `${a.name} (${a.email})`).join(', ')
      : 'Unassigned';

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="bn">
    <head>
      <meta charset="UTF-8">
      <title>Print Task #${taskId.toString().slice(-6)} - ${task.title}</title>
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
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Task Manager Report</h1>
        <div class="date">Printed: ${new Date().toLocaleString()}</div>
      </div>

      <div class="task-title">Task #${taskId.toString().slice(-6)}: ${task.title}</div>

      <table>
        <tr>
          <th>Task ID</th>
          <td>#${taskId}</td>
        </tr>
        <tr>
          <th>Uploaded By</th>
          <td>${task.uploaderName} (${task.uploaderEmail})</td>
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
          <th>Metro Station</th>
          <td>${task.station || 'Not Specified'}</td>
        </tr>
        <tr>
          <th>Assignees</th>
          <td>${assigneesText}</td>
        </tr>
        <tr>
          <th>Due Date</th>
          <td>${task.dueDate || 'Not Assigned'}</td>
        </tr>
        ${task.imageUrl ? `
        <tr>
          <th>Attached Image</th>
          <td><img src="${task.imageUrl}" alt="Task image" style="max-height: 180px; max-width: 100%; border-radius: 8px; margin-top: 6px; border: 1px solid #e2e8f0;" /></td>
        </tr>` : ''}
        <tr>
          <th>Created At</th>
          <td>${new Date(task.createdAt).toLocaleString()}</td>
        </tr>
      </table>

      <h3>Description / বিবরণ:</h3>
      <div class="description-box">
        ${task.description ? task.description.replace(/</g, '&lt;').replace(/>/g, '&gt;') : '<em>No description provided.</em>'}
      </div>

      <div class="footer">
        Task Manager Collaboration Platform • Powered by MongoDB Atlas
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
 * ৪. একাধিক/সকল টাস্কের সারাংশ PDF ডাউনলোড
 */
export function exportAllTasksToPDF(tasks: Task[]) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, 297, 24, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('COMMUNITY TASKS SUMMARY REPORT', 14, 16);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total: ${tasks.length} | Date: ${new Date().toLocaleDateString()}`, 210, 16);

  const tableData = tasks.map((t) => [
    `#${(t._id || t.id || '').toString().slice(-6)}`,
    t.title,
    t.uploaderName,
    t.assignees && t.assignees.length > 0 ? t.assignees.map((a) => a.name).join(', ') : 'None',
    getStatusLabel(t.status).split(' ')[0],
    getPriorityLabel(t.priority).split(' ')[0],
    t.dueDate || '-',
  ]);

  autoTable(doc, {
    startY: 32,
    head: [['ID', 'Title', 'Uploader', 'Assignees', 'Status', 'Priority', 'Due Date']],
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
