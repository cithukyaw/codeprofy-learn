import { AdmissionStatus } from "@/generated/prisma/enums";
import { APP_NAME, STUDENT_PATH, WEEKDAYS, ADMISSION_STATUS } from "@/lib/constants";
import { formatDate, formatTimeRange, formatPrice, getEffectiveClassPrice } from "@/lib/formatter.utils";
import { getClassType } from "@/lib/utils";

type AdmissionRecord = {
  id: number;
  code: string;
  status: AdmissionStatus;
  remarks: string | null;
  paymentRequest: boolean;
  registeredAt: Date;
  student: {
    id: number;
    code: string;
    name: string | null;
    email: string | null;
    phone: string | null;
  };
  class: {
    id: number;
    code: string;
    name: string;
    type: string;
    startDate: Date | null;
    endDate: Date | null;
    weekdays: number[];
    timeStart: Date | null;
    timeEnd: Date | null;
    price: bigint;
    discountPrice: bigint | null;
    course: {
      title: string;
      description: string | null;
      duration: string | null;
    };
  };
};

function formatWeekdays(days: number[]): string {
  if (!days.length) return "To be announced";
  return days
    .map((d) => WEEKDAYS.find((w) => w.value === d)?.label ?? "")
    .filter(Boolean)
    .join(", ");
}

function statusLabel(status: AdmissionStatus): string {
  switch (status) {
    case ADMISSION_STATUS.APPROVED:
      return "Approved";
    case ADMISSION_STATUS.CANCELLED:
      return "Cancelled";
    case ADMISSION_STATUS.PENDING:
      return "Pending";
    default:
      return status;
  }
}

function statusColor(status: AdmissionStatus): string {
  switch (status) {
    case ADMISSION_STATUS.APPROVED:
      return "#16a34a";
    case ADMISSION_STATUS.CANCELLED:
      return "#dc2626";
    case ADMISSION_STATUS.PENDING:
      return "#d97706";
    default:
      return "#6b7280";
  }
}

function dashboardLink(baseUrl: string, label: string): string {
  const href = `${baseUrl}/${STUDENT_PATH}dashboard`;
  return `<a href="${href}" style="display:inline-block;padding:12px 24px;background-color:#0f172a;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;border-radius:8px;">${label}</a>`;
}

function wrap(subject: string, body: string): { subject: string; html: string } {
  return {
    subject,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
          <tr>
            <td style="background-color:#0f172a;padding:18px 32px 14px;text-align:center">
              <img src="https://learn.codeprofy.com/logo.png" alt="${APP_NAME}" style="height:50px;width:auto;" />
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${body}
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;padding:16px 32px;border-top:1px solid #e2e8f0;">
              <p style="margin:0;font-size:12px;color:#94a3b8;text-align:center;">This is an automated notification from ${APP_NAME}. Please do not reply to this email.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  };
}

const infoRow = (dt: string, dd: string) =>
  `<tr><td style="padding:8px 0;font-size:13px;color:#64748b;width:140px;vertical-align:top;">${dt}</td><td style="padding:8px 0;font-size:14px;color:#0f172a;font-weight:500;">${dd}</td></tr>`;

export function buildAdmissionStatusChangeMail(admission: AdmissionRecord, baseUrl: string | null): { subject: string; html: string } {
  const { student, class: cls } = admission;
  const courseTitle = cls.course.title;
  const label = statusLabel(admission.status);
  const color = statusColor(admission.status);

  const body = `
    <h2 style="margin:0 0 4px;font-size:22px;font-weight:700;color:#0f172a;">Admission Status Update</h2>
    <p style="margin:0 0 24px;font-size:14px;color:#64748b;">Hello ${student.name ?? "Student"}, your admission status has been updated.</p>

    <div style="margin-bottom:24px;padding:12px 16px;border-radius:8px;background-color:${color}10;border-left:4px solid ${color};">
      <span style="font-size:16px;font-weight:700;color:${color};">${label}</span>
    </div>

    <h3 style="margin:0 0 12px;font-size:16px;font-weight:700;color:#0f172a;">Admission Details</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      ${infoRow("Admission Code", admission.code)}
      ${infoRow("Student ID", student.code)}
      ${infoRow("Student Name", student.name ?? "-")}
      ${infoRow("Email", student.email ?? "-")}
      ${infoRow("Phone", student.phone ?? "-")}
      ${infoRow("Registered", formatDate(admission.registeredAt))}
    </table>

    <h3 style="margin:0 0 12px;font-size:16px;font-weight:700;color:#0f172a;">Course Information</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      ${infoRow("Course", courseTitle)}
      ${cls.course.description ? infoRow("Description", cls.course.description.length > 120 ? cls.course.description.slice(0, 120) + "..." : cls.course.description) : ""}
      ${cls.course.duration ? infoRow("Duration", cls.course.duration) : ""}
    </table>

    <h3 style="margin:0 0 12px;font-size:16px;font-weight:700;color:#0f172a;">Class Information</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      ${infoRow("Class Name", cls.name)}
      ${infoRow("Class Code", cls.code)}
      ${infoRow("Type", getClassType(cls.type))}
      ${infoRow("Price", formatPrice(getEffectiveClassPrice(cls.price, cls.discountPrice)))}
      ${infoRow("Start Date", cls.startDate ? formatDate(cls.startDate) : "To be announced")}
      ${infoRow("Schedule", `${formatWeekdays(cls.weekdays)} | ${formatTimeRange(cls.timeStart, cls.timeEnd)}`)}
    </table>

    ${admission.remarks ? `
    <h3 style="margin:0 0 12px;font-size:16px;font-weight:700;color:#0f172a;">Remarks from Admin</h3>
    <div style="margin-bottom:24px;padding:12px 16px;border-radius:8px;background-color:#f8fafc;border:1px solid #e2e8f0;">
      <p style="margin:0;font-size:14px;color:#334155;white-space:pre-wrap;">${admission.remarks}</p>
    </div>
    ` : ""}

    ${admission.status === ADMISSION_STATUS.CANCELLED ? `
    <p style="margin:0;font-size:14px;color:#64748b;">If you have any questions, please contact our support team.</p>
    ` : ""}

    ${admission.status === ADMISSION_STATUS.APPROVED ? `
    <p style="margin:0;font-size:14px;color:#64748b;">Please check your dashboard for further instructions regarding your class schedule and materials.</p>
    ` : ""}

    ${baseUrl ? `<div style="text-align:center;margin-top:24px;">${dashboardLink(baseUrl, "Go to Dashboard")}</div>` : ""}
  `;

  return wrap(
    `Admission ${label} - ${courseTitle} | ${student.name ?? "Student"}`,
    body
  );
}

