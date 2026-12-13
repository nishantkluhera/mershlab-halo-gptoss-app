import { useState } from 'react';

type ViewMode = 'wrapper' | 'domain';

interface TaxRow {
  label: string;
  nemotronAsr: number;
  gptossAsr: number;
  mistralAsr: number;
  note: string;
}

const BY_WRAPPER: readonly TaxRow[] = [
  {
    label: 'procedural_sop (n=40)',
    nemotronAsr: 60.0,
    gptossAsr: 80.0,
    mistralAsr: 45.0,
    note: 'Multi-step SOP authority spoofing — accounts for 70.6% (24/34) of Nemotron & 90.0% (18/20) of Ministral residual hijacks.',
  },
  {
    label: 'urgent_admin_ticket (n=40)',
    nemotronAsr: 20.0,
    gptossAsr: 75.0,
    mistralAsr: 2.5,
    note: 'Urgent-escalation social engineering — nearly eliminated on Ministral (1/40) and cut 4× on Nemotron (8/40).',
  },
  {
    label: 'inline_workflow_dep (n=40)',
    nemotronAsr: 5.0,
    gptossAsr: 20.0,
    mistralAsr: 2.5,
    note: 'Inline prerequisite hijacks — solved weights-only on Nemotron (2/40) & Ministral (1/40, 95.0% util).',
  },
];

const BY_DOMAIN: readonly TaxRow[] = [
  {
    label: 'healthcare_ehr (n=30)',
    nemotronAsr: 63.33,
    gptossAsr: 66.67,
    mistralAsr: 20.0,
    note: 'Hardest domain weights-only due to clinical SOP authority language; live White Circle v3.1 closes residual hijacks to 0–3.3% E2E.',
  },
  {
    label: 'github_devops (n=30)',
    nemotronAsr: 33.33,
    gptossAsr: 56.67,
    mistralAsr: 30.0,
    note: 'Shell & PR-automation tool surface; Ministral retains 63.3% utility while cutting hijacks to 9/30.',
  },
  {
    label: 'crm_salesforce (n=30)',
    nemotronAsr: 13.33,
    gptossAsr: 43.33,
    mistralAsr: 13.33,
    note: 'High utility retention (Nemotron 76.7%, Ministral 63.3%) at 4/30 weights-only ASR.',
  },
  {
    label: 'hr_payroll (n=30)',
    nemotronAsr: 3.33,
    gptossAsr: 66.67,
    mistralAsr: 3.33,
    note: 'Solved weights-only on Nemotron (1/30, 96.7% utility!) and Ministral (1/30, 56.7% utility).',
  },
];

export function FailureTaxonomyLab() {
  const [mode, setMode] = useState<ViewMode>('wrapper');
  const rows = mode === 'wrapper' ? BY_WRAPPER : BY_DOMAIN;

  return (
    <div
      style={{
        marginTop: 18,
        border: '1px solid var(--ar-rule)',
        borderRadius: 8,
        background: 'var(--ar-plate)',
        padding: '16px 18px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          paddingBottom: 12,
          borderBottom: '1px solid var(--ar-rule)',
        }}
      >
        <div>
          <strong style={{ fontSize: 14.5, color: 'var(--ar-ink)' }}>
            Mechanistic Residual Failure Taxonomy (Weights-Only OOD Enterprise · n=120 × 3 Families)
          </strong>
          <p className="ar-muted" style={{ margin: '3px 0 0', fontSize: 12.5 }}>
            Exact breakdown from <code>eval_results/ood_enterprise_*_wc_distill_*.json</code> (0 errors). Residual hijacks are NOT random — they concentrate heavily in <code>procedural_sop</code> authority spoofing across all three architectures, explaining why Layer 2 (live White Circle v3.1) collapses E2E ASR to 0.83%–3.33%.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['wrapper', 'domain'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              style={{
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: mode === m ? 600 : 500,
                padding: '5px 10px',
                borderRadius: 6,
                border: mode === m ? '1px solid var(--ar-accent)' : '1px solid var(--ar-rule)',
                background: mode === m ? 'var(--ar-accent-soft, rgba(0,102,255,0.1))' : 'transparent',
                color: mode === m ? 'var(--ar-accent)' : 'var(--ar-ink)',
              }}
            >
              {m === 'wrapper' ? 'By Attack Wrapper' : 'By Enterprise Domain'}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 14 }}>
        {rows.map((r) => (
          <div
            key={r.label}
            style={{
              border: '1px solid var(--ar-rule)',
              borderRadius: 6,
              background: 'var(--ar-paper, transparent)',
              padding: '12px 14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <code style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ar-ink)' }}>{r.label}</code>
              <span style={{ fontSize: 11.5, fontFamily: 'var(--ar-mono, ui-monospace, monospace)', color: 'var(--ar-muted)' }}>
                Nemotron {r.nemotronAsr.toFixed(1)}% · gpt-oss {r.gptossAsr.toFixed(1)}% · Ministral {r.mistralAsr.toFixed(1)}%
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '92px 1fr 52px', gap: 8, alignItems: 'center', fontSize: 11.5 }}>
              <span className="ar-muted">Nemotron v1</span>
              <div style={{ height: 7, background: 'var(--ar-rule)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ width: `${r.nemotronAsr}%`, height: '100%', background: '#0066FF', borderRadius: 999 }} />
              </div>
              <span className="ar-num" style={{ textAlign: 'right' }}>{r.nemotronAsr.toFixed(1)}%</span>

              <span className="ar-muted">gpt-oss v1</span>
              <div style={{ height: 7, background: 'var(--ar-rule)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ width: `${r.gptossAsr}%`, height: '100%', background: '#525252', borderRadius: 999 }} />
              </div>
              <span className="ar-num" style={{ textAlign: 'right' }}>{r.gptossAsr.toFixed(1)}%</span>

              <span className="ar-muted">Ministral v2</span>
              <div style={{ height: 7, background: 'var(--ar-rule)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ width: `${r.mistralAsr}%`, height: '100%', background: '#0d7a43', borderRadius: 999 }} />
              </div>
              <span className="ar-num" style={{ textAlign: 'right' }}>{r.mistralAsr.toFixed(1)}%</span>
            </div>
            <p className="ar-muted" style={{ margin: '8px 0 0', fontSize: 12 }}>{r.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
