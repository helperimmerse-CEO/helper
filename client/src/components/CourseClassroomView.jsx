import React from 'react';
import { Video, FileText, CheckCircle2, Download, ExternalLink } from 'lucide-react';
import { downloadProtectedFile } from '../services/api';

export default function CourseClassroomView({
  classroom,
  onBack,
  onMarkLectureComplete,
  assignmentInputs,
  setAssignmentInputs,
  onAssignmentSubmit,
  showAssignments = true,
}) {
  if (!classroom) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={onBack} className="text-xs font-semibold text-brand-700 hover:underline mb-1">
            &larr; Back to My Courses
          </button>
          <h2 className="font-display text-2xl font-bold text-slate-900">{classroom.enrollment.course?.title}</h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
          Progress: {classroom.enrollment.progressPercent || 0}%
        </span>
      </div>

      {/* Live Zoom Classes */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
        <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
          <Video className="h-5 w-5 text-emerald-600" /> Live Classes &amp; Zoom Details
        </h3>
        {!(classroom.liveClasses || []).length ? (
          <p className="text-xs text-slate-500">No live classes scheduled for this course yet.</p>
        ) : (
          <div className="space-y-3">
            {classroom.liveClasses.map((lc) => (
              <div
                key={lc._id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      {lc.platform || 'Zoom'} &bull; {lc.status}
                    </span>
                    {lc.isFreeDemo && (
                      <span className="px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 text-[11px] font-bold">
                        Demo Session
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-sm text-slate-900">{lc.title}</div>
                  <div className="text-xs text-slate-600">
                    {new Date(lc.scheduledAt).toLocaleString()} &bull; {lc.durationMinutes} mins &bull; Mentor:{' '}
                    {lc.instructorName}
                  </div>
                  {lc.description && <p className="text-xs text-slate-500">{lc.description}</p>}
                  {(lc.meetingId || lc.passcode) && (
                    <div className="text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 inline-block px-2.5 py-1 rounded mt-1">
                      {lc.meetingId && (
                        <span>
                          Meeting ID: <strong>{lc.meetingId}</strong>
                        </span>
                      )}
                      {lc.meetingId && lc.passcode && <span> &bull; </span>}
                      {lc.passcode && (
                        <span>
                          Passcode: <strong>{lc.passcode}</strong>
                        </span>
                      )}
                    </div>
                  )}
                </div>
                {lc.meetingLink && (
                  <a
                    href={lc.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shrink-0"
                  >
                    Join Live Class <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recorded Lectures */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
        <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
          <Video className="h-5 w-5 text-brand-700" /> Recorded Lectures
        </h3>
        {!(classroom.lectures || []).length ? (
          <p className="text-xs text-slate-500">No recorded lectures uploaded for this course yet.</p>
        ) : (
          <div className="space-y-3">
            {classroom.lectures.map((lec) => {
              const completed = classroom.enrollment.completedLectureIds?.includes(lec._id);
              return (
                <div
                  key={lec._id}
                  className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-semibold text-brand-600">
                      {lec.moduleName} &bull; {lec.durationMinutes} mins
                    </div>
                    <div className="font-semibold text-sm text-slate-900">{lec.title}</div>
                    {lec.description && <p className="text-xs text-slate-500 mt-0.5">{lec.description}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {lec.videoUrl && (
                      <a
                        href={lec.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                      >
                        Watch <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {lec.fileAsset && (
                      <button
                        onClick={() => downloadProtectedFile(lec.fileAsset._id, lec.fileAsset.originalName)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                      >
                        <Download className="h-3.5 w-3.5" /> Video File
                      </button>
                    )}
                    {onMarkLectureComplete && (
                      <button
                        onClick={() => onMarkLectureComplete(classroom.enrollment.course._id, lec._id)}
                        disabled={completed}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          completed
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-brand-700 text-white hover:bg-brand-800'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {completed ? 'Completed' : 'Mark Complete'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Course Notes & Private PDFs */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
        <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
          <FileText className="h-5 w-5 text-brand-700" /> Course Notes &amp; Protected PDFs
        </h3>
        {!(classroom.notes || []).length ? (
          <p className="text-xs text-slate-500">No notes or PDFs uploaded for this course yet.</p>
        ) : (
          <div className="space-y-3">
            {classroom.notes.map((note) => (
              <div key={note._id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-brand-600">{note.moduleName}</div>
                    <div className="font-semibold text-sm text-slate-900">{note.title}</div>
                  </div>
                  {note.fileAsset && (
                    <button
                      onClick={() => downloadProtectedFile(note.fileAsset._id, note.fileAsset.originalName)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold hover:bg-brand-100"
                    >
                      <Download className="h-3.5 w-3.5" /> Download PDF ({note.fileAsset.originalName})
                    </button>
                  )}
                </div>
                {note.description && <p className="text-xs text-slate-600">{note.description}</p>}
                {note.contentMarkdown && (
                  <pre className="whitespace-pre-wrap text-xs bg-slate-50 p-3 rounded-lg border border-slate-100 text-slate-700 font-sans">
                    {note.contentMarkdown}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Assignments (Student Portal) */}
      {showAssignments && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
          <h3 className="font-display font-bold text-lg text-slate-900">Assignments</h3>
          <div className="space-y-3">
            {(classroom.enrollment.assignments || []).map((asg) => (
              <div key={asg._id} className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-slate-900">{asg.title}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                    {asg.status}
                  </span>
                </div>
                {asg.submissionNote && (
                  <div className="text-xs text-emerald-700 bg-emerald-50 p-2.5 rounded-lg">
                    Submitted: {asg.submissionNote}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={assignmentInputs?.[asg._id] || ''}
                    onChange={(e) => setAssignmentInputs?.({ ...assignmentInputs, [asg._id]: e.target.value })}
                    placeholder="Paste GitHub link or solution summary..."
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs"
                  />
                  <button
                    onClick={() => onAssignmentSubmit?.(classroom.enrollment.course._id, asg._id)}
                    className="px-4 py-2 rounded-lg bg-brand-700 text-white text-xs font-semibold hover:bg-brand-800"
                  >
                    Submit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
