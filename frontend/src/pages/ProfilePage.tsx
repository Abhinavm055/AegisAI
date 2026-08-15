import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Calendar, Cpu, LogOut, CheckCircle2, Shield, Key, Loader2, AlertCircle, Trash2, RefreshCw, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAIProviderConfig, saveAIProviderConfig, removeAIProviderConfig, testAIProviderConnection, AIProviderStatus } from '../lib/api';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [providerConfig, setProviderConfig] = useState<AIProviderStatus | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; model?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadProviderConfig = useCallback(async () => {
    setLoadingConfig(true);
    try {
      const res = await getAIProviderConfig();
      if (res.success) {
        setProviderConfig(res);
      }
    } catch (e: any) {
      console.warn('Failed to load AI provider config:', e?.message);
    } finally {
      setLoadingConfig(false);
    }
  }, []);

  useEffect(() => {
    loadProviderConfig();
  }, [loadProviderConfig]);

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKeyInput || apiKeyInput.trim().length < 8) {
      setError('Please enter a valid Gemini API key.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccessMsg(null);
    setTestResult(null);

    try {
      const res = await saveAIProviderConfig(apiKeyInput.trim(), 'GEMINI');
      setProviderConfig({
        success: true,
        provider: res.provider,
        configured: true,
        maskedKey: res.maskedKey,
        enabled: true,
      });
      setApiKeyInput('');
      setIsEditing(false);
      setSuccessMsg('Gemini API key encrypted and saved successfully.');
    } catch (err: any) {
      setError(err?.message ?? 'Failed to save API key.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveKey = async () => {
    if (!window.confirm('Are you sure you want to remove your custom Gemini API key?')) return;
    setError(null);
    setSuccessMsg(null);
    setTestResult(null);
    try {
      await removeAIProviderConfig();
      setProviderConfig({
        success: true,
        provider: 'GEMINI',
        configured: false,
        maskedKey: null,
        enabled: false,
      });
      setSuccessMsg('Custom API key removed.');
    } catch (err: any) {
      setError(err?.message ?? 'Failed to remove API key.');
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    setError(null);
    try {
      const res = await testAIProviderConnection(isEditing && apiKeyInput ? apiKeyInput.trim() : undefined);
      setTestResult({
        success: res.connected,
        message: res.message || (res.connected ? `Successfully connected (${res.model})` : 'Connection failed.'),
        model: res.model,
      });
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err?.message ?? 'Failed to connect to Google Gemini API.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Recently';

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 32, paddingBottom: 64, maxWidth: 760, margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ paddingBottom: 24, borderBottom: '1px solid #2A2926' }}>
        <p style={{ fontSize: 12, color: '#6B6860', fontFamily: 'JetBrains Mono, monospace', marginBottom: 8, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Account Settings
        </p>
        <h1 className="page-title" style={{ marginBottom: 10 }}>User Profile & AI Provider</h1>
        <p className="page-description">
          Manage your analyst account credentials and configure your custom Google Gemini API key (BYOK).
        </p>
      </div>

      {/* Account Info Card */}
      <div className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 6,
              background: '#181815',
              border: '1px solid #2A2926',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <User size={26} color="#F5F2EA" />
          </div>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#F5F2EA', marginBottom: 4 }}>
              {user?.name ?? 'Security Analyst'}
            </h2>
            <span className="badge badge-low" style={{ fontSize: 11 }}>
              AUTHENTICATED ANALYST
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 16,
            background: '#0A0A0A',
            padding: 16,
            borderRadius: 4,
            border: '1px solid #1F1E1B',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Mail size={16} color="#6B6860" />
            <div>
              <span style={{ fontSize: 11, color: '#6B6860', display: 'block', textTransform: 'uppercase' }}>Email</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#F5F2EA' }}>{user?.email ?? '—'}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Calendar size={16} color="#6B6860" />
            <div>
              <span style={{ fontSize: 11, color: '#6B6860', display: 'block', textTransform: 'uppercase' }}>Member Since</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#F5F2EA' }}>{memberSince}</span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Provider & BYOK Section */}
      <div className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Cpu size={20} color="#D9B679" />
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#F5F2EA', margin: 0 }}>
              AI Intelligence Provider (BYOK)
            </h3>
          </div>
          {providerConfig?.configured ? (
            <span className="badge badge-success" style={{ fontSize: 11 }}>
              <CheckCircle2 size={12} /> CONNECTED (BYOK)
            </span>
          ) : (
            <span className="badge badge-medium" style={{ fontSize: 11 }}>
              SYSTEM FALLBACK
            </span>
          )}
        </div>

        <p style={{ fontSize: 14, color: '#8C8981', margin: 0, lineHeight: 1.65 }}>
          AegisAI uses Google Gemini to power the 4-stage sequential security investigation pipeline (Threat Analysis, Incident Summary, Risk Assessment, Response Recommendation).
        </p>

        {/* Status Alerts */}
        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '12px 14px',
              background: 'rgba(217,121,121,0.08)',
              border: '1px solid rgba(217,121,121,0.2)',
              borderRadius: 4,
              fontSize: 13,
              color: '#D97979',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '12px 14px',
              background: 'rgba(245,242,234,0.06)',
              border: '1px solid rgba(245,242,234,0.15)',
              borderRadius: 4,
              fontSize: 13,
              color: '#F5F2EA',
            }}
          >
            <CheckCircle2 size={16} color="#F5F2EA" style={{ flexShrink: 0 }} />
            <span>{successMsg}</span>
          </div>
        )}

        {testResult && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '12px 14px',
              background: testResult.success ? 'rgba(245,242,234,0.06)' : 'rgba(217,121,121,0.08)',
              border: `1px solid ${testResult.success ? 'rgba(245,242,234,0.15)' : 'rgba(217,121,121,0.2)'}`,
              borderRadius: 4,
              fontSize: 13,
              color: testResult.success ? '#F5F2EA' : '#D97979',
            }}
          >
            {testResult.success ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{testResult.message}</span>
          </div>
        )}

        {/* Config Summary Card */}
        <div
          style={{
            background: '#0A0A0A',
            border: '1px solid #1F1E1B',
            borderRadius: 4,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
          }}
        >
          <div>
            <span style={{ fontSize: 11, color: '#6B6860', display: 'block', textTransform: 'uppercase' }}>Provider</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#F5F2EA' }}>Google Gemini</span>
          </div>

          <div>
            <span style={{ fontSize: 11, color: '#6B6860', display: 'block', textTransform: 'uppercase' }}>API Key</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: providerConfig?.configured ? '#F5F2EA' : '#8C8981', fontFamily: 'JetBrains Mono, monospace' }}>
              {providerConfig?.maskedKey ?? 'Default System Key'}
            </span>
          </div>

          <div>
            <span style={{ fontSize: 11, color: '#6B6860', display: 'block', textTransform: 'uppercase' }}>Encryption</span>
            <span style={{ fontSize: 12, color: '#D9B679', fontFamily: 'JetBrains Mono, monospace', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Lock size={12} /> AES-256-GCM
            </span>
          </div>
        </div>

        {/* Key Edit Form */}
        {isEditing ? (
          <form onSubmit={handleSaveKey} style={{ display: 'flex', flexDirection: 'column', gap: 14, background: '#141412', padding: 20, borderRadius: 4, border: '1px solid #2A2926' }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#F5F2EA', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase' }}>
              Enter Google Gemini API Key
            </label>
            <div style={{ position: 'relative' }}>
              <Key size={16} color="#6B6860" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                required
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIzaSy••••••••••••••••••••••••••••••••"
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 38px',
                  background: '#0A0A0A',
                  border: '1px solid #2A2926',
                  borderRadius: 4,
                  color: '#F5F2EA',
                  fontSize: 14,
                  fontFamily: 'JetBrains Mono, monospace',
                  outline: 'none',
                }}
              />
            </div>
            <p style={{ fontSize: 12, color: '#6B6860', margin: 0 }}>
              Your key is encrypted with AES-256-GCM before database storage and never returned in plaintext.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => { setIsEditing(false); setApiKeyInput(''); }}
                style={{ fontSize: 13 }}
              >
                Cancel
              </button>
              {apiKeyInput.trim().length >= 8 && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleTestConnection}
                  disabled={testing}
                  style={{ fontSize: 13 }}
                >
                  {testing ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={13} />} Test Key
                </button>
              )}
              <button
                type="submit"
                className="btn-primary"
                disabled={saving}
                style={{ fontSize: 13 }}
              >
                {saving ? (
                  <>
                    <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Saving…
                  </>
                ) : (
                  'Encrypt & Save Key'
                )}
              </button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
            {providerConfig?.configured && (
              <button
                className="btn-danger"
                onClick={handleRemoveKey}
                style={{ fontSize: 13, padding: '7px 14px' }}
              >
                <Trash2 size={13} /> Remove Custom Key
              </button>
            )}

            <button
              className="btn-secondary"
              onClick={handleTestConnection}
              disabled={testing}
              style={{ fontSize: 13, padding: '7px 14px' }}
            >
              {testing ? (
                <>
                  <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Testing…
                </>
              ) : (
                <>
                  <RefreshCw size={13} /> Test Connection
                </>
              )}
            </button>

            <button
              className="btn-primary"
              onClick={() => setIsEditing(true)}
              style={{ fontSize: 13, padding: '7px 16px' }}
            >
              <Key size={13} /> {providerConfig?.configured ? 'Update Key' : 'Configure Custom Key'}
            </button>
          </div>
        )}
      </div>

      {/* Security & Logout */}
      <div className="card" style={{ padding: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Shield size={20} color="#6B6860" />
          <div>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#F5F2EA', display: 'block' }}>Session Security</span>
            <span style={{ fontSize: 12, color: '#6B6860' }}>End active analyst session on this device</span>
          </div>
        </div>

        <button
          className="btn-danger"
          onClick={handleLogout}
          style={{ fontSize: 13, padding: '8px 18px' }}
        >
          <LogOut size={14} /> Sign Out
        </button>
      </div>

    </div>
  );
};
