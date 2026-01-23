import os
import logging

logger = logging.getLogger(__name__)

class FileManager:
    @staticmethod
    def cleanup(file_path):
        """
        Removes a file if it exists.
        """
        try:
            if file_path and os.path.exists(file_path):
                os.remove(file_path)
                logger.info(f"Cleaned up file: {file_path}")
        except Exception as e:
            logger.error(f"Error cleaning up file {file_path}: {str(e)}")
