from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from PIL import Image, ImageEnhance, ImageOps, ImageDraw, ImageFont, ImageFilter
import io
import json
import textwrap
import os
import base64
import logging

# Set up logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

app = Flask(__name__)
# Enable CORS for all domains and routes
CORS(app)

class ImageProcessor:
    def __init__(self):
        self.sample_image = self.create_sample_image()
    
    def create_sample_image(self):
        """Create a sample nature image programmatically"""
        img = Image.new('RGB', (1200, 800), color=(70, 130, 180))
        draw = ImageDraw.Draw(img)
        
        # Create gradient background
        for i in range(img.height):
            r = int(20 + (i / img.height) * 100)
            g = int(80 + (i / img.height) * 60)
            b = int(130 + (i / img.height) * 40)
            draw.line([(0, i), (img.width, i)], fill=(r, g, b))
        
        # Add mountain silhouette
        draw.polygon([
            (0, 500), (200, 320), (400, 520), 
            (600, 300), (800, 520), (1200, 360), 
            (1200, 800), (0, 800)
        ], fill=(20, 40, 30))
        
        # Add some trees
        for x in [100, 300, 500, 700, 900, 1100]:
            draw.polygon([
                (x, 500), (x-30, 400), (x-15, 380),
                (x, 400), (x+15, 380), (x+30, 400), (x, 500)
            ], fill=(0, 80, 0))
        
        return img
    
    def process_image(self, image, settings):
        """Apply all enhancements to the image"""
        try:
            # Convert to PIL Image if it's a file
            if hasattr(image, 'read'):
                img = Image.open(image).convert('RGB')
            else:
                img = image.copy()
            
            # Apply basic enhancements
            img = self.apply_enhancements(img, settings)
            
            # Apply border
            if settings.get('add_border', False):
                img = self.add_border(img, settings)
            
            # Add text
            quote = settings.get('quote', '').strip()
            if quote:
                img = self.add_text(img, quote, settings)
            
            return img
            
        except Exception as e:
            logger.error(f"Error in process_image: {str(e)}")
            raise Exception(f"Error processing image: {str(e)}")
    
    def apply_enhancements(self, img, settings):
        """Apply brightness, contrast, sharpness, and blur"""
        # Brightness
        if settings.get('brightness', 1.0) != 1.0:
            enhancer = ImageEnhance.Brightness(img)
            img = enhancer.enhance(settings['brightness'])
        
        # Contrast
        if settings.get('contrast', 1.0) != 1.0:
            enhancer = ImageEnhance.Contrast(img)
            img = enhancer.enhance(settings['contrast'])
        
        # Sharpness
        if settings.get('sharpness', 1.0) != 1.0:
            enhancer = ImageEnhance.Sharpness(img)
            img = enhancer.enhance(settings['sharpness'])
        
        # Blur
        blur_radius = settings.get('blur', 0.0)
        if blur_radius > 0:
            img = img.filter(ImageFilter.GaussianBlur(blur_radius))
        
        return img
    
    def add_border(self, img, settings):
        """Add border to image"""
        border_size = settings.get('border_size', 20)
        border_color = settings.get('border_color', '#ffffff')
        
        # Convert hex color to RGB
        if border_color.startswith('#'):
            border_color = tuple(int(border_color[i:i+2], 16) for i in (1, 3, 5))
        
        return ImageOps.expand(img, border=border_size, fill=border_color)
    
    
    def add_text(self, img, text, settings):
        """Add inspirational text to image"""
        draw = ImageDraw.Draw(img)
        w, h = img.size
        
        # Font settings
        font_size = settings.get('font_size', 48)
        text_color = settings.get('text_color', '#ffffff')
        outline_color = settings.get('outline_color', '#000000')
        position = settings.get('position', 'center')
        use_outline = settings.get('text_outline', True)
        max_width = settings.get('max_width', 40)
        
        # Convert hex colors to RGB
        if text_color.startswith('#'):
            text_color = tuple(int(text_color[i:i+2], 16) for i in (1, 3, 5))
        if outline_color.startswith('#'):
            outline_color = tuple(int(outline_color[i:i+2], 16) for i in (1, 3, 5))
        
        # Load font
        font = None
        font_paths = [
            "arial.ttf",
            "C:/Windows/Fonts/arial.ttf", 
            "C:/Windows/Fonts/times.ttf",
            "C:/Windows/Fonts/cour.ttf"
        ]
        
        for font_path in font_paths:
            try:
                font = ImageFont.truetype(font_path, font_size)
                break
            except:
                continue
        
        if font is None:
            font = ImageFont.load_default()
        
        # Wrap text
        wrapper = textwrap.TextWrapper(width=max_width)
        lines = wrapper.wrap(text=text)
        text_block = "\n".join(lines)
        
        # Calculate text dimensions
        try:
            bbox = draw.multiline_textbbox((0, 0), text_block, font=font, spacing=4)
            text_w, text_h = bbox[2] - bbox[0], bbox[3] - bbox[1]
        except:
            # Fallback calculation
            text_w = len(text_block) * font_size // 2
            text_h = len(lines) * font_size
        
        # Calculate position
        if position == 'center':
            x = (w - text_w) // 2
            y = (h - text_h) // 2
        elif position == 'top':
            x = (w - text_w) // 2
            y = int(h * 0.05)
        else:  # bottom
            x = (w - text_w) // 2
            y = h - text_h - int(h * 0.05)
        
        # Draw text with outline
        if use_outline:
            outline_width = max(1, font_size // 20)
            for dx in [-outline_width, 0, outline_width]:
                for dy in [-outline_width, 0, outline_width]:
                    if dx != 0 or dy != 0:
                        try:
                            draw.multiline_text(
                                (x + dx, y + dy), text_block, 
                                font=font, fill=outline_color, 
                                align='center', spacing=4
                            )
                        except:
                            # Fallback for single line drawing
                            for i, line in enumerate(lines):
                                line_y = y + dy + (i * font_size * 1.2)
                                draw.text((x + dx, line_y), line, font=font, fill=outline_color)
        
        # Draw main text
        try:
            draw.multiline_text(
                (x, y), text_block, 
                font=font, fill=text_color, 
                align='center', spacing=4
            )
        except:
            for i, line in enumerate(lines):
                line_y = y + (i * font_size * 1.2)
                draw.text((x, line_y), line, font=font, fill=text_color)
        
        return img

# Initialize processor
processor = ImageProcessor()

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        'message': '🌿 Inspiration Quotes - Nature Image Enhancer API',
        'status': 'running',
        'endpoints': {
            'GET /': 'API information (this page)',
            'POST /process': 'Process an image with enhancements',
            'GET /health': 'Health check',
            'GET /sample': 'Get sample image'
        },
        'version': '1.0.0'
    })

