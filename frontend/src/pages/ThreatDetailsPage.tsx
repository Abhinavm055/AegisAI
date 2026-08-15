import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert, RefreshCw, Loader2, Brain, AlertCircle,
  CheckCircle2, Play, ChevronDown, ChevronUp, Plus
} from 'lucide-react';
import type { ThreatEvent, ThreatAnalysis, IncidentSummary, RiskAssessment, ResponseRecommendation, AIInvestigationResponse } from '../types';
import { getThreats, getAIInvestigation, runAIInvestigation } from '../lib/api';

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60)    return `${diff}s ago`;
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function severityBadgeClass(s: string) {
  if (s === 'CRITICAL' || s === 'HIGH') return 'badge-danger';
  if (s === 'MEDIUM') return 'badge-warning';
  return 'badge-low';
}

function stageLabel(status: string): string {
  switch (status) {
    case 'NOT_STARTED': return 'Waiting';
    case 'RUNNING':
    case 'IN_PROGRESS': return 'Analyzing…';
    case 'COMPLETED':   return 'Completed';
    case 'FAILED':
    case 'ERROR':       return 'Failed';
    default:            return status;
  }
}

function stageColor(status: string): string {
  switch (status) {
    case 'COMPLETED':   return '#F5F2EA';
    case 'RUNNING':
    case 'IN_PROGRESS': return '#D9B679';
    case 'FAILED':
    case 'ERROR':       return '#D97979';
    default:            return '#6B6860';
  }
}

const AGENT_STAGES = [
  { key: 'agent1', num: '01', name: 'Threat Analysis',        question: 'What is happening?' },
  { key: 'agent2', num: '02', name: 'Incident Summary',       question: 'What happened?' },
  { key: 'agent3', num: '03', name: 'Risk Assessment',        question: 'How serious is it?' },
  { key: 'agent4', num: '04', name: 'Response Recommendation',question: 'What should I investigate next?' },
];

