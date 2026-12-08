import type { ReplyBoxActionId } from "./reply-box-actions";

export type ReplyBoxLabels = {
  message: string;
  note: string;
  messagePlaceholder: string;
  notePlaceholder: string;
  send: string;
  addNote: string;
  stop: string;
  expand: string;
  collapse: string;
  moreActions: string;
  returnToReply: string;
  searchChannels: string;
  selectChannel: string;
  channelSwitchDisabled: string;
  uploading: string;
  dropFiles: string;
  actions?: Partial<Record<ReplyBoxActionId, string>>;
};

export const defaultReplyBoxLabels: ReplyBoxLabels = {
  message: "Message",
  note: "Internal note",
  messagePlaceholder: "Type your message…",
  notePlaceholder: "Type your note…",
  send: "Send",
  addNote: "Add note",
  stop: "Stop",
  expand: "Maximize reply box",
  collapse: "Minimize reply box",
  moreActions: "More actions",
  returnToReply: "Return to chat mode",
  searchChannels: "Search channels…",
  selectChannel: "Select a channel",
  channelSwitchDisabled: "Channel switching is disabled in note mode",
  uploading: "Uploading attachments…",
  dropFiles: "Drop files to attach",
};