@app.route('/process', methods=['POST', 'OPTIONS'])
def process_image():
    try:
        logger.info("Received request to /process")
        
        if request.method == 'OPTIONS':
            return '', 200
        
        # Check if image was uploaded
        if 'image' not in request.files:
            logger.info("No image file found, using sample image")
            image_file = processor.sample_image
        else:
            image_file = request.files['image']
            if image_file.filename == '':
                logger.info("Empty filename, using sample image")
                image_file = processor.sample_image
        
        # Get settings
        settings = request.form.get('settings')
        logger.info(f"Settings received: {settings}")
        
        if settings:
            try:
                settings = json.loads(settings)
            except json.JSONDecodeError as e:
                logger.error(f"JSON decode error: {e}")
                return jsonify({'error': 'Invalid JSON in settings'}), 400
        else:
            settings = {}
        
        # Process image
        logger.info("Processing image...")
        result_image = processor.process_image(image_file, settings)
        
        # Convert to bytes
        img_io = io.BytesIO()
        result_image.save(img_io, 'PNG', quality=95)
        img_io.seek(0)
        
        logger.info("Image processed successfully")
        return send_file(img_io, mimetype='image/png')
        
    except Exception as e:
        logger.error(f"Error in process_image: {str(e)}")
        import traceback
        logger.error(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy', 
        'message': 'Image processor is running',
        'timestamp': '2024-01-01T00:00:00Z'
    })

@app.route('/sample', methods=['GET'])
def get_sample_image():
    """Endpoint to get sample image for testing"""
    img_io = io.BytesIO()
    processor.sample_image.save(img_io, 'PNG', quality=95)
    img_io.seek(0)
    return send_file(img_io, mimetype='image/png')

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'error': 'Endpoint not found', 
        'available_endpoints': ['/', '/process', '/health', '/sample']
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    print("🌿 Inspiration Quotes - Nature Image Enhancer")
    print("=============================================")
    print("Backend server running on http://localhost:5000")
    print("Available endpoints:")
    print("  GET  /          - API information")
    print("  POST /process   - Process image with enhancements")
    print("  GET  /health    - Health check")
    print("  GET  /sample    - Get sample image")
    print("\nOpen frontend/index.html in your browser to use the application")
    print("Press Ctrl+C to stop the server")
    
    app.run(host='0.0.0.0', port=5000, debug=True)