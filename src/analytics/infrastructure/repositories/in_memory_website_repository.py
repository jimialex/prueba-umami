from src.analytics.domain.entities.website import AnalyticsWebsite
from src.analytics.domain.repositories.website_repository import WebsiteRepository


class InMemoryWebsiteRepository(WebsiteRepository):
    def __init__(self) -> None:
        self._items: list[AnalyticsWebsite] = []

    def add(self, website: AnalyticsWebsite) -> AnalyticsWebsite:
        self._items.append(website)
        return website

    def list(self) -> list[AnalyticsWebsite]:
        return list(self._items)
