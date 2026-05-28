from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    mongo_url: str = "mongodb://localhost:27017"
    mongo_db: str = "messages_plus"
    otp_retention_days: int = 30

    class Config:
        env_file = ".env"


settings = Settings()
