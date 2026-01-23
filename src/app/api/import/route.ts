import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { matchQueue } from '@/lib/queue';
import { logger } from '../../../lib/logger';

export async function POST(req: Request) {
    try {
        const { steamid64, demo_url } = await req.json();

        if (!steamid64) {
            return NextResponse.json({ error: 'SteamID64 is required' }, { status: 400 });
        }

        let finalDemoUrl = demo_url;
        let matchExternalId = `cs2_match_${Date.now()}`;

        // Se não houver link manual, futuramente buscaremos na Steam API
        if (!finalDemoUrl) {
            return NextResponse.json({ error: 'Manual demo URL is required until auto-sync is implemented' }, { status: 400 });
        } else {
            // Extrair ID do link se for link valve
            const match = finalDemoUrl.match(/\/(\d+_\d+)\.dem\.bz2/);
            if (match) matchExternalId = `valve_${match[1]}`;
        }

        const { data: match, error } = await supabase
            .from('matches')
            .insert([
                {
                    steamid64,
                    match_external_id: matchExternalId,
                    demo_url: finalDemoUrl,
                    status: 'pending'
                }
            ])
            .select()
            .single();

        if (error) throw error;

        // Enfileirar para o worker Python
        console.log(`Enfileirando job para match: ${match.id}`);
        await matchQueue.add('process-demo', {
            match_id: match.id,
            steamid64,
            demo_url: finalDemoUrl
        });
        console.log('Job enfileirado com sucesso!');

        return NextResponse.json({
            message: 'Match import initiated',
            matchId: match.id
        });

    } catch (error: any) {
        console.error('Import error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
