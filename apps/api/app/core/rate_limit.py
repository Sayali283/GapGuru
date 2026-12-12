import threading
import time
from collections import defaultdict, deque

from fastapi import Depends, status

from app.core.errors import AppError
from app.core.security import get_current_user
from app.models.models import Profile


class SlidingWindowRateLimiter:
    """Simple in-memory per-user sliding-window rate limiter for AI endpoints."""

    def __init__(self, max_requests: int = 30, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def check(self, key: str) -> None:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        with self._lock:
            bucket = self._hits[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= self.max_requests:
                raise AppError(
                    code="RATE_LIMIT_EXCEEDED",
                    message="Too many AI requests. Please wait a moment and try again.",
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                )
            bucket.append(now)

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


ai_rate_limiter = SlidingWindowRateLimiter(max_requests=30, window_seconds=60)


def check_ai_rate_limit(user: Profile = Depends(get_current_user)) -> None:
    ai_rate_limiter.check(str(user.id))
