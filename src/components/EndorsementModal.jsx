import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const AMBER = '#F9AD16';

export const endorseLink = (token) => `${window.location.origin}${window.location.pathname}#/endorse/${token}`;

const field = { width: '100%', border: '1px solid #DDDDE1', borderRadius: 4, padding: '10px 12px', fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box' };
const label = { display: 'block', fontSize: 12.5, fontWeight: 600, color: '#2C2F35', margin: '14px 0 6px' };

// A real request: it creates a private link the candidate sends to someone they worked
// with, by WhatsApp, LinkedIn or email. That person answers without an account, and the
// endorsement lands on the profile, attached to this job when there is one.
const EndorsementModal = ({ job, onClose, onCreated }) => {
    const { user } = useAuth();
    const [name, setName] = useState('');
    const [relationship, setRelationship] = useState('');
    const [note, setNote] = useState(job ? `I'm applying for ${job.title} at ${job.company}. Would you write a few lines about what we worked on together?` : 'Would you write a few lines about what we worked on together?');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [link, setLink] = useState('');
    const [copied, setCopied] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        if (!user || !name.trim() || !relationship.trim()) return;
        setBusy(true); setError('');
        const { data, error: err } = await supabase.from('endorsement_requests')
            .insert({ profile_id: user.id, endorser_name: name.trim(), relationship: relationship.trim(), note: note.trim() || null, job_id: job?.id || null })
            .select('token').single();
        setBusy(false);
        if (err || !data) { setError('Could not create the request. Please try again.'); return; }
        setLink(endorseLink(data.token));
        onCreated?.();
    };

    const message = `Hi ${name.trim().split(' ')[0]}, ${note.trim()} It takes about two minutes and you don't need an account: ${link}`;
    const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setCopied(false); } };

    return (
        <div role="dialog" aria-modal="true" aria-label="Request an endorsement" style={{ position: 'fixed', inset: 0, background: 'rgba(20,22,28,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 12 }} onClick={onClose}>
            <div onClick={(e) => e.stopPropagation()} style={{ width: 460, maxWidth: '100%', maxHeight: '92vh', overflowY: 'auto', background: '#FFFFFF', borderRadius: 8, padding: 24, boxShadow: '0 24px 60px rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div>
                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, letterSpacing: '0.1em', color: '#9A6A00' }}>GET ENDORSED</div>
                        <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{job ? `${job.title} · ${job.company}` : 'For your profile'}</div>
                    </div>
                    <button onClick={onClose} aria-label="Close" style={{ border: 0, background: 'none', fontSize: 18, cursor: 'pointer', color: '#8C8F96', minWidth: 36, minHeight: 36 }}>✕</button>
                </div>

                {!link ? (
                    <form onSubmit={submit}>
                        <p style={{ fontSize: 13, color: '#6B6E75', margin: '12px 0 0', lineHeight: 1.5 }}>Ask someone who saw your work up close. You'll get a private link to send them.</p>
                        <label style={label} htmlFor="en-name">Their name</label>
                        <input id="en-name" style={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required placeholder="e.g. Aoife Byrne" />
                        <label style={label} htmlFor="en-rel">How you worked together</label>
                        <input id="en-rel" style={field} value={relationship} onChange={(e) => setRelationship(e.target.value)} maxLength={160} required placeholder="e.g. My manager at Cimelium, 2026" />
                        <label style={label} htmlFor="en-note">Your note to them</label>
                        <textarea id="en-note" style={{ ...field, resize: 'vertical' }} rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={600} />
                        {error && <p role="alert" style={{ color: '#B4483A', fontSize: 12.5, margin: '10px 0 0' }}>{error}</p>}
                        <button type="submit" disabled={busy || !name.trim() || !relationship.trim()} style={{ marginTop: 18, width: '100%', border: 0, background: AMBER, color: '#241A00', fontWeight: 700, fontSize: 14, padding: 13, borderRadius: 6, cursor: 'pointer', opacity: busy || !name.trim() || !relationship.trim() ? 0.6 : 1 }}>{busy ? 'Creating link…' : 'Create private link'}</button>
                    </form>
                ) : (
                    <div>
                        <p style={{ fontSize: 13.5, color: '#2C2F35', margin: '14px 0 8px', lineHeight: 1.5 }}>Send this link to <b>{name}</b>. Only they should have it: anyone with the link can answer once.</p>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <input readOnly value={link} aria-label="Endorsement link" style={{ ...field, fontSize: 12, background: '#F6F6F7' }} onFocus={(e) => e.target.select()} />
                            <button onClick={copy} style={{ flex: 'none', border: 0, background: '#23262C', color: '#FFFFFF', fontWeight: 600, fontSize: 13, padding: '0 14px', borderRadius: 4, cursor: 'pointer', minHeight: 44 }}>{copied ? 'Copied' : 'Copy'}</button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
                            <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" style={{ textAlign: 'center', border: '1px solid #D8D9DD', borderRadius: 4, padding: 11, fontSize: 13, fontWeight: 600, color: '#2C2F35', textDecoration: 'none' }}>WhatsApp</a>
                            <a href={`mailto:?subject=${encodeURIComponent('Could you endorse my work?')}&body=${encodeURIComponent(message)}`} style={{ textAlign: 'center', border: '1px solid #D8D9DD', borderRadius: 4, padding: 11, fontSize: 13, fontWeight: 600, color: '#2C2F35', textDecoration: 'none' }}>Email</a>
                        </div>
                        <p style={{ fontSize: 12, color: '#8C8F96', margin: '12px 0 0', lineHeight: 1.5 }}>You'll see their answer on your dashboard and profile. You can copy the link again from the dashboard.</p>
                        <button onClick={onClose} style={{ marginTop: 16, width: '100%', border: '1px solid #DDDDE1', background: '#FFFFFF', fontWeight: 600, fontSize: 13, padding: 12, borderRadius: 6, cursor: 'pointer' }}>Done</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EndorsementModal;
