import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const AMBER = '#F9AD16';
const field = { width: '100%', border: '1px solid #D5D5DA', borderRadius: 6, padding: '12px 14px', fontSize: 16, fontFamily: 'inherit', boxSizing: 'border-box', lineHeight: 1.5 };
const label = { display: 'block', fontSize: 14, fontWeight: 600, color: '#23262C', margin: '20px 0 4px' };
const hint = { fontSize: 13, color: '#6B6E75', margin: '0 0 8px' };

// Public page the endorser opens from the link. No account, no app chrome:
// three questions, then the answer goes straight onto the candidate's profile.
const Endorse = () => {
    const { token } = useParams();
    const [req, setReq] = useState(undefined);
    const [form, setForm] = useState({ role: '', owned: '', strength: '', again: '' });
    const [state, setState] = useState('form');
    const [error, setError] = useState('');

    useEffect(() => {
        supabase.rpc('get_endorsement_request', { p_token: token }).then(({ data }) => setReq(data?.[0] || null));
    }, [token]);

    const send = async (decline) => {
        setError('');
        if (!decline && (form.owned.trim().length < 20 || form.strength.trim().length < 20)) { setError('Please write at least a sentence for the first two questions.'); return; }
        setState('sending');
        const { data, error: err } = await supabase.rpc('submit_endorsement', { p_token: token, p_decline: decline, p_role: form.role, p_owned: form.owned, p_strength: form.strength, p_again: form.again });
        if (err) { setState('form'); setError('Something went wrong. Please try again.'); return; }
        if (data === 'too_short') { setState('form'); setError('Please write at least a sentence for the first two questions.'); return; }
        setState(data === 'declined' ? 'declined' : data === 'completed' ? 'done' : 'answered');
    };

    const candidate = (req?.candidate_name || '').trim();
    const first = (candidate || 'They').split(' ')[0];
    const wrap = (children) => (
        <main style={{ minHeight: '100vh', background: '#F7F7F8', padding: '28px 16px 48px' }}>
            <div style={{ maxWidth: 560, margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                    <span style={{ background: 'linear-gradient(160deg, #FFC02E, #EE7D0E)', color: '#FFFFFF', fontWeight: 700, fontSize: 13, padding: '6px 10px', borderRadius: 3 }}>Work Hive</span>
                    <span style={{ fontSize: 12.5, color: '#6B6E75' }}>Endorsements from people who saw the work</span>
                </div>
                <div style={{ background: '#FFFFFF', border: '1px solid #E7E7EA', borderRadius: 8, padding: '24px 20px' }}>{children}</div>
            </div>
        </main>
    );

    if (req === undefined) return wrap(<p style={{ margin: 0, color: '#6B6E75' }}>Loading…</p>);
    if (req === null) return wrap(<><h1 style={{ fontSize: 20, margin: 0 }}>This link isn't valid</h1><p style={{ color: '#6B6E75' }}>Check you copied the whole link, or ask for a new one.</p></>);
    if (state === 'done') return wrap(<><h1 style={{ fontSize: 22, margin: 0 }}>Thank you</h1><p style={{ color: '#4B4E55', lineHeight: 1.6 }}>Your endorsement is now on {first}'s profile{req.job_title ? `, attached to the ${req.job_title} application` : ''}. You can close this page.</p></>);
    if (state === 'declined') return wrap(<><h1 style={{ fontSize: 22, margin: 0 }}>No problem</h1><p style={{ color: '#4B4E55', lineHeight: 1.6 }}>We've let {first} know you'd rather not. Nothing else is shared.</p></>);
    if (req.status !== 'pending' || state === 'answered') return wrap(<><h1 style={{ fontSize: 20, margin: 0 }}>Already answered</h1><p style={{ color: '#6B6E75' }}>This request has already been answered. Thank you.</p></>);

    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
    return wrap(
        <form onSubmit={(e) => { e.preventDefault(); send(false); }}>
            <h1 style={{ fontSize: 22, lineHeight: 1.3, margin: 0 }}>Hi {req.endorser_name.split(' ')[0]}, {candidate || 'a colleague'} asked for your endorsement</h1>
            <p style={{ color: '#4B4E55', lineHeight: 1.6, margin: '10px 0 0' }}>
                {req.job_title ? <>They're applying for <b>{req.job_title}</b>{req.company ? <> at <b>{req.company}</b></> : null}. </> : null}
                They described you as: <i>{req.relationship}</i>.
            </p>
            {req.note && <blockquote style={{ margin: '14px 0 0', padding: '10px 14px', borderLeft: `3px solid ${AMBER}`, background: '#FFF8E6', color: '#4B4E55', lineHeight: 1.55 }}>{req.note}</blockquote>}
            <p style={{ fontSize: 13, color: '#6B6E75', margin: '14px 0 0' }}>About two minutes. No account needed. Your name and answers are shown on their profile.</p>

            <label style={label} htmlFor="e-role">Your role when you worked together</label>
            <input id="e-role" style={field} value={form.role} onChange={set('role')} maxLength={120} placeholder="e.g. Engineering manager" />

            <label style={label} htmlFor="e-owned">What did {first} own or deliver?</label>
            <p style={hint}>A specific project or result is most useful.</p>
            <textarea id="e-owned" style={field} rows={4} value={form.owned} onChange={set('owned')} maxLength={800} required />

            <label style={label} htmlFor="e-strength">What is {first} strongest at, in your words?</label>
            <p style={hint}>This is the line employers will read first.</p>
            <textarea id="e-strength" style={field} rows={4} value={form.strength} onChange={set('strength')} maxLength={800} required />

            <label style={label} htmlFor="e-again">Would you work with {first} again? <span style={{ fontWeight: 400, color: '#8C8F96' }}>(optional)</span></label>
            <textarea id="e-again" style={field} rows={3} value={form.again} onChange={set('again')} maxLength={800} />

            {error && <p role="alert" style={{ color: '#B4483A', fontSize: 14, margin: '14px 0 0' }}>{error}</p>}
            <button type="submit" disabled={state === 'sending'} style={{ marginTop: 22, width: '100%', border: 0, background: AMBER, color: '#241A00', fontWeight: 700, fontSize: 16, padding: 15, borderRadius: 6, cursor: 'pointer' }}>{state === 'sending' ? 'Sending…' : 'Send endorsement'}</button>
            <button type="button" onClick={() => send(true)} disabled={state === 'sending'} style={{ marginTop: 10, width: '100%', border: 0, background: 'none', color: '#6B6E75', fontSize: 14, padding: 12, cursor: 'pointer', textDecoration: 'underline' }}>I'd rather not</button>
        </form>
    );
};

export default Endorse;