export const ThreatDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const [threats,    setThreats]    = useState<ThreatEvent[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState<string | null>(null);

  // Investigation state
  const [investigationData, setInvestigationData] = useState<AIInvestigationResponse | null>(null);
  const [invLoading,        setInvLoading]        = useState(false);
  const [invError,          setInvError]          = useState<string | null>(null);
  const [running,           setRunning]           = useState(false);

  // Expandable result sections
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    analysis: true, summary: true, risk: true, recommendation: true,
  });

  const loadThreats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getThreats();
      setThreats(res.data);
      if (res.data.length > 0 && !selectedId) {
        setSelectedId(res.data[0].id);
      }
    } catch (e: any) {
      setError(e?.message ?? 'Failed to retrieve threat intelligence.');
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => { loadThreats(); }, []);

  const loadInvestigation = useCallback(async (threatId: string) => {
    setInvLoading(true);
    setInvError(null);
    setInvestigationData(null);
    try {
      const res = await getAIInvestigation(threatId);
      if (res.success) setInvestigationData(res);
    } catch (e: any) {
      if (!e?.message?.includes('404')) {
        setInvError(e?.message ?? 'Failed to load AI investigation status.');
      }
    } finally {
      setInvLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedId) loadInvestigation(selectedId);
  }, [selectedId, loadInvestigation]);

  const handleRunInvestigation = async () => {
    if (!selectedId) return;
    setRunning(true);
    setInvError(null);
    try {
      const res = await runAIInvestigation(selectedId);
      if (res.success) {
        setInvestigationData(res);
      } else {
        setInvError((res as any).error ?? 'AI investigation completed with errors.');
      }
    } catch (e: any) {
      setInvError(e?.message ?? 'Failed to execute AI investigation.');
    } finally {
      setRunning(false);
    }
  };

  const selectedThreat  = threats.find((t) => t.id === selectedId) ?? null;
  const analysis        = investigationData?.outputs?.threatAnalysis ?? null;
  const summary         = investigationData?.outputs?.incidentSummary ?? null;
  const riskAssessment  = investigationData?.outputs?.riskAssessment ?? null;
  const recommendation  = investigationData?.outputs?.recommendation ?? null;
  const isCompleted     = investigationData?.overallStatus === 'COMPLETED';

  const toggle = (key: string) =>
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 28, paddingBottom: 64 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', paddingBottom: 24, borderBottom: '1px solid #2A2926', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <p style={{ fontSize: 12, color: '#6B6860', fontFamily: 'JetBrains Mono, monospace', marginBottom: 8, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Detection Engine Output
          </p>
          <h1 className="page-title" style={{ marginBottom: 10 }}>Threat Intelligence</h1>
          <p className="page-description">
            Review threats detected from your security logs and run AI investigations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
          <button
            className="btn-secondary"
            onClick={loadThreats}
            disabled={loading}
            style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : undefined} />
            Refresh
          </button>
          <button
            className="btn-primary"
            onClick={() => navigate('/analyses/new')}
            style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Plus size={15} />
            New Analysis
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, padding: '64px 0' }}>
          <Loader2 size={18} color="#F5F2EA" style={{ animation: 'spin 1s linear infinite' }} />
          <span style={{ fontSize: 14, color: '#8C8981' }}>Loading threat events…</span>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
            padding: '16px 20px',
            background: 'rgba(217,121,121,0.08)',
            border: '1px solid rgba(217,121,121,0.2)',
            borderRadius: 4,
          }}
        >
          <AlertCircle size={18} color="#D97979" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <p style={{ fontSize: 15, fontWeight: 600, color: '#D97979', marginBottom: 4 }}>Connection Error</p>
            <p style={{ fontSize: 14, color: '#8C8981' }}>{error}</p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && threats.length === 0 && (
        <div className="card" style={{ padding: '56px 32px', textAlign: 'center' }}>
          <ShieldAlert size={36} color="#3f3e3a" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: 20, fontWeight: 700, color: '#F5F2EA', marginBottom: 8 }}>
            No Threats Detected
          </h3>
          <p style={{ fontSize: 15, color: '#8C8981', maxWidth: 400, margin: '0 auto', lineHeight: 1.65 }}>
            Upload security log files to run the deterministic threat detection engine.
          </p>
        </div>
      )}

      {/* Two-column layout */}
      {!loading && !error && threats.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(280px, 340px) 1fr',
            gap: 24,
            alignItems: 'start',
          }}
        >
          {/* ── LEFT: Threat List ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="section-label">
              DETECTED THREATS ({threats.length})
            </span>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {threats.map((t) => {
                const isSelected = t.id === selectedId;
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedId(t.id)}
                    style={{
                      padding: '14px 16px',
                      background:   isSelected ? '#F5F2EA' : '#11110F',
                      color:        isSelected ? '#0A0A0A' : '#F5F2EA',
                      border:       `1px solid ${isSelected ? '#F5F2EA' : '#2A2926'}`,
                      borderRadius: 4,
                      cursor:       'pointer',
                      textAlign:    'left',
                      transition:   'all 0.15s ease',
                      width:        '100%',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.borderColor = '#3f3e3a';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.borderColor = '#2A2926';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: isSelected ? '#555' : '#6B6860' }}>
                        {t.category}
                      </span>
                      <span className={`badge ${severityBadgeClass(t.severity)}`}>
                        {t.severity}
                      </span>
                    </div>
                    <p style={{ fontSize: 15, fontWeight: 700, margin: '0 0 8px 0', lineHeight: 1.3, color: isSelected ? '#0A0A0A' : '#F5F2EA' }}>
                      {t.title}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: isSelected ? '#555' : '#6B6860', fontFamily: 'JetBrains Mono, monospace' }}>
                      <span>Detection Score: <strong style={{ color: isSelected ? '#0A0A0A' : '#F5F2EA' }}>{t.riskScore}/100</strong></span>
                      <span>{timeAgo(t.detectedAt)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── RIGHT: Inspection Panel ── */}
          {selectedThreat ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }} className="card card-accent">

              {/* Threat header */}
              <div style={{ padding: '24px 28px', borderBottom: '1px solid #1F1E1B', background: '#181815' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                  <span className={`badge ${severityBadgeClass(selectedThreat.severity)}`}>
                    {selectedThreat.severity} THREAT
                  </span>
                  <span style={{ fontSize: 12, color: '#6B6860', fontFamily: 'JetBrains Mono, monospace' }}>
                    ID: {selectedThreat.id.substring(0, 13)}…
                  </span>
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: '#F5F2EA', marginBottom: 8, letterSpacing: '-0.01em', lineHeight: 1.25 }}>
                  {selectedThreat.title}
                </h2>
                <p style={{ fontSize: 14, color: '#8C8981', margin: 0, lineHeight: 1.65 }}>
                  {selectedThreat.description}
                </p>
              </div>

              <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Detection metadata */}
                <div>
                  <span className="section-label" style={{ display: 'block', marginBottom: 12 }}>
                    DETERMINISTIC DETECTION
                  </span>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                      gap: 12,
                      background: '#0A0A0A',
                      border: '1px solid #2A2926',
                      padding: '14px 16px',
                      borderRadius: 4,
                    }}
                  >
                    {[
                      { label: 'CATEGORY',        value: selectedThreat.category,       mono: true },
                      { label: 'DETECTION SCORE', value: `${selectedThreat.riskScore} / 100`, mono: true },
                      { label: 'STATUS',          value: selectedThreat.status,         mono: true },
                      { label: 'DETECTED AT',     value: new Date(selectedThreat.detectedAt).toLocaleString(), mono: true },
                    ].map((item) => (
                      <div key={item.label}>
                        <span style={{ display: 'block', fontSize: 10, color: '#6B6860', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                          {item.label}
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#F5F2EA', fontFamily: item.mono ? 'JetBrains Mono, monospace' : 'Inter, sans-serif' }}>
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Evidence */}
                <div>
                  <span className="section-label" style={{ display: 'block', marginBottom: 8 }}>
                    WHY WAS THIS DETECTED?
                  </span>
                  <p style={{ fontSize: 14, color: '#8C8981', marginBottom: 10, lineHeight: 1.65 }}>
                    The following evidence was correlated by the detection engine:
                  </p>
                  <div className="code-block">
                    {typeof selectedThreat.evidence === 'string'
                      ? selectedThreat.evidence
                      : JSON.stringify(selectedThreat.evidence, null, 2)}
                  </div>
                </div>

                {/* AI Investigation */}
                <div style={{ borderTop: '1px solid #1F1E1B', paddingTop: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Brain size={20} color="#F5F2EA" />
                      <h3 style={{ fontSize: 20, fontWeight: 700, color: '#F5F2EA', margin: 0, letterSpacing: '-0.01em' }}>
                        AI Investigation
                      </h3>
                    </div>
                    {isCompleted && (
                      <span className="badge badge-success" style={{ fontSize: 12, padding: '4px 10px' }}>
                        <CheckCircle2 size={12} /> 4 / 4 AGENTS COMPLETED
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: 14, color: '#8C8981', marginBottom: 20, lineHeight: 1.65 }}>
                    Use four specialized AI agents to investigate this threat through sequential reasoning stages.
                  </p>

                  {/* Agent pipeline preview */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                      gap: 8,
                      marginBottom: 20,
                    }}
                  >
                    {AGENT_STAGES.map((s) => {
                      const stageData = investigationData?.stages?.[s.key as keyof typeof investigationData.stages];
                      const status = stageData?.status ?? 'NOT_STARTED';
                      const color  = stageColor(status);
                      return (
                        <div
                          key={s.key}
                          style={{
                            background: '#0A0A0A',
                            border: '1px solid #2A2926',
                            borderRadius: 4,
                            padding: '12px 14px',
                          }}
                        >
                          <span style={{ fontSize: 11, color: '#6B6860', fontFamily: 'JetBrains Mono, monospace', display: 'block', marginBottom: 4 }}>
                            {s.num}
                          </span>
                          <span style={{ fontSize: 13, fontWeight: 700, color: '#F5F2EA', display: 'block', marginBottom: 8 }}>
                            {s.name}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
                            <span style={{ fontSize: 12, fontWeight: 600, color, fontFamily: 'JetBrains Mono, monospace' }}>
                              {stageLabel(status)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* AI error */}
                  {invError && (
                    <div style={{ background: 'rgba(217,121,121,0.08)', border: '1px solid rgba(217,121,121,0.2)', padding: '12px 16px', borderRadius: 4, marginBottom: 16, fontSize: 14, color: '#D97979' }}>
                      {invError}
                    </div>
                  )}

                  {/* Run button — shown if not completed and not running */}
                  {!isCompleted && !running && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                      <button
                        className="btn-primary"
                        onClick={handleRunInvestigation}
                        disabled={running || invLoading}
                        style={{ fontSize: 14, padding: '11px 28px' }}
                      >
                        <Play size={15} />
                        Run AI Investigation
                      </button>
                      <p style={{ fontSize: 13, color: '#6B6860', fontFamily: 'JetBrains Mono, monospace' }}>
                        Results are advisory and require human review.
                      </p>
                    </div>
                  )}

                  {/* Running state */}
                  {running && (
                    <div
                      style={{
                        background: '#0A0A0A',
                        border: '1px solid #2A2926',
                        padding: '20px 24px',
                        borderRadius: 4,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 16,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Loader2 size={18} color="#F5F2EA" style={{ animation: 'spin 1s linear infinite' }} />
                        <span style={{ fontSize: 15, fontWeight: 700, color: '#F5F2EA' }}>
                          Executing AI Investigation Pipeline…
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {AGENT_STAGES.map((s) => (
                          <div
                            key={s.key}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              background: '#11110F',
                              padding: '10px 14px',
                              borderRadius: 3,
                              border: '1px solid #1F1E1B',
                            }}
                          >
                            <Loader2 size={13} color="#D9B679" style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }} />
                            <div>
                              <span style={{ fontSize: 13, fontWeight: 700, color: '#F5F2EA', fontFamily: 'JetBrains Mono, monospace' }}>
                                {s.num} — {s.name}
                              </span>
                              <span style={{ display: 'block', fontSize: 12, color: '#8C8981' }}>
                                {s.question}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Completed results */}
                  {isCompleted && !running && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                      {/* Executive Summary Banner */}
                      <div
                        style={{
                          background: '#0A0A0A',
                          border: '1px solid #2A2926',
                          borderRadius: 4,
                          padding: '20px 24px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: '#D9B679', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                            AI Investigation Complete
                          </span>
                          <span className="badge badge-success" style={{ fontSize: 11 }}>
                            ADVISORY · SOC READY
                          </span>
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                            gap: 12,
                            background: '#11110F',
                            border: '1px solid #1F1E1B',
                            borderRadius: 4,
                            padding: '14px 16px',
                            marginBottom: summary?.executiveSummary ? 16 : 0,
                          }}
                        >
                          <div>
                            <span style={{ display: 'block', fontSize: 10, color: '#6B6860', textTransform: 'uppercase', marginBottom: 4 }}>
                              CONFIDENCE
                            </span>
                            <span style={{ fontSize: 18, fontWeight: 700, color: '#F5F2EA', fontFamily: 'JetBrains Mono, monospace' }}>
                              {analysis ? `${Math.round(analysis.confidence * 100)}%` : '—'}
                            </span>
                          </div>
                          <div>
                            <span style={{ display: 'block', fontSize: 10, color: '#6B6860', textTransform: 'uppercase', marginBottom: 4 }}>
                              RISK LEVEL
                            </span>
                            <span style={{ fontSize: 18, fontWeight: 700, color: '#F5F2EA', fontFamily: 'JetBrains Mono, monospace' }}>
                              {riskAssessment?.riskLevel ?? selectedThreat.severity}
                            </span>
                          </div>
                          <div>
                            <span style={{ display: 'block', fontSize: 10, color: '#6B6860', textTransform: 'uppercase', marginBottom: 4 }}>
                              CONTEXTUAL RISK SCORE
                            </span>
                            <span style={{ fontSize: 18, fontWeight: 700, color: '#F5F2EA', fontFamily: 'JetBrains Mono, monospace' }}>
                              {riskAssessment ? `${riskAssessment.riskScore} / 100` : '—'}
                            </span>
                          </div>
                          <div>
                            <span style={{ display: 'block', fontSize: 10, color: '#6B6860', textTransform: 'uppercase', marginBottom: 4 }}>
                              PRIORITY
                            </span>
                            <span style={{ fontSize: 18, fontWeight: 700, color: '#F5F2EA', fontFamily: 'JetBrains Mono, monospace' }}>
                              {riskAssessment?.priority ?? 'P2'}
                            </span>
                          </div>
                        </div>

                        {summary?.executiveSummary && (
                          <p style={{ fontSize: 14, color: '#C2BDB0', margin: 0, lineHeight: 1.7 }}>
                            {summary.executiveSummary}
                          </p>
                        )}
                      </div>

                      {/* Agent 01 — Threat Analysis */}
                      {analysis && (
                        <div style={{ background: '#0A0A0A', border: '1px solid #2A2926', borderRadius: 4, overflow: 'hidden' }}>
                          <button
                            onClick={() => toggle('analysis')}
                            style={{
                              width: '100%',
                              padding: '14px 20px',
                              background: '#181815',
                              border: 'none',
                              color: '#F5F2EA',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              cursor: 'pointer',
                              gap: 10,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span className="badge badge-success" style={{ fontSize: 10 }}>✓ COMPLETED</span>
                              <div style={{ textAlign: 'left' }}>
                                <span style={{ fontSize: 11, color: '#6B6860', fontFamily: 'JetBrains Mono, monospace', display: 'block' }}>AGENT 01</span>
                                <span style={{ fontSize: 15, fontWeight: 700 }}>Threat Analysis</span>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <button onClick={(e) => { e.stopPropagation(); navigate('/agents?agent=1'); }} className="btn-secondary" style={{ fontSize: 12, padding: '5px 12px' }}>
                                View in Agent Lab
                              </button>
                              {expanded.analysis ? <ChevronUp size={16} color="#6B6860" /> : <ChevronDown size={16} color="#6B6860" />}
                            </div>
                          </button>
                          {expanded.analysis && (
                            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, background: '#11110F', padding: '10px 14px', borderRadius: 4, fontSize: 13, fontFamily: 'JetBrains Mono, monospace', flexWrap: 'wrap' }}>
                                <span>Threat Type: <strong style={{ color: '#F5F2EA' }}>{analysis.threatType}</strong></span>
                                <span>Confidence: <strong style={{ color: '#F5F2EA' }}>{Math.round(analysis.confidence * 100)}%</strong></span>
                              </div>
                              <div>
                                <span style={{ fontSize: 11, color: '#6B6860', textTransform: 'uppercase', display: 'block', marginBottom: 6, fontWeight: 700, letterSpacing: '0.05em' }}>Assessment</span>
                                <p style={{ fontSize: 14, color: '#F5F2EA', margin: 0, lineHeight: 1.7 }}>{analysis.assessment}</p>
                              </div>
                              <div>
                                <span style={{ fontSize: 11, color: '#6B6860', textTransform: 'uppercase', display: 'block', marginBottom: 6, fontWeight: 700, letterSpacing: '0.05em' }}>Technical Reasoning</span>
                                <p style={{ fontSize: 13, color: '#8C8981', margin: 0, lineHeight: 1.7 }}>{analysis.reasoning}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Agent 02 — Incident Summary */}
                      {summary && (
                        <div style={{ background: '#0A0A0A', border: '1px solid #2A2926', borderRadius: 4, overflow: 'hidden' }}>
                          <button
                            onClick={() => toggle('summary')}
                            style={{
                              width: '100%',
                              padding: '14px 20px',
                              background: '#181815',
                              border: 'none',
                              color: '#F5F2EA',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              cursor: 'pointer',
                              gap: 10,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span className="badge badge-success" style={{ fontSize: 10 }}>✓ COMPLETED</span>
                              <div style={{ textAlign: 'left' }}>
                                <span style={{ fontSize: 11, color: '#6B6860', fontFamily: 'JetBrains Mono, monospace', display: 'block' }}>AGENT 02</span>
                                <span style={{ fontSize: 15, fontWeight: 700 }}>Incident Summary</span>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <button onClick={(e) => { e.stopPropagation(); navigate('/agents?agent=2'); }} className="btn-secondary" style={{ fontSize: 12, padding: '5px 12px' }}>
                                View in Agent Lab
                              </button>
                              {expanded.summary ? <ChevronUp size={16} color="#6B6860" /> : <ChevronDown size={16} color="#6B6860" />}
                            </div>
                          </button>
                          {expanded.summary && (
                            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                              <h4 style={{ fontSize: 16, fontWeight: 700, color: '#F5F2EA', margin: 0 }}>{summary.incidentTitle}</h4>
                              <p style={{ fontSize: 14, color: '#8C8981', margin: 0, lineHeight: 1.7 }}>{summary.executiveSummary}</p>
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, background: '#11110F', padding: '10px 14px', borderRadius: 4, fontSize: 13, fontFamily: 'JetBrains Mono, monospace' }}>
                                <div><span style={{ color: '#6B6860' }}>TARGET: </span><span style={{ color: '#F5F2EA' }}>{summary.target}</span></div>
                                <div><span style={{ color: '#6B6860' }}>SOURCE: </span><span style={{ color: '#F5F2EA' }}>{summary.source}</span></div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Agent 03 — Risk Assessment */}
                      {riskAssessment && (
                        <div style={{ background: '#0A0A0A', border: '1px solid #2A2926', borderRadius: 4, overflow: 'hidden' }}>
                          <button
                            onClick={() => toggle('risk')}
                            style={{
                              width: '100%',
                              padding: '14px 20px',
                              background: '#181815',
                              border: 'none',
                              color: '#F5F2EA',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              cursor: 'pointer',
                              gap: 10,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span className="badge badge-success" style={{ fontSize: 10 }}>✓ COMPLETED</span>
                              <div style={{ textAlign: 'left' }}>
                                <span style={{ fontSize: 11, color: '#6B6860', fontFamily: 'JetBrains Mono, monospace', display: 'block' }}>AGENT 03</span>
                                <span style={{ fontSize: 15, fontWeight: 700 }}>Risk Assessment</span>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <button onClick={(e) => { e.stopPropagation(); navigate('/agents?agent=3'); }} className="btn-secondary" style={{ fontSize: 12, padding: '5px 12px' }}>
                                View in Agent Lab
                              </button>
                              {expanded.risk ? <ChevronUp size={16} color="#6B6860" /> : <ChevronDown size={16} color="#6B6860" />}
                            </div>
                          </button>
                          {expanded.risk && (
                            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                              {/* CRITICAL: Two separate score blocks */}
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                                <div style={{ background: '#11110F', border: '1px solid #2A2926', padding: '16px 18px', borderRadius: 4 }}>
                                  <span style={{ fontSize: 11, color: '#6B6860', textTransform: 'uppercase', display: 'block', marginBottom: 8, fontWeight: 700, letterSpacing: '0.05em' }}>Detection Score</span>
                                  <span style={{ fontSize: 28, fontWeight: 700, color: '#F5F2EA', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>
                                    {selectedThreat.riskScore}
                                    <span style={{ fontSize: 15, color: '#6B6860', fontWeight: 400 }}>/100</span>
                                  </span>
                                  <span style={{ display: 'block', fontSize: 12, color: '#6B6860', marginTop: 6 }}>From deterministic engine</span>
                                </div>
                                <div style={{ background: '#11110F', border: '1px solid #2A2926', padding: '16px 18px', borderRadius: 4 }}>
                                  <span style={{ fontSize: 11, color: '#6B6860', textTransform: 'uppercase', display: 'block', marginBottom: 8, fontWeight: 700, letterSpacing: '0.05em' }}>Contextual Risk Score</span>
                                  <span style={{ fontSize: 28, fontWeight: 700, color: '#F5F2EA', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>
                                    {riskAssessment.riskScore}
                                    <span style={{ fontSize: 15, color: '#6B6860', fontWeight: 400 }}>/100</span>
                                  </span>
                                  <span style={{ display: 'block', fontSize: 12, color: '#6B6860', marginTop: 6 }}>From AI risk calculation</span>
                                </div>
                              </div>
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, background: '#11110F', padding: '10px 14px', borderRadius: 4, fontSize: 13, fontFamily: 'JetBrains Mono, monospace' }}>
                                {[
                                  { label: 'LIKELIHOOD',  value: riskAssessment.likelihood },
                                  { label: 'IMPACT',      value: riskAssessment.impact },
                                  { label: 'CRITICALITY', value: riskAssessment.targetCriticality },
                                  { label: 'EVIDENCE',    value: riskAssessment.evidenceStrength },
                                ].map((item) => (
                                  <div key={item.label}>
                                    <span style={{ color: '#6B6860', display: 'block', fontSize: 10, marginBottom: 3, letterSpacing: '0.04em' }}>{item.label}</span>
                                    <strong style={{ color: '#F5F2EA' }}>{item.value}</strong>
                                  </div>
                                ))}
                              </div>
                              <div>
                                <span style={{ fontSize: 11, color: '#6B6860', textTransform: 'uppercase', display: 'block', marginBottom: 6, fontWeight: 700, letterSpacing: '0.05em' }}>Rationale</span>
                                <p style={{ fontSize: 13, color: '#8C8981', margin: 0, lineHeight: 1.7 }}>{riskAssessment.rationale}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Agent 04 — Response Recommendation */}
                      {recommendation && (
                        <div style={{ background: '#0A0A0A', border: '1px solid #2A2926', borderRadius: 4, overflow: 'hidden' }}>
                          <button
                            onClick={() => toggle('recommendation')}
                            style={{
                              width: '100%',
                              padding: '14px 20px',
                              background: '#181815',
                              border: 'none',
                              color: '#F5F2EA',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              cursor: 'pointer',
                              gap: 10,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span className="badge badge-success" style={{ fontSize: 10 }}>✓ COMPLETED</span>
                              <div style={{ textAlign: 'left' }}>
                                <span style={{ fontSize: 11, color: '#6B6860', fontFamily: 'JetBrains Mono, monospace', display: 'block' }}>AGENT 04</span>
                                <span style={{ fontSize: 15, fontWeight: 700 }}>Response Recommendation</span>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <button onClick={(e) => { e.stopPropagation(); navigate('/agents?agent=4'); }} className="btn-secondary" style={{ fontSize: 12, padding: '5px 12px' }}>
                                View in Agent Lab
                              </button>
                              {expanded.recommendation ? <ChevronUp size={16} color="#6B6860" /> : <ChevronDown size={16} color="#6B6860" />}
                            </div>
                          </button>
                          {expanded.recommendation && (
                            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                              <div style={{ background: '#181815', border: '1px solid #2A2926', padding: '10px 16px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                                <span style={{ fontSize: 13, fontWeight: 700, color: '#F5F2EA', fontFamily: 'JetBrains Mono, monospace' }}>
                                  AI ADVISORY — HUMAN REVIEW REQUIRED
                                </span>
                                <span style={{ fontSize: 12, color: '#8C8981' }}>Advisory Only · No Autonomous Action</span>
                              </div>
                              <div>
                                <span style={{ fontSize: 11, color: '#6B6860', textTransform: 'uppercase', display: 'block', marginBottom: 6, fontWeight: 700, letterSpacing: '0.05em' }}>Overall Response Strategy</span>
                                <p style={{ fontSize: 14, color: '#F5F2EA', margin: 0, lineHeight: 1.7 }}>{recommendation.overallRecommendation}</p>
                              </div>
                              {recommendation.immediateActions && recommendation.immediateActions.length > 0 && (
                                <div>
                                  <span style={{ fontSize: 11, color: '#6B6860', textTransform: 'uppercase', display: 'block', marginBottom: 8, fontWeight: 700, letterSpacing: '0.05em' }}>
                                    Immediate Actions ({recommendation.immediateActions.length})
                                  </span>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {recommendation.immediateActions.map((item, idx) => (
                                      <div key={idx} style={{ background: '#11110F', padding: '10px 14px', borderRadius: 4, border: '1px solid #1F1E1B' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                          <span className="badge badge-accent" style={{ fontSize: 10 }}>{item.priority}</span>
                                          <span style={{ fontSize: 14, fontWeight: 600, color: '#F5F2EA' }}>{item.action}</span>
                                        </div>
                                        <p style={{ fontSize: 13, color: '#8C8981', margin: 0 }}>Reason: {item.reason}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: '56px 32px', textAlign: 'center' }}>
              <p style={{ fontSize: 15, color: '#8C8981' }}>Select a threat from the list to inspect.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
