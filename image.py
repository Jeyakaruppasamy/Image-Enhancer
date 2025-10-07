import numpy as np
from PIL import Image

class AdvancedImageProcessor:
    """Advanced image processing utilities"""
    
    def __init__(self):
        pass
    
    def auto_enhance(self, image):
        """Basic auto-enhancement using PIL"""
        # Convert to numpy array for processing
        img_array = np.array(image)
        
        # Simple contrast stretching
        p2, p98 = np.percentile(img_array, (2, 98))
        img_array = np.clip((img_array - p2) * 255.0 / (p98 - p2), 0, 255).astype(np.uint8)
        
        return Image.fromarray(img_array)
    
    def adjust_saturation(self, image, factor=1.0):
        """Adjust image saturation"""
        from PIL import ImageEnhance
        enhancer = ImageEnhance.Color(image)
        return enhancer.enhance(factor)