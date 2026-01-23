from awpy import Demo
import logging
import pandas as pd

logger = logging.getLogger(__name__)

class CS2DemoParser:
    def __init__(self, demo_path):
        self.demo_path = demo_path

    def parse(self):
        """
        Parses the demo and returns the raw data as a dictionary of DataFrames.
        """
        logger.info(f"Parsing demo: {self.demo_path}")
        try:
            # awpy v2.0.2 uses the Demo class
            demo = Demo(path=self.demo_path)
            
            # Extract relevant DataFrames into a dictionary for the aggregator
            # Looking at StatsAggregator.py, it expects these keys:
            data = {
                "kills": demo.kills,
                "rounds": demo.rounds,
                "damages": demo.damages if hasattr(demo, "damages") else None,
                "shots": demo.shots if hasattr(demo, "shots") else None,
                "header": {"map_name": demo.header.get("map_name", "Unknown")} if hasattr(demo, "header") else {"map_name": "Unknown"}
            }
            return data
        except Exception as e:
            logger.error(f"Error parsing demo with awpy: {str(e)}")
            raise e
