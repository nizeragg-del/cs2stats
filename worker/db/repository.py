from supabase import create_client, Client
from config import config
import logging

logger = logging.getLogger(__name__)

class Repository:
    def __init__(self):
        self.supabase: Client = create_client(config.SUPABASE_URL, config.SUPABASE_ANON_KEY)

    def update_match_status(self, match_id, status):
        try:
            self.supabase.table("matches").update({"status": status}).eq("id", match_id).execute()
            return True
        except Exception as e:
            logger.error(f"Error updating match status: {e}")
            return False

    def save_stats(self, match_id, player_stats_list, weapon_stats_list, map_name=None):
        try:
            # 1. Update match status to done and set map
            update_data = {"status": "done"}
            if map_name:
                update_data["map"] = map_name
            self.supabase.table("matches").update(update_data).eq("id", match_id).execute()
            
            # 2. Add player stats
            if player_stats_list:
                # Prepare data for bulk insert
                p_data = []
                for stats in player_stats_list:
                    p_data.append({
                        "match_id": match_id,
                        "steamid64": stats['steamid64'],
                        "kills": stats['kills'],
                        "deaths": stats['deaths'],
                        "assists": stats['assists'],
                        "headshots": stats['headshots'],
                        "hs_percent": stats['hs_percent'],
                        "total_rounds": stats['total_rounds'],
                        "kd_ratio": stats['kd_ratio'],
                        "adr": stats.get('adr', 0),
                        "rating": stats.get('rating', 0)
                    })
                self.supabase.table("player_stats").insert(p_data).execute()
            
            # 3. Add weapon stats
            if weapon_stats_list:
                w_data = []
                for w_stats in weapon_stats_list:
                    w_data.append({
                        "match_id": match_id,
                        "steamid64": w_stats['steamid64'],
                        "weapon_name": w_stats['weapon_name'],
                        "kills": w_stats['kills'],
                        "headshots": w_stats['headshots'],
                        "damage": w_stats.get('damage', 0),
                        "shots_fired": w_stats.get('shots_fired', 0),
                        "hits_head": w_stats.get('hits_head', 0),
                        "hits_chest": w_stats.get('hits_chest', 0),
                        "hits_stomach": w_stats.get('hits_stomach', 0),
                        "hits_arms": w_stats.get('hits_arms', 0),
                        "hits_legs": w_stats.get('hits_legs', 0)
                    })
                self.supabase.table("weapon_stats").insert(w_data).execute()
                
            return True
        except Exception as e:
            logger.error(f"Error saving stats: {e}")
            raise e
