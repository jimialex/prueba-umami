from abc import ABC, abstractmethod
from typing import Iterable

from src.analytics.domain.entities.website import AnalyticsWebsite


class WebsiteRepository(ABC):
    @abstractmethod
    def add(self, website: AnalyticsWebsite) -> AnalyticsWebsite:
        raise NotImplementedError

    @abstractmethod
    def list(self) -> Iterable[AnalyticsWebsite]:
        raise NotImplementedError
