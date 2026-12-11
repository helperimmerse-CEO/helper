import React, { useState } from 'react';
import { MessageSquare, ExternalLink, Paperclip, Download, Send, Link2 } from 'lucide-react';
import api, { downloadProtectedFile } from '../services/api';
import { useToast } from '../context/ToastContext';

/**
 * Shared two-way project conversation thread supporting comments, external URLs
 * (such as GitHub repositories or staging previews), and PDF/Doc/Image attachments.
 */
export default function ProjectThread({
  project,
  endpoint,
  isAdmin = false,
  onPosted,
  placeholder = 'Write a comment, issue note, or update...',
}) {
  const [message, setMessage] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [externalUrlLabel, setExternalUrlLabel] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() && !externalUrl.trim() && !file) {
      return addToast('Please write a comment, paste a URL, or attach a file/image.', 'error');
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      if (message.trim()) fd.append('message', message.trim());
      if (externalUrl.trim()) fd.append('externalUrl', externalUrl.trim());
      if (externalUrlLabel.trim()) fd.append('externalUrlLabel', externalUrlLabel.trim());
      if (file) fd.append('file', file);

      const res = await api.post(endpoint, fd);
      addToast(res.data?.message || 'Comment posted!', 'success');
      setMessage('');
      setExternalUrl('');
      setExternalUrlLabel('');
      setFile(null);
      if (onPosted) await onPosted(res.data?.project);
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not post comment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const logs = project?.communicationLogs || [];

  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
          <MessageSquare className="h-4 w-4 text-brand-700" />
          <span>Project Conversation, Links &amp; Attachments ({logs.length})</span>
        </div>
      </div>

      <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {logs.length === 0 ? (
          <div className="text-xs text-slate-400 bg-white border border-slate-100 rounded-lg p-3">
            No comments yet. Start the conversation by sharing notes, links, or issue screenshots.
          </div>
        ) : (
          logs.map((log, i) => {
            const isClientMsg = log.senderRole === 'client';
            return (
              <div
                key={log._id || i}
                className={`text-xs p-3 rounded-xl border space-y-1.5 ${
                  isClientMsg ? 'bg-white border-slate-200' : 'bg-brand-50/50 border-brand-200/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{log.senderName}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        isClientMsg ? 'bg-emerald-100 text-emerald-800' : 'bg-brand-100 text-brand-800'
                      }`}
                    >
                      {log.senderRole}
                    </span>
                  </div>
                  {log.createdAt && (
                    <span className="text-[11px] text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  )}
                </div>

                {log.message && <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{log.message}</p>}

                <div className="flex flex-wrap gap-2 pt-0.5">
                  {log.externalUrl && (
                    <a
                      href={log.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold hover:bg-brand-700 transition"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {log.externalUrlLabel || 'Open URL'}
                    </a>
                  )}
                  {log.attachmentFileId && (
                    <button
                      type="button"
                      onClick={() => downloadProtectedFile(log.attachmentFileId, log.attachmentName || 'attachment')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-brand-700 text-[11px] font-semibold hover:bg-brand-50 transition"
                    >
                      <Download className="h-3 w-3" />
                      {log.attachmentName || 'Download Attachment'}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5 pt-1 border-t border-slate-200">
        <textarea
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/30"
        />

        <div className="grid sm:grid-cols-2 gap-2">
          <div className="relative">
            <Link2 className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder={isAdmin ? 'Paste GitHub or Preview URL (https://...)' : 'Optional reference URL (https://...)'}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            />
          </div>
          <input
            type="text"
            value={externalUrlLabel}
            onChange={(e) => setExternalUrlLabel(e.target.value)}
            placeholder="Link label (e.g. GitHub Repo / Staging Build)"
            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-dashed border-slate-300 bg-white cursor-pointer text-xs text-slate-700 hover:border-brand-400">
            <Paperclip className="h-3.5 w-3.5 text-brand-700" />
            <span>{file ? file.name : 'Attach Issue Screenshot / Image / PDF / Doc'}</span>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </div>
      </form>
    </div>
  );
}
