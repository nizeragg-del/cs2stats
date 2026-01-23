'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { supabase } from '@/lib/supabase';
import HitgroupSilhouette from '@/components/HitgroupSilhouette';

export default function Dashboard() {
    const { data: session } = useSession();
    const steamId = (session?.user as any)?.steamId;

    const [stats, setStats] = useState<any>(null);
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [importing, setImporting] = useState(false);

    const [showConfig, setShowConfig] = useState(false);
    const [authCode, setAuthCode] = useState('');
    const [sharingCode, setSharingCode] = useState('');
    const [manualLink, setManualLink] = useState('');
    const [weaponStats, setWeaponStats] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState<'weapons' | 'matches'>('weapons');
    const [selectedWeapon, setSelectedWeapon] = useState<string>('Geral');

    const fetchDashboardData = useCallback(async () => {
        if (!steamId) return;

        setLoading(true);
        try {
            // Buscar config do usuário
            const { data: config } = await supabase
                .from('user_configs')
                .select('*')
                .eq('steamid64', steamId)
                .single();

            if (config) {
                setAuthCode(config.match_auth_code || '');
                setSharingCode(config.match_sharing_code || '');
            }

            // 1. Buscar partidas
            const { data: matchesData } = await supabase
                .from('matches')
                .select('*')
                .eq('steamid64', steamId)
                .order('created_at', { ascending: false });

            setMatches(matchesData || []);

            // 2. Buscar estatísticas agregadas de jogadores
            const { data: playerStats } = await supabase
                .from('player_stats')
                .select('*')
                .eq('steamid64', steamId);

            // 3. Buscar estatísticas de armas
            const { data: wStats } = await supabase
                .from('weapon_stats')
                .select('*')
                .eq('steamid64', steamId);

            // Group weapon stats by name to avoid repetition
            if (wStats) {
                const grouped: any[] = [];
                wStats.forEach(item => {
                    const existing = grouped.find(g => g.weapon_name === item.weapon_name);
                    if (existing) {
                        existing.kills += item.kills;
                        existing.headshots += item.headshots;
                        existing.shots_fired = (existing.shots_fired || 0) + (item.shots_fired || 0);
                        existing.damage = (existing.damage || 0) + (item.damage || 0);
                        existing.hits = (existing.hits || 0) + (item.hits || 0);
                        // Fix: Aggregate hitgroup hits
                        existing.hits_head = (existing.hits_head || 0) + (item.hits_head || 0);
                        existing.hits_chest = (existing.hits_chest || 0) + (item.hits_chest || 0);
                        existing.hits_stomach = (existing.hits_stomach || 0) + (item.hits_stomach || 0);
                        existing.hits_arms = (existing.hits_arms || 0) + (item.hits_arms || 0);
                        existing.hits_legs = (existing.hits_legs || 0) + (item.hits_legs || 0);
                    } else {
                        grouped.push({ ...item });
                    }
                });
                setWeaponStats(grouped);
            }

            if (playerStats && playerStats.length > 0) {
                const totalKills = playerStats.reduce((acc, curr) => acc + curr.kills, 0);
                const totalDeaths = playerStats.reduce((acc, curr) => acc + curr.deaths, 0);
                const totalHeadshots = playerStats.reduce((acc, curr) => acc + curr.headshots, 0);
                const totalDmg = playerStats.reduce((acc, curr) => acc + (curr.adr * curr.total_rounds), 0);
                const totalRounds = playerStats.reduce((acc, curr) => acc + curr.total_rounds, 0);

                const avgHs = totalKills > 0 ? (totalHeadshots / totalKills * 100).toFixed(1) : "0";
                const kd = totalDeaths > 0 ? (totalKills / totalDeaths).toFixed(2) : totalKills.toFixed(2);
                const rating = playerStats.reduce((acc, curr) => acc + curr.rating, 0) / playerStats.length;
                const adr = totalRounds > 0 ? (totalDmg / totalRounds).toFixed(1) : "0";

                setStats({
                    totalMatches: matchesData?.length || 0,
                    totalKills,
                    hsPercent: avgHs,
                    kd,
                    rating: rating.toFixed(2),
                    adr,
                    status: matchesData?.[0]?.status || 'Pronto'
                });
            } else {
                setStats({
                    totalMatches: matchesData?.length || 0,
                    totalKills: 0,
                    hsPercent: "0",
                    kd: "0.00",
                    rating: "0.00",
                    adr: "0.0",
                    status: matchesData?.[0]?.status || 'Nenhuma partida'
                });
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    }, [steamId]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const handleSaveConfig = async () => {
        if (!steamId) return;
        try {
            await supabase.from('user_configs').upsert({
                steamid64: steamId,
                match_auth_code: authCode,
                match_sharing_code: sharingCode,
                updated_at: new Date().toISOString()
            });
            alert('Configuração salva!');
            setShowConfig(false);
        } catch (e) {
            alert('Erro ao salvar.');
        }
    };

    const handleImport = async () => {
        if (!steamId) return;
        setImporting(true);
        try {
            const res = await fetch('/api/import', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    steamid64: steamId,
                    demo_url: manualLink || undefined
                })
            });
            const data = await res.json();
            if (data.message) {
                alert('Importação iniciada! Buscando dados reais da Valve...');
                setManualLink('');
                setTimeout(fetchDashboardData, 3000);
            } else {
                alert('Erro: ' + (data.error || 'Falha ao iniciar'));
            }
        } catch (error) {
            alert('Erro ao iniciar importação.');
        } finally {
            setImporting(false);
        }
    };

    if (!session) {
        return <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>Por favor, faça login com a Steam para acessar seu dashboard.</div>;
    }

    if (loading && !stats) {
        return <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>Carregando estatísticas profissionais...</div>;
    }

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            {/* Header com Config */}
            <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h2 style={{ fontSize: '2rem', color: 'white' }}>Seu Dashboard</h2>
                    <p style={{ color: '#94a3b8' }}>Bem-vindo, {session?.user?.name}</p>
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', alignItems: 'center' }}>
                        <small style={{ color: '#444' }}>SteamID: {steamId}</small>
                        <button
                            onClick={() => setShowConfig(true)}
                            style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: '0.75rem', textDecoration: 'underline' }}
                        >
                            Configurar Sincronização
                        </button>
                    </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <input
                            type="text"
                            placeholder="Link da demo (.dem.bz2)"
                            value={manualLink}
                            onChange={(e) => setManualLink(e.target.value)}
                            className="glass"
                            style={{ padding: '0.5rem 1rem', border: '1px solid #334155', borderRadius: '8px', width: '250px', fontSize: '0.875rem' }}
                        />
                        <button
                            className="btn-steam"
                            onClick={handleImport}
                            disabled={importing}
                            style={{
                                backgroundColor: importing ? '#444' : 'var(--primary)',
                                border: 'none',
                                opacity: importing ? 0.7 : 1,
                                whiteSpace: 'nowrap'
                            }}
                        >
                            {importing ? 'Importando...' : 'Importar Partida Real'}
                        </button>
                    </div>
                    <p style={{ fontSize: '0.7rem', color: '#64748b' }}>Insira o link da demo ou configure a sincronização automática abaixo</p>
                </div>
            </header>

            {/* Banner Estilo CSStats */}
            <div style={{
                backgroundColor: 'rgba(251, 146, 60, 0.1)',
                borderLeft: '4px solid #fb923c',
                padding: '1.5rem',
                borderRadius: '8px',
                marginBottom: '2rem',
                display: 'flex',
                gap: '2rem',
                alignItems: 'center'
            }}>
                <div style={{ flex: 1 }}>
                    <h4 style={{ color: '#fb923c', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        ⚠️ Rastreamento Automático (Estilo CSStats.gg)
                    </h4>
                    <p style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>
                        Insira seus códigos para que o bot busque suas partidas sozinho.
                    </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '300px' }}>
                    <input
                        placeholder="CSGO-XXXXX-XXXXX-..."
                        className="glass"
                        style={{ padding: '0.5rem', fontSize: '0.75rem' }}
                        value={sharingCode}
                        onChange={(e) => setSharingCode(e.target.value)}
                    />
                    <input
                        placeholder="Game Authentication Code"
                        className="glass"
                        style={{ padding: '0.5rem', fontSize: '0.75rem' }}
                        value={authCode}
                        onChange={(e) => setAuthCode(e.target.value)}
                    />
                    <button className="btn-steam" style={{ padding: '0.5rem', fontSize: '0.75rem' }} onClick={handleSaveConfig}>
                        Salvar e Ativar Bot
                    </button>
                </div>
            </div>

            {/* Premium Stats RINGS */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 2fr',
                gap: '2rem',
                marginBottom: '3rem'
            }}>
                {/* K/D Ring */}
                <div className="glass" style={{ padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '1rem' }}>K/D RATIO</p>
                    <div style={{
                        width: '120px',
                        height: '120px',
                        borderRadius: '50%',
                        border: '8px solid rgba(255,255,255,0.05)',
                        borderTop: '8px solid #22c55e',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative'
                    }}>
                        <div style={{ textAlign: 'center' }}>
                            <span style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats?.kd}</span>
                            <div style={{ fontSize: '0.75rem', color: '#22c55e' }}>K/D</div>
                        </div>
                    </div>
                </div>

                {/* Rating Ring */}
                <div className="glass" style={{ padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '1rem' }}>HLTV RATING</p>
                    <div style={{
                        width: '120px',
                        height: '120px',
                        borderRadius: '50%',
                        border: '8px solid rgba(255,255,255,0.05)',
                        borderTop: '8px solid #ef4444',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <div style={{ textAlign: 'center' }}>
                            <span style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats?.rating}</span>
                            <div style={{ fontSize: '0.75rem', color: '#ef4444' }}>Rating</div>
                        </div>
                    </div>
                </div>

                {/* Accuracy Summary */}
                <div className="glass" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                        <div>
                            <p style={{ color: '#64748b', fontSize: '0.75rem' }}>% HEADSHOT</p>
                            <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{stats?.hsPercent}%</p>
                        </div>
                        <div>
                            <p style={{ color: '#64748b', fontSize: '0.75rem' }}>ADR</p>
                            <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{stats?.adr}</p>
                        </div>
                        <div>
                            <p style={{ color: '#64748b', fontSize: '0.75rem' }}>PARTIDAS</p>
                            <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{stats?.totalMatches}</p>
                        </div>
                    </div>
                    {/* Graph area Placeholder */}
                    <div style={{ marginTop: '2rem', height: '60px', background: 'rgba(255,255,255,0.02)', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#334155', fontSize: '0.75rem' }}>
                        Performance Tendency Grid
                    </div>
                </div>
            </div>

            {/* Relatório Consolidado com Navegação por Abas */}
            <div className="glass" style={{ padding: '0', overflow: 'hidden', marginBottom: '3rem' }}>
                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <button
                        onClick={() => setActiveTab('weapons')}
                        style={{
                            padding: '1.25rem 2rem',
                            background: activeTab === 'weapons' ? 'rgba(59, 130, 246, 0.05)' : 'none',
                            border: 'none',
                            color: activeTab === 'weapons' ? 'var(--primary)' : '#64748b',
                            borderBottom: activeTab === 'weapons' ? '2px solid var(--primary)' : 'none',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '0.9rem',
                            transition: 'all 0.2s',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        🔫 Estatísticas de Armas
                    </button>
                    <button
                        onClick={() => setActiveTab('matches')}
                        style={{
                            padding: '1.25rem 2rem',
                            background: activeTab === 'matches' ? 'rgba(59, 130, 246, 0.05)' : 'none',
                            border: 'none',
                            color: activeTab === 'matches' ? 'var(--primary)' : '#64748b',
                            borderBottom: activeTab === 'matches' ? '2px solid var(--primary)' : 'none',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '0.9rem',
                            transition: 'all 0.2s',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        📜 Histórico Real
                    </button>
                </div>

                <div style={{ padding: '2rem' }}>
                    {activeTab === 'weapons' ? (
                        <div>
                            {/* Global Hitgroup View */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '300px 1fr',
                                gap: '2rem',
                                background: 'rgba(30, 41, 59, 0.4)',
                                padding: '2rem',
                                borderRadius: '12px',
                                border: '1px solid rgba(255,255,255,0.05)',
                                marginBottom: '2rem',
                                alignItems: 'center'
                            }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ transform: 'scale(1.8)', margin: '40px 0' }}>
                                        {(() => {
                                            const data = selectedWeapon === 'Geral'
                                                ? weaponStats.reduce((acc, curr) => ({
                                                    hits_head: (acc.hits_head || 0) + (curr.hits_head || 0),
                                                    hits_chest: (acc.hits_chest || 0) + (curr.hits_chest || 0),
                                                    hits_stomach: (acc.hits_stomach || 0) + (curr.hits_stomach || 0),
                                                    hits_arms: (acc.hits_arms || 0) + (curr.hits_arms || 0),
                                                    hits_legs: (acc.hits_legs || 0) + (curr.hits_legs || 0)
                                                }), {})
                                                : weaponStats.find(w => w.weapon_name === selectedWeapon) || {};

                                            return (
                                                <HitgroupSilhouette
                                                    size={100}
                                                    hits={{
                                                        head: data.hits_head || 0,
                                                        chest: data.hits_chest || 0,
                                                        stomach: data.hits_stomach || 0,
                                                        arms: data.hits_arms || 0,
                                                        legs: data.hits_legs || 0
                                                    }}
                                                />
                                            );
                                        })()}
                                    </div>
                                    <span style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Heatmap de Precisão</span>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <h3 style={{ margin: 0, fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            🎯 Análise {selectedWeapon === 'Geral' ? 'Global' : `da ${selectedWeapon}`}
                                        </h3>
                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                            <button
                                                onClick={() => setSelectedWeapon('Geral')}
                                                style={{
                                                    padding: '0.5rem 1rem',
                                                    borderRadius: '6px',
                                                    border: '1px solid ' + (selectedWeapon === 'Geral' ? 'var(--primary)' : 'rgba(255,255,255,0.1)'),
                                                    background: selectedWeapon === 'Geral' ? 'rgba(59, 130, 246, 0.1)' : 'none',
                                                    color: selectedWeapon === 'Geral' ? 'var(--primary)' : '#94a3b8',
                                                    cursor: 'pointer',
                                                    fontSize: '0.8rem'
                                                }}
                                            >Geral</button>
                                            {weaponStats.map(w => (
                                                <button
                                                    key={w.weapon_name}
                                                    onClick={() => setSelectedWeapon(w.weapon_name)}
                                                    style={{
                                                        padding: '0.5rem 1rem',
                                                        borderRadius: '6px',
                                                        border: '1px solid ' + (selectedWeapon === w.weapon_name ? 'var(--primary)' : 'rgba(255,255,255,0.1)'),
                                                        background: selectedWeapon === w.weapon_name ? 'rgba(59, 130, 246, 0.1)' : 'none',
                                                        color: selectedWeapon === w.weapon_name ? 'var(--primary)' : '#94a3b8',
                                                        cursor: 'pointer',
                                                        fontSize: '0.8rem'
                                                    }}
                                                >{w.weapon_name}</button>
                                            ))}
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                                        {(() => {
                                            const data = selectedWeapon === 'Geral'
                                                ? weaponStats.reduce((acc, curr) => ({
                                                    shots_fired: (acc.shots_fired || 0) + (curr.shots_fired || 0),
                                                    damage: (acc.damage || 0) + (curr.damage || 0),
                                                    kills: (acc.kills || 0) + (curr.kills || 0),
                                                    headshots: (acc.headshots || 0) + (curr.headshots || 0),
                                                    hits: (acc.hits_head || 0) + (acc.hits_chest || 0) + (acc.hits_stomach || 0) + (acc.hits_arms || 0) + (acc.hits_legs || 0) +
                                                        (curr.hits_head || 0) + (curr.hits_chest || 0) + (curr.hits_stomach || 0) + (curr.hits_arms || 0) + (curr.hits_legs || 0)
                                                }), { hits_head: 0, hits_chest: 0, hits_stomach: 0, hits_arms: 0, hits_legs: 0 })
                                                : weaponStats.find(w => w.weapon_name === selectedWeapon) || {};

                                            const totalHits = (data.hits_head || 0) + (data.hits_chest || 0) + (data.hits_stomach || 0) + (data.hits_arms || 0) + (data.hits_legs || 0);
                                            const accuracy = data.shots_fired > 0 ? ((totalHits / data.shots_fired) * 100).toFixed(1) : "0";
                                            const hsRel = data.kills > 0 ? ((data.headshots / data.kills) * 100).toFixed(0) : "0";

                                            return (
                                                <>
                                                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                                                        <div style={{ color: '#64748b', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '4px' }}>Precisão</div>
                                                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{accuracy}%</div>
                                                    </div>
                                                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                                                        <div style={{ color: '#64748b', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '4px' }}>Dano Total</div>
                                                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{(data.damage || 0).toLocaleString()}</div>
                                                    </div>
                                                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                                                        <div style={{ color: '#64748b', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '4px' }}>Disparos</div>
                                                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{(data.shots_fired || 0).toLocaleString()}</div>
                                                    </div>
                                                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                                                        <div style={{ color: '#64748b', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '4px' }}>Kills Headshot</div>
                                                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#fbbf24' }}>{hsRel}%</div>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </div>
                                </div>
                            </div>

                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ textAlign: 'left', borderBottom: '1px solid #334155', color: '#94a3b8', fontSize: '0.75rem' }}>
                                            <th style={{ padding: '1rem' }}>ARMA</th>
                                            <th style={{ padding: '1rem' }}>KILLS</th>
                                            <th style={{ padding: '1rem' }}>HS%</th>
                                            <th style={{ padding: '1rem' }}>DISPAROS</th>
                                            <th style={{ padding: '1rem' }}>DANO</th>
                                            <th style={{ padding: '1rem' }}>PRECISÃO</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {weaponStats.length === 0 ? (
                                            <tr><td colSpan={6} style={{ padding: '30px 0', textAlign: 'center', color: '#64748b' }}>Aguardando primeira partida para gerar dados granulares por arma...</td></tr>
                                        ) : (
                                            weaponStats.map((w, idx) => {
                                                const totalHits = (w.hits_head || 0) + (w.hits_chest || 0) + (w.hits_stomach || 0) + (w.hits_arms || 0) + (w.hits_legs || 0);
                                                const acc = w.shots_fired > 0 ? ((totalHits / w.shots_fired) * 100).toFixed(1) : "0";
                                                const hsPct = w.kills > 0 ? ((w.headshots / w.kills) * 100).toFixed(0) : "0";
                                                return (
                                                    <tr
                                                        key={idx}
                                                        onClick={() => setSelectedWeapon(w.weapon_name)}
                                                        style={{
                                                            borderBottom: '1px solid rgba(255,255,255,0.02)',
                                                            fontSize: '0.9rem',
                                                            cursor: 'pointer',
                                                            background: selectedWeapon === w.weapon_name ? 'rgba(59, 130, 246, 0.03)' : 'none',
                                                            transition: 'background 0.2s'
                                                        }}
                                                    >
                                                        <td style={{ padding: '1rem', fontWeight: 'bold' }}>{w.weapon_name}</td>
                                                        <td style={{ padding: '1rem' }}>{w.kills}</td>
                                                        <td style={{ padding: '1rem' }}>{hsPct}%</td>
                                                        <td style={{ padding: '1rem' }}>{w.shots_fired || 0}</td>
                                                        <td style={{ padding: '1rem' }}>{w.damage || 0}</td>
                                                        <td style={{ padding: '1rem' }}>{acc}%</td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)', color: '#94a3b8', fontSize: '0.75rem' }}>
                                        <th style={{ padding: '1rem' }}>ID/MAPA</th>
                                        <th style={{ padding: '1rem' }}>STATUS</th>
                                        <th style={{ padding: '1rem' }}>DATA</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {matches.length === 0 ? (
                                        <tr><td colSpan={3} style={{ padding: '30px 0', textAlign: 'center', color: '#64748b' }}>Nenhuma partida encontrada.</td></tr>
                                    ) : (
                                        matches.map((m) => (
                                            <tr key={m.id} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                                                <td style={{ padding: '1rem', fontWeight: 'bold' }}>{m.map || m.match_external_id}</td>
                                                <td style={{ padding: '1rem' }}>
                                                    <span style={{
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '4px',
                                                        fontSize: '0.75rem',
                                                        background: m.status === 'done' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(251, 146, 60, 0.1)',
                                                        color: m.status === 'done' ? 'var(--success)' : (m.status === 'processing' ? '#fb923c' : 'var(--danger)')
                                                    }}>
                                                        {m.status.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '1rem', color: '#64748b' }}>{new Date(m.match_date || m.created_at).toLocaleDateString('pt-BR')}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
