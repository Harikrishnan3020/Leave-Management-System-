# -*- coding: utf-8 -*-
"""
Leave Management System - Main Flask Application
Production-ready Flask backend with RESTful API
"""

from flask import Flask
from flask_cors import CORS
from database import init_college_db
from routes import api_bp
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('leave_management.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

def create_app():
    """
    Application factory that initializes the Flask app,
    configures CORS, sets up the database, and registers blueprints.
    """
    app = Flask(__name__)
    
    # Configuration
    app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'
    app.config['DATABASE'] = 'database.db'
    app.config['JSON_SORT_KEYS'] = False
    
    # Enable CORS for frontend integration
    CORS(app, resources={
        r"/api/*": {
            "origins": ["http://localhost:5173", "http://127.0.0.1:5173"],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": True
        }
    })
    
    # Initialize database
    with app.app_context():
        init_college_db()
        logger.info("Database initialized successfully")
    
    # Register blueprints
    app.register_blueprint(api_bp, url_prefix='/api')
    
    # Health check endpoint
    @app.route('/health')
    def health_check():
        """Simple health check endpoint for monitoring."""
        return {
            'status': 'healthy',
            'timestamp': datetime.now().isoformat(),
            'service': 'Leave Management System'
        }, 200
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        """Handle 404 errors with JSON response."""
        return {'error': 'Resource not found'}, 404
    
    @app.errorhandler(500)
    def internal_error(error):
        logger.error(f"Internal server error: {error}")
        return {'error': 'Internal server error'}, 500
    
    logger.info("Flask application created successfully")
    return app

if __name__ == '__main__':
    app = create_app()
    logger.info("Starting Leave Management System backend on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
