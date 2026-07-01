import slackNotifier from "slack-notifier";
import { APP_NAME } from "@/lib/constants";
import { formatDate, formatPaymentMethod, formatPrice, formatTimeRange } from "@/lib/formatter.utils";
import { getClassType } from "@/lib/utils";

type AdmissionSubmittedNotification = {
  admissionCode: string;
  studentName: string;
  studentEmail?: string | null;
  studentPhone: string;
  courseTitle: string;
  className: string;
  classCode: string;
  classType: string;
  startDate?: Date | null;
  timeStart?: Date | null;
  timeEnd?: Date | null;
};

type StudentPaymentSubmittedNotification = {
  admissionCode: string;
  studentName?: string | null;
  studentEmail?: string | null;
  studentPhone?: string | null;
  courseTitle: string;
  className: string;
  classCode: string;
  amount: bigint;
  method: string;
  paymentDetailUrl?: string | null;
  receiptUrl?: string | null;
  remarks?: string | null;
};

function getSlackConfig() {
  const webhook = process.env.SLACK_WEBHOOK?.trim();
  const channel = process.env.SLACK_CHANNEL?.trim();

  if (!webhook || !channel) {
    return null;
  }

  return { webhook, channel };
}

async function sendSlackNotification(message: string, errorContext: string): Promise<void> {
  const config = getSlackConfig();

  if (!config) {
    return;
  }

  try {
    slackNotifier.configure({
      url: config.webhook,
      channel: config.channel,
      username: APP_NAME,
      icon_emoji: ":memo:",
    });

    await new Promise<void>((resolve) => {
      slackNotifier.send(message, resolve);
    });
  } catch (error) {
    console.error(`Failed to send Slack ${errorContext} notification.`, error);
  }
}

function buildAdmissionSubmittedMessage(data: AdmissionSubmittedNotification): string {
  const lines = [
    `New admission submitted!`,
    `Admission Code: ${data.admissionCode}`,
    `Student: ${data.studentName}`,
    `Email: ${data.studentEmail || "-"}`,
    `Phone: ${data.studentPhone}`,
    `Course: ${data.courseTitle}`,
    `Class: ${data.className} (${data.classCode})`,
    `Type: ${getClassType(data.classType)}`,
  ];

  if (data.startDate) {
    lines.push(`Start date: ${formatDate(data.startDate)}`);
  }

  lines.push(`Class time: ${formatTimeRange(data.timeStart ?? null, data.timeEnd ?? null)}`);

  return lines.join("\n");
}

function buildStudentPaymentSubmittedMessage(data: StudentPaymentSubmittedNotification): string {
  const lines = [
    `New admission payment submitted!`,
    `Admission Code: ${data.admissionCode}`,
    `Student: ${data.studentName || "-"}`,
    `Email: ${data.studentEmail || "-"}`,
    `Phone: ${data.studentPhone || "-"}`,
    `Course: ${data.courseTitle}`,
    `Class: ${data.className} (${data.classCode})`,
    `Amount: ${formatPrice(data.amount)}`,
    `Method: ${formatPaymentMethod(data.method)}`,
  ];

  if (data.paymentDetailUrl) {
    lines.push(`Payment Detail: ${data.paymentDetailUrl}`);
  }

  if (data.receiptUrl) {
    lines.push(`Receipt: ${data.receiptUrl}`);
  }

  if (data.remarks) {
    lines.push(`Remarks: ${data.remarks}`);
  }

  return lines.join("\n");
}

export async function sendAdmissionSubmittedNotification(data: AdmissionSubmittedNotification): Promise<void> {
  await sendSlackNotification(buildAdmissionSubmittedMessage(data), "admission");
}

export async function sendStudentPaymentSubmittedNotification(data: StudentPaymentSubmittedNotification): Promise<void> {
  await sendSlackNotification(buildStudentPaymentSubmittedMessage(data), "student payment");
}
