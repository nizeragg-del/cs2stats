import requests
import bz2
import os
import logging
from config import config

logger = logging.getLogger(__name__)

class DemoDownloader:
    @staticmethod
    def download(url, destination_path):
        """
        Downloads a demo file. Handles .bz2 decompression if necessary.
        """
        logger.info(f"Downloading demo from {url}")
        
        temp_file = destination_path + ".tmp"
        try:
            response = requests.get(url, stream=True, timeout=60)
            response.raise_for_status()
            with open(temp_file, 'wb') as f:
                size = 0
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        size += len(chunk)
                        if size > config.MAX_DEMO_SIZE_MB * 1024 * 1024:
                            f.close()
                            os.remove(temp_file)
                            raise ValueError("Demo file exceeded maximum size during download.")
                        f.write(chunk)
            
            # Detect if it's a bz2 file
            if url.endswith('.bz2') or url.endswith('.dem.bz2'):
                logger.info("Decompressing BZ2 demo...")
                final_dem_path = destination_path
                if not final_dem_path.endswith('.dem'):
                    final_dem_path += '.dem'
                
                with bz2.open(temp_file, 'rb') as source:
                    with open(final_dem_path, 'wb') as target:
                        for chunk in iter(lambda: source.read(1024 * 1024), b''):
                            target.write(chunk)
                
                os.remove(temp_file)
                return final_dem_path
            else:
                os.rename(temp_file, destination_path)
                return destination_path
                
        except Exception as e:
            logger.error(f"Failed to download demo: {str(e)}")
            if os.path.exists(temp_file):
                os.remove(temp_file)
            raise e
