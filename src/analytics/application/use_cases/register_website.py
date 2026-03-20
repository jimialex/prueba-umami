from src.analytics.domain.entities.website import AnalyticsWebsite
from src.analytics.domain.repositories.website_repository import WebsiteRepository


class RegisterWebsite:
    def __init__(self, repository: WebsiteRepository) -> None:
        self.repository = repository

    def execute(self, *, name: str, domain: str) -> AnalyticsWebsite:
        website = AnalyticsWebsite(name=name, domain=domain)
        return self.repository.add(website)
