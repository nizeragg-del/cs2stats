const { createClient } = require('@supabase/supabase-js');
const { Queue } = require('bullmq');
const IORedis = require('ioredis');

// Este script assume que as variáveis serão carregadas via flag --env-file do Node.js
async function requeue() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const redisUrl = process.env.REDIS_URL;

    if (!supabaseUrl || !supabaseKey || !redisUrl) {
        console.error('Erro: Variáveis de ambiente não encontradas. Certifique-se de usar o comando correto.');
        process.exit(1);
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const isTls = redisUrl.startsWith('rediss://');
    const connection = new IORedis(redisUrl, {
        maxRetriesPerRequest: null,
        tls: isTls ? { rejectUnauthorized: false } : undefined,
    });

    const matchQueue = new Queue('match-imports', { connection });

    console.log('Buscando partidas pendentes ou com falha no Supabase...');
    const { data: matches, error } = await supabase
        .from('matches')
        .select('*')
        .or('status.eq.pending,status.eq.failed');

    if (error) {
        console.error('Erro no Supabase:', error);
        process.exit(1);
    }

    if (!matches || matches.length === 0) {
        console.log('Nenhuma partida pendente encontrada.');
        process.exit(0);
    }

    console.log(`Encontradas ${matches.length} partidas. Enviando para a fila...`);
    for (const m of matches) {
        await matchQueue.add('process-demo', {
            match_id: m.id,
            steamid64: m.steamid64,
            demo_url: m.demo_url
        });
        console.log(`> Partida ${m.id} re-enfileirada.`);
    }

    console.log('Sucesso! O Worker Python deve começar a trabalhar agora.');
    // Pequena pausa para garantir o envio antes de fechar o redis
    setTimeout(() => process.exit(0), 1000);
}

requeue();
