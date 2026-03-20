import orjson
from fastapi.responses import JSONResponse


class ApiJSONResponse(JSONResponse):
    def render(self, content) -> bytes:
        return orjson.dumps(content)
