export const NOTICE_QUEUE = 'notice-processing';
export const REMINDER_QUEUE = 'reminders';

export type NoticeJob = { noticeId: string; orgId: string; autoAnalyze?: boolean };
export type ReminderJob = { reminderId: string };
