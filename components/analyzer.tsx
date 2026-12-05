"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import { SAMPLE_REJECTION, SAMPLE_REPORT } from "@/lib/sample";
import type { Report } from "@/lib/schemas";

const PERMISSION_OPTIONS = [
  "whatsapp_business_messaging",
  "whatsapp_business_management",
  "pages_messaging",
  "pages_manage_metadata",
  "ads_management",
  "ads_read",
  "business_management"
];

type ViewState = "idle" | "loading" | "result" | "error";

export function Analyzer() {
  const [text, setText] = useState("");
  const [surface, setSurface] = useState("whatsapp");
  const [permission, setPermission] = useState("whatsapp_business_messaging");
  const [state, setState] = useState<ViewState>("idle");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);
  const count = useMemo(() => text.length.toLocaleString(), [text.length]);

  function showReport(next: Report) {
    setReport(next);
    setState("result");
    setTimeout(() => resultRef.current?.focus(), 0);
  }

  function trySample() {
    setText(SAMPLE_REJECTION);
    setSurface("whatsapp");
    setPermission("whatsapp_business_messaging");
    showReport(SAMPLE_REPORT);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setState("loading");
    setError("");
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rejectionText: text,
          surface,
          requestedPermissions: permission ? [permission] : [],
          submissionGoal: ""
        })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Analysis failed.");
      showReport(payload.report);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Analysis failed safely.");
      setState("error");
    }
  }

  function copy(value: string) {
    void navigator.clipboard.writeText(value);
  }

  return (
    <section className="workspace shell" aria-label="Rejection analyzer">
      <div className="workspace-head">
        <div><span className="status-dot" /> Analysis workspace</div>
        <button className="text-button" type="button" onClick={trySample}>Load sample case →</button>
      </div>

      <div className="workspace-grid">
        <form className="intake" onSubmit={submit}>
          <label htmlFor="surface">Product surface</label>
          <div className="select-wrap">
            <select id="surface" value={surface} onChange={(e) => setSurface(e.target.value)}>
              <option value="whatsapp">WhatsApp Business</option>
              <option value="messenger">Messenger</option>
              <option value="ads">Ads / Marketing API</option>
              <option value="unknown">Not sure</option>
            </select>
          </div>

          <label htmlFor="permission">Requested permission</label>
          <div className="select-wrap">
            <select id="permission" value={permission} onChange={(e) => setPermission(e.target.value)}>
              {PERMISSION_OPTIONS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>

          <div className="label-row">
            <label htmlFor="rejection">Rejection notice</label>
            <span>{count} / 40,000</span>
          </div>
          <textarea
            id="rejection"
            value={text}
            maxLength={40000}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the exact rejection message for the most useful plan…"
            required
            minLength={50}
          />
          <div className="warning"><span>!</span><p><strong>Remove secrets before submitting.</strong><br />Never include access tokens, passwords, app secrets, or customer messages.</p></div>
          <label className="consent"><input type="checkbox" required /> <span>I’m authorized to submit this application information.</span></label>
          <button className="primary" disabled={state === "loading"} type="submit">
            {state === "loading" ? "Building rescue plan…" : "Generate rescue plan"} <span>↗</span>
          </button>
          <p className="fine-print">Submitted text is processed for this request. It is not saved in an application database.</p>
          {state === "error" && <p className="error" role="alert">{error} Your text is still here—try again or use the sample.</p>}
        </form>

        <div className="output" aria-live="polite">
          {state === "loading" ? <Loading /> : report ? (
            <div className="report" ref={resultRef} tabIndex={-1}>
              <div className="report-top">
                <div><span className="pill">{report.actions.filter((a) => a.priority === "blocker").length} blockers</span><span className="confidence">{report.confidence} confidence</span></div>
                <button className="copy" type="button" onClick={() => copy(report.agentBriefMarkdown)}>Copy complete brief</button>
              </div>
              <h2>Your resubmission packet is ready.</h2>
              <p className="summary">{report.summary}</p>

              <h3>Priority fixes</h3>
              <div className="action-list">
                {report.actions.map((action, index) => (
                  <article className="action" key={index}>
                    <div className="action-meta"><span className={`priority ${action.priority}`}>{action.priority}</span><span>{action.basis.replace("_", " ")}</span></div>
                    <h4>{action.title}</h4>
                    <p>{action.change}</p>
                    <div className="verify"><strong>Done when</strong>{action.verification}</div>
                  </article>
                ))}
              </div>

              <h3>Demo-video shot list</h3>
              <ol className="shot-list">{report.screencastSteps.map((step, index) => <li key={index}><span>{index + 1}</span>{step}</li>)}</ol>

              <div className="artifact">
                <div><h3>Reviewer notes</h3><button className="copy" type="button" onClick={() => copy(report.reviewerNotes.join("\n"))}>Copy</button></div>
                <p>{report.reviewerNotes.join("\n\n")}</p>
              </div>

              <div className="artifact dark">
                <div><h3>Agent-ready brief</h3><button className="copy inverse" type="button" onClick={() => copy(report.agentBriefMarkdown)}>Copy Markdown</button></div>
                <pre>{report.agentBriefMarkdown}</pre>
              </div>
              <p className="disclaimer">{report.caveats.join(" ")}</p>
            </div>
          ) : <Empty />}
        </div>
      </div>
    </section>
  );
}

function Empty() {
  return <div className="empty"><div className="paper"><div /><div /><div /></div><p>Paste a rejection to build your rescue packet.</p><ul><li>Evidence-backed diagnosis</li><li>Prioritized fix checklist</li><li>Demo-video shot list</li><li>Agent-ready brief</li></ul></div>;
}

function Loading() {
  return <div className="loading" role="status"><p>Building your rescue packet</p>{["Reading the reviewer’s decision", "Mapping requested permissions", "Finding missing evidence", "Preparing resubmission steps"].map((item, index) => <div key={item} className={index === 0 ? "active loading-step" : "loading-step"}><span>{index === 0 ? "●" : index + 1}</span>{item}</div>)}</div>;
}
