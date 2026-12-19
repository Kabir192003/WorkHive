import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import EndorsementModal, { endorseLink } from './EndorsementModal';

const STATE = {
    pending: { label: 'Waiting', color: '#9A6A00', bg: '#FFF6E2' },
    completed: { label: 'Endorsed you', color: '#2E7D53', bg: '#EAF6EF' },
    declined: { label: 'Declined', color: '#B4483A', bg: '#FBEDEB' },
};

// The candidate's real requests: who was asked, for which job, and whether they answered.
const EndorsementRequests = () => {
    const { user } = useAuth();
    const [rows, setRows] = useState(null);
    const [open, setOpen] = useState(false);
    const [copied, setCopied] = useState(null);

    const load = useCallback(() => {
        if (!user) return;
        supabase.from('endorsement_requests').select('id, token, endorser_name, relationship, status, answer_strength, created_at, jobs(title, companies(name))')
            .eq('profile_id', user.id).order('created_at', { ascending: false }).limit(10)
            .then(({ data, error }) => setRows(error ? [] : data || []));
    }, [user]);
    useEffect(load, [load]);

    const copy = async (r) => { try { await navigator.clipboard.writeText(endorseLink(r.token)); setCopied(r.id); } catch { /* clipboard blocked */ } };

    return (
        <section style={{ border: '1px solid #E7E7EA', borderRadius: 5, background: '#FFFFFF', padding: '20px 22px 12px', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>Your endorsement requests</div>
                    <div style={{ fontSize: 12.5, color: '#6B6E75', marginTop: 3 }}>Send a private link to someone you worked with. They answer three questions, no account needed.</div>
                </div>
                <button onClick={() => setOpen(true)} style={{ border: 0, background: '#F9AD16', color: '#241A00', padding: '11px 18px', borderRadius: 3, fontSize: 13, fontWeight: 700, cursor: 'pointer', minHeight: 44 }}>Request an endorsement</button>
            </div>
            {rows && rows.length === 0 && <p style={{ fontSize: 13, color: '#8C8F96', margin: '16px 0 8px' }}>No requests yet. Start with a manager or teammate who saw your best work.</p>}
            {rows?.map((r) => {
                const st = STATE[r.status] || STATE.pending;
                return (
                    <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 0', borderTop: '1px solid #F4F4F5', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 200 }}>
                            <div style={{ fontSize: 13.5 }}><b>{r.endorser_name}</b> <span style={{ color: '#6B6E75' }}>· {r.relationship}</span></div>
                            <div style={{ fontSize: 12, color: '#6B6E75', marginTop: 2 }}>{r.jobs ? `For ${r.jobs.title}${r.jobs.companies?.name ? ` at ${r.jobs.companies.name}` : ''}` : 'For your profile'}</div>
                            {r.status === 'completed' && r.answer_strength && <div style={{ fontSize: 13, color: '#2C2F35', marginTop: 6, fontStyle: 'italic' }}>“{r.answer_strength}”</div>}
                        </div>
                        {r.status === 'pending' && <button onClick={() => copy(r)} style={{ border: '1px solid #D8D9DD', background: '#FFFFFF', padding: '8px 12px', borderRadius: 3, fontSize: 12.5, cursor: 'pointer', minHeight: 36 }}>{copied === r.id ? 'Copied' : 'Copy link'}</button>}
                        <span style={{ fontSize: 11, fontWeight: 600, color: st.color, background: st.bg, padding: '4px 10px', borderRadius: 999 }}>{st.label}</span>
                    </div>
                );
            })}
            {open && <EndorsementModal onClose={() => setOpen(false)} onCreated={load} />}
        </section>
    );
};

export default EndorsementRequests;
