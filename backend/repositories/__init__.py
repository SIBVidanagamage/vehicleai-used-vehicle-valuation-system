"""
VehicleAI persistence repositories.

Current prototype deployments use local JSON files as a fallback persistence
adapter when a SQL database is not configured. Production deployments can move
these repositories to MySQL/PostgreSQL implementations without changing route
handlers or API endpoints.
"""
