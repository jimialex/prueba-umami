from dataclasses import dataclass, field
from uuid import UUID, uuid4


@dataclass(slots=True)
class AnalyticsWebsite:
    name: str
    domain: str
    id: UUID = field(default_factory=uuid4)
