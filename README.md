🌿 Inspiration Quotes — Nature Image Enhancer
A professional web application that enhances nature images with inspirational quotes, built with a modern HTML/CSS/JavaScript frontend and Python Flask backend.

https://img.shields.io/badge/Demo-Live-brightgreen
https://img.shields.io/badge/Frontend-HTML%252FCSS%252FJS-blue
https://img.shields.io/badge/Backend-Python%2520Flask-orange
https://img.shields.io/badge/License-MIT-lightgrey

✨ Features
🖼️ Image Enhancement
Brightness, Contrast & Sharpness adjustment sliders

Gaussian Blur for softening effects

Auto-enhancement with ML-powered adjustments

Border customization with size and color options

Image splitting (vertical/horizontal) for creative layouts

📝 Inspirational Quotes
Pre-defined nature quotes from famous authors

Custom quote input with real-time preview

Text customization - font size, color, position, and outline

Smart text wrapping with adjustable width

🎨 Professional UI
Modern design with light grey and navy blue theme

Smooth animations and transitions

Responsive layout for all devices

Real-time preview of all enhancements

Intuitive controls with instant feedback

🚀 Quick Start
Prerequisites
Python 3.8+

Modern web browser

Internet connection (for sample images)

Installation
Clone the repository

bash
git clone https://github.com/yourusername/inspiration-quotes-app.git
cd inspiration-quotes-app
Set up the backend

bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
cd backend
pip install -r requirements.txt
Start the application

bash
# Start backend server (from backend directory)
python app.py

# Open frontend in browser
# Navigate to frontend/index.html and open in your browser
📁 Project Structure
text
inspiration-quotes-app/
├── frontend/                 # Frontend application
│   ├── index.html           # Main HTML file
│   ├── styles.css           # CSS styles with animations
│   └── script.js            # JavaScript functionality
├── backend/                 # Backend server
│   ├── app.py              # Flask application
│   ├── image_processor.py  # Advanced image processing
│   └── requirements.txt    # Python dependencies
└── README.md               # This file
🛠️ Usage
Basic Workflow
Upload Image - Choose a nature image or use the sample

Adjust Enhancements - Use sliders to perfect your image

Add Quote - Select a pre-defined quote or write your own

Customize Text - Adjust font, color, and position

Apply & Download - Process and download your enhanced image

Advanced Features
ML-Powered Enhancement: Automatic image optimization

Creative Borders: Customizable borders with color picker

Image Splitting: Create artistic split-image layouts

Real-time Preview: See changes instantly without page refresh

🔧 API Endpoints
POST /process
Process an image with the given settings

Parameters:

image: Image file (multipart/form-data)

settings: JSON object with enhancement parameters

Response: Processed image file (PNG)

GET /health
Health check endpoint

Response: JSON status message

🎯 Example Settings
json
{
  "brightness": 1.2,
  "contrast": 1.1,
  "sharpness": 1.5,
  "blur": 0.5,
  "add_border": true,
  "border_size": 20,
  "border_color": "#ffffff",
  "split": false,
  "quote": "The earth has music for those who listen.",
  "font_size": 48,
  "text_color": "#ffffff",
  "outline_color": "#000000"
}
🌟 Sample Quotes Included
"The earth has music for those who listen."

"Look deep into nature, and then you will understand everything better."

"In every walk with nature one receives far more than he seeks."

"Keep close to nature's heart... and break clear away, once in a while."

"Nature does not hurry, yet everything is accomplished."

🖥️ Browser Support
Chrome 90+

Firefox 88+

Safari 14+

Edge 90+

🔮 Future Enhancements
AI Style Transfer - Apply artistic styles to images

Super Resolution - Enhance image quality using ML

Batch Processing - Process multiple images at once

Social Sharing - Direct sharing to social platforms

Preset Filters - One-click enhancement presets

Background Removal - AI-powered background removal

🐛 Troubleshooting
Common Issues
Backend not starting

Check if port 5000 is available

Verify all dependencies are installed

Check Python version compatibility

Image upload issues

Ensure image format is supported (PNG, JPG, JPEG)

Check file size (recommended < 10MB)

Verify CORS is enabled in backend

Processing errors

Check console for error messages

Verify image dimensions are reasonable

Ensure sufficient system memory

🤝 Contributing
We welcome contributions! Please see our Contributing Guidelines for details.

Fork the repository

Create a feature branch (git checkout -b feature/amazing-feature)

Commit your changes (git commit -m 'Add amazing feature')

Push to the branch (git push origin feature/amazing-feature)

Open a Pull Request

📝 License
This project is licensed under the MIT License - see the LICENSE file for details.

🙏 Acknowledgments
Nature quotes sourced from famous authors and philosophers

Sample images provided by Unsplash

Icons from Font Awesome

Fonts from Google Fonts

📞 Support
If you have any questions or need help, please:

Check the Issues page

Create a new issue with detailed description

Contact the maintainers at email@example.com

<div align="center">
Made with ❤️ for nature lovers and inspiration seekers

"In every walk with nature one receives far more than he seeks." - John Muir

</div>