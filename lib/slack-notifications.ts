import slackNotifier from "slack-notifier";
import { APP_NAME } from "@/lib/constants";
import { formatDate, formatTimeRange } from "@/lib/formatter.utils";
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

function getSlackConfig() {
  const webhook = process.env.SLACK_WEBHOOK?.trim();
  const channel = process.env.SLACK_CHANNEL?.trim();

  if (!webhook || !channel) {
    return null;
  }

  return { webhook, channel };
}

function buildAdmissionSubmittedMessage(data: AdmissionSubmittedNotification): string {
  const lines = [
    `New admission submitted: ${data.admissionCode}`,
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

export async function sendAdmissionSubmittedNotification(
  data: AdmissionSubmittedNotification,
): Promise<void> {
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
      slackNotifier.send(buildAdmissionSubmittedMessage(data), resolve);
    });
  } catch (error) {
    console.error("Failed to send Slack admission notification.", error);
  }
}
