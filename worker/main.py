import asyncio
import logging
from bullmq import Worker
from jobs.process_match import process_match_job
from config import config

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

async def process(job, job_id):
    logger.info(f"Processing job {job_id} with data: {job.data}")
    # BullMQ data structure usually has the payload in job.data
    success = process_match_job(job.data)
    if not success:
        raise Exception(f"Failed to process match {job.data.get('match_id')}")
    return {"status": "completed"}

async def main():
    logger.info("Starting CS2 Worker (BullMQ)...")
    
    # REDIS_URL format for bullmq-python
    redis_url = config.REDIS_URL
    is_tls = redis_url.startswith("rediss://")
    
    # Extrair host, port, password da URL
    # Ex: rediss://default:password@host:port
    from urllib.parse import urlparse
    parsed = urlparse(redis_url)
    
    worker = Worker("match-imports", process, {
        "connection": {
            "host": parsed.hostname,
            "port": parsed.port or 6379,
            "username": parsed.username or "default",
            "password": parsed.password,
            "ssl": is_tls
        }
    })

    logger.info(f"Worker listening on queue: match-imports at {parsed.hostname}:{parsed.port or 6379}")
    
    # Keep the worker running
    while True:
        await asyncio.sleep(1)

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("Worker stopped by user")
