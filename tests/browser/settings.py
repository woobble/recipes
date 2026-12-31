"""Django overrides for the isolated Playwright test application only."""

from recipes.settings import *  # noqa: F403

# Browser tests use synthetic users and run on loopback. Disable auth throttling
# so the full suite can repeat login flows without waiting for production windows.
ACCOUNT_RATE_LIMITS = False
