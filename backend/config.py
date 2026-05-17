from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PORT: int = 5000
    MONGODB_URI: str = "mongodb://localhost:27017/personal-finance"
    JWT_SECRET: str = "changeme"
    JWT_EXPIRE_DAYS: int = 30
    OPENAI_API_KEY: str = ""
    FRONTEND_URL: str = "http://localhost:3000"

    class Config:
        env_file = ".env"

settings = Settings()
