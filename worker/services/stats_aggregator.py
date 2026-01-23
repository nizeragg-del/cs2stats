import logging
import pandas as pd

logger = logging.getLogger(__name__)

class StatsAggregator:
    @staticmethod
    def aggregate(parsed_data, target_steamid64=None):
        """
        Processes awpy output into structured stats.
        If target_steamid64 is provided, it can filter for that player (but user asked for player stats in general).
        Note: The implementation depends on the exact structure of awpy's CS2 output.
        """
        logger.info("Aggregating statistics from parsed data")
        
        # Typically awpy provides 'kills', 'deaths', 'rounds', etc.
        # This is a simplified version based on common awpy dataframes.
        
        # Using placeholder logic for example, will need adjustment based on specific awpy version/output
        # In actual awpy, data is often accessed via parsed_data["kills"], etc.
        
        player_stats = []
        weapon_stats = []
        
        try:
            # Assume parsed_data is a dict containing DataFrames (or convert from Demo object)
            kills_df = parsed_data.get("kills")
            rounds_df = parsed_data.get("rounds")
            damages_df = parsed_data.get("damages")
            shots_df = parsed_data.get("shots")
            
            if kills_df is None or rounds_df is None:
                raise ValueError("Parsed data missing critical information (kills or rounds)")
            
            # Aggregate total rounds
            total_rounds = len(rounds_df)

            # --- Player Statistics ---
            unique_players = set(kills_df["attacker_steamid"].dropna().unique()) | \
                             set(kills_df["victim_steamid"].dropna().unique())
            
            # Aggregate stats per player
            for steamid in unique_players:
                if steamid == 0 or pd.isna(steamid): continue
                sid = str(int(steamid))
                
                # Basic stats
                k = len(kills_df[kills_df["attacker_steamid"] == steamid])
                d = len(kills_df[kills_df["victim_steamid"] == steamid])
                a = len(kills_df[kills_df["assister_steamid"] == steamid])
                hs = len(kills_df[(kills_df["attacker_steamid"] == steamid) & (kills_df["is_headshot"] == True)])
                
                # ADR and Damage
                p_dmg = 0
                if damages_df is not None:
                    p_dmg = damages_df[damages_df["attacker_steamid"] == steamid]["dmg_health"].sum()
                
                adr = (p_dmg / total_rounds) if total_rounds > 0 else 0
                hs_pct = (hs / k * 100) if k > 0 else 0
                kd = (k / d) if d > 0 else float(k)
                
                # HLTV-like Rating (Simplified formula: (K/R + 0.7*ADR/90 + ...))
                # This is a very basic approximation
                rating = (k/total_rounds if total_rounds > 0 else 0) * 0.5 + (adr/90) * 0.3 + (kd/1.5) * 0.2

                player_stats.append({
                    "steamid64": sid,
                    "kills": int(k),
                    "deaths": int(d),
                    "assists": int(a),
                    "headshots": int(hs),
                    "hs_percent": float(hs_pct),
                    "total_rounds": total_rounds,
                    "kd_ratio": float(kd),
                    "adr": float(adr),
                    "rating": float(rating)
                })
                
                # --- Weapon stats for this player ---
                # Group by weapon to get kills and headshots
                w_kills_grp = kills_df[kills_df["attacker_steamid"] == steamid].groupby("weapon")
                
                # Group by weapon for damage and hits
                w_dmg_grp = None
                if damages_df is not None:
                    w_dmg_grp = damages_df[damages_df["attacker_steamid"] == steamid].groupby(["weapon", "hitgroup"])
                
                # Group by weapon for shots
                w_shots_grp = None
                if shots_df is not None:
                    w_shots_grp = shots_df[shots_df["attacker_steamid"] == steamid].groupby("weapon")

                # Get unique weapons for this player
                player_weapons = set()
                if not kills_df[kills_df["attacker_steamid"] == steamid].empty:
                    player_weapons.update(kills_df[kills_df["attacker_steamid"] == steamid]["weapon"].unique())
                if damages_df is not None and not damages_df[damages_df["attacker_steamid"] == steamid].empty:
                    player_weapons.update(damages_df[damages_df["attacker_steamid"] == steamid]["weapon"].unique())
                
                for weapon in player_weapons:
                    if pd.isna(weapon): continue
                    
                    w_k = len(kills_df[(kills_df["attacker_steamid"] == steamid) & (kills_df["weapon"] == weapon)])
                    w_hs = len(kills_df[(kills_df["attacker_steamid"] == steamid) & (kills_df["weapon"] == weapon) & (kills_df["is_headshot"] == True)])
                    
                    w_dmg = 0
                    hits = {"Head": 0, "Chest": 0, "Stomach": 0, "Arm": 0, "Leg": 0}
                    if damages_df is not None:
                        w_dmg_df = damages_df[(damages_df["attacker_steamid"] == steamid) & (damages_df["weapon"] == weapon)]
                        w_dmg = w_dmg_df["dmg_health"].sum()
                        
                        # Hitgroups mapping
                        for hg, count in w_dmg_df.groupby("hitgroup").size().items():
                            if hg == "Head": hits["Head"] = int(count)
                            elif hg in ["Chest", "Neck"]: hits["Chest"] += int(count)
                            elif hg == "Stomach": hits["Stomach"] = int(count)
                            elif hg in ["LeftArm", "RightArm"]: hits["Arm"] += int(count)
                            elif hg in ["LeftLeg", "RightLeg"]: hits["Leg"] = int(count)
                    
                    w_shots = 0
                    if shots_df is not None:
                        w_shots = len(shots_df[(shots_df["attacker_steamid"] == steamid) & (shots_df["weapon"] == weapon)])

                    weapon_stats.append({
                        "steamid64": sid,
                        "weapon_name": weapon,
                        "kills": int(w_k),
                        "headshots": int(w_hs),
                        "damage": int(w_dmg),
                        "shots_fired": int(w_shots),
                        "hits_head": hits["Head"],
                        "hits_chest": hits["Chest"],
                        "hits_stomach": hits["Stomach"],
                        "hits_arms": hits["Arm"],
                        "hits_legs": hits["Leg"]
                    })
            
            return player_stats, weapon_stats
            
        except Exception as e:
            logger.error(f"Error aggregating stats: {str(e)}")
            raise e
