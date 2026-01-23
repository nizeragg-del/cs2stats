import { supabase } from './src/lib/supabase';
import { matchQueue } from './src/lib/queue';

async function requeuePending() {
    console.log('Buscando partidas pendentes...');

    const { data: pendingMatches, error } = await supabase
        .from('matches')
        .select('*')
        .eq('status', 'pending');

    if (error) {
        console.error('Erro ao buscar partidas:', error);
        return;
    }

    if (!pendingMatches || pendingMatches.length === 0) {
        console.log('Nenhuma partida pendente encontrada.');
        return;
    }

    console.log(`Encontradas ${pendingMatches.length} partidas. Enviando para a fila...`);

    for (const match of pendingMatches) {
        await matchQueue.add('process-demo', {
            match_id: match.id,
            steamid64: match.steamid64,
            demo_url: match.demo_url
        });
        console.log(`Partida ${match.id} re-enfileirada.`);
    }

    console.log('Processo finalizado! O Worker deve começar a processar em instantes.');
    process.exit(0);
}

requeuePending();
