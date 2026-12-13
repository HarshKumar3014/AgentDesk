"""
Abstracted ServiceNow Table API client.
Point SERVICENOW_BASE_URL at a real PDI instance to switch from mock → real.
Auth is basic HTTP auth matching ServiceNow's default.
"""
from typing import Any, Optional
import httpx
from .config import settings


class ServiceNowClient:
    def __init__(
        self,
        base_url: str = settings.servicenow_base_url,
        user: str = settings.servicenow_user,
        password: str = settings.servicenow_password,
    ):
        self._base = base_url.rstrip("/")
        self._auth = (user, password)

    def _url(self, path: str) -> str:
        return f"{self._base}{path}"

    async def list_incidents(self, **filters) -> list[dict]:
        params = {k: v for k, v in filters.items() if v is not None}
        async with httpx.AsyncClient() as client:
            r = await client.get(
                self._url("/api/now/table/incident"),
                params=params,
                auth=self._auth,
                timeout=30,
            )
            r.raise_for_status()
            return r.json()["result"]

    async def get_incident(self, sys_id: str) -> dict:
        async with httpx.AsyncClient() as client:
            r = await client.get(
                self._url(f"/api/now/table/incident/{sys_id}"),
                auth=self._auth,
                timeout=30,
            )
            r.raise_for_status()
            return r.json()["result"]

    async def update_incident(self, sys_id: str, fields: dict[str, Any]) -> dict:
        async with httpx.AsyncClient() as client:
            r = await client.patch(
                self._url(f"/api/now/table/incident/{sys_id}"),
                json=fields,
                auth=self._auth,
                timeout=30,
            )
            r.raise_for_status()
            return r.json()["result"]

    async def create_incident(self, fields: dict[str, Any]) -> dict:
        async with httpx.AsyncClient() as client:
            r = await client.post(
                self._url("/api/now/table/incident"),
                json=fields,
                auth=self._auth,
                timeout=30,
            )
            r.raise_for_status()
            return r.json()["result"]
