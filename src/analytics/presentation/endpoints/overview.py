from src.analytics.application.services.analytics_catalog import website_repository


async def analytics_overview() -> dict[str, object]:
    return {
        "context": "analytics",
        "message": "FastAPI analytics context initialized",
        "websites_count": len(website_repository.list()),
    }


async def list_websites() -> dict[str, list[dict[str, str]]]:
    return {
        "items": [
            {
                "id": str(website.id),
                "name": website.name,
                "domain": website.domain,
            }
            for website in website_repository.list()
        ]
    }
