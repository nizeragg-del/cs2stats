import os
import logging
from services.demo_downloader import DemoDownloader
from services.demo_parser import CS2DemoParser
from services.stats_aggregator import StatsAggregator
from db.repository import Repository
from utils.file_manager import FileManager
from config import config

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def process_match_job(payload):
    """
    Main job function called by RQ.
    Payload format: {"match_id": "uuid", "steamid64": "...", "demo_url": "..."}
    """
    match_id = payload.get("match_id")
    demo_url = payload.get("demo_url")
    
    if not match_id or not demo_url:
        logger.error(f"Invalid job payload: {payload}")
        return False

    repo = Repository()
    demo_path = None
    
    try:
        # 1. Update status to processing
        logger.info(f"Starting job for match {match_id}")
        repo.update_match_status(match_id, "processing")
        
        # MOCK LOGIC FOR TESTING
        if "example.com" in demo_url:
            logger.info("Example URL detected. Generating mock stats for testing.")
            import random
            
            maps = ["de_mirage", "de_inferno", "de_nuke", "de_ancient", "de_anubis", "de_vertigo", "de_overpass"]
            selected_map = random.choice(maps)
            
            p_stats = [
                {
                    "steamid64": payload.get("steamid64"),
                    "kills": random.randint(15, 30),
                    "deaths": random.randint(10, 20),
                    "assists": random.randint(2, 8),
                    "headshots": random.randint(5, 15),
                    "hs_percent": random.uniform(30, 60),
                    "total_rounds": 24,
                    "kd_ratio": 1.5
                }
            ]
            
            possible_weapons = [
                ("AK-47", 10, 5), ("M4A1", 8, 4), ("AWP", 5, 1), 
                ("Glock-18", 2, 2), ("USP-S", 3, 3), ("Desert Eagle", 4, 3)
            ]
            random.shuffle(possible_weapons)
            
            w_stats = []
            for name, k, hs in possible_weapons[:3]:
                w_k = random.randint(2, k)
                w_hs = random.randint(1, min(w_k, hs))
                w_shots = w_k * random.randint(5, 15)
                w_dmg = w_k * random.randint(80, 120)
                
                # Mock high-intensity hitgroups
                w_stats.append({
                    "steamid64": payload.get("steamid64"),
                    "weapon_name": name,
                    "kills": w_k,
                    "headshots": w_hs,
                    "damage": w_dmg,
                    "shots_fired": w_shots,
                    "hits_head": w_hs,
                    "hits_chest": random.randint(w_k, w_k * 2),
                    "hits_stomach": random.randint(1, w_k),
                    "hits_arms": random.randint(1, w_k),
                    "hits_legs": random.randint(0, w_k // 2)
                })
                
            repo.save_stats(match_id, p_stats, w_stats, map_name=selected_map)
            return True

        # 2. Download demo
        filename = f"{match_id}.dem"
        destination = os.path.join(config.TEMP_STORAGE_PATH, filename)
        demo_path = DemoDownloader.download(demo_url, destination)
        
        # 3. Parse demo
        parser = CS2DemoParser(demo_path)
        raw_data = parser.parse()
        
        # 4. Aggregate stats
        p_stats, w_stats = StatsAggregator.aggregate(raw_data)
        
        # Extract map name if available
        map_name = raw_data.get("header", {}).get("map_name", "Unknown")
        
        # 5. Save to DB (this also updates status to 'done')
        repo.save_stats(match_id, p_stats, w_stats, map_name=map_name)
        
        logger.info(f"Successfully processed match {match_id}")
        return True
        
    except Exception as e:
        logger.error(f"Error processing match {match_id}: {str(e)}")
        repo.update_match_status(match_id, "failed")
        return False
        
    finally:
        # 6. Cleanup
        if demo_path:
            FileManager.cleanup(demo_path)
            # Also cleanup .tmp if any
            FileManager.cleanup(demo_path + ".tmp")