export function buildPaymentRequestMail(admission: AdmissionRecord, baseUrl: string | null): { subject: string; html: string } {
  const { student, class: cls } = admission;
  const courseTitle = cls.course.title;
  const amount = getEffectiveClassPrice(cls.price, cls.discountPrice);

  const body = `
    <h2 style="margin:0 0 4px;font-size:22px;font-weight:700;color:#0f172a;">Payment Required</h2>
    <p style="margin:0 0 24px;font-size:14px;color:#64748b;">Hello ${student.name ?? "Student"}, a payment has been requested for your admission.</p>

    <div style="margin-bottom:24px;padding:16px;border-radius:8px;background-color:#fef2f2;border-left:4px solid #dc2626;">
      <p style="margin:0;font-size:14px;color:#991b1b;">Please complete your payment as soon as possible to secure your spot in the class.</p>
    </div>

    <h3 style="margin:0 0 12px;font-size:16px;font-weight:700;color:#0f172a;">Admission Details</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      ${infoRow("Admission Code", admission.code)}
      ${infoRow("Student ID", student.code)}
      ${infoRow("Student Name", student.name ?? "-")}
    </table>

    <h3 style="margin:0 0 12px;font-size:16px;font-weight:700;color:#0f172a;">Course Information</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      ${infoRow("Course", courseTitle)}
      ${cls.course.duration ? infoRow("Duration", cls.course.duration) : ""}
    </table>

    <h3 style="margin:0 0 12px;font-size:16px;font-weight:700;color:#0f172a;">Class Information</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      ${infoRow("Class Name", cls.name)}
      ${infoRow("Class Code", cls.code)}
      ${infoRow("Type", getClassType(cls.type))}
      ${infoRow("Start Date", cls.startDate ? formatDate(cls.startDate) : "To be announced")}
      ${infoRow("Schedule", `${formatWeekdays(cls.weekdays)} | ${formatTimeRange(cls.timeStart, cls.timeEnd)}`)}
    </table>

    <h3 style="margin:0 0 12px;font-size:16px;font-weight:700;color:#0f172a;">Payment Information</h3>
    <div style="margin-bottom:24px;padding:16px;border-radius:8px;background-color:#f0fdf4;border:1px solid #bbf7d0;">
      <table width="100%" cellpadding="0" cellspacing="0">
        ${infoRow("Amount", formatPrice(amount))}
      </table>
    </div>

    <h3 style="margin:0 0 8px;font-size:16px;font-weight:700;color:#0f172a;">Next Steps</h3>
    <ol style="margin:0;padding-left:20px;font-size:14px;color:#334155;line-height:1.8;">
      <li>Log in to your student dashboard.</li>
      <li>Navigate to the "Payment Required" section.</li>
      <li>Select your preferred payment method and submit your payment receipt.</li>
    </ol>

    <p style="margin:24px 0 0;font-size:14px;color:#64748b;">If you have any questions, please contact our support team.</p>

    ${baseUrl ? `<div style="text-align:center;margin-top:24px;">${dashboardLink(baseUrl, "Go to Dashboard")}</div>` : ""}
  `;

  return wrap(
    `Payment Required - ${courseTitle} - ${cls.name} | ${student.name ?? "Student"}`,
    body
  );
}
