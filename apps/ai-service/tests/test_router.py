import pytest
from app.engine.router import get_routed_models

def test_router_fast_mode():
    models = get_routed_models("FAST")
    assert len(models) == 2
    providers = [m.provider for m in models]
    assert "openai" in providers
    assert "google" in providers

def test_router_balanced_mode():
    models = get_routed_models("BALANCED")
    assert len(models) == 3
    providers = [m.provider for m in models]
    assert "openai" in providers
    assert "google" in providers
    assert "anthropic" in providers

def test_router_accurate_mode():
    models = get_routed_models("ACCURATE")
    assert len(models) == 5
    providers = [m.provider for m in models]
    assert "openai" in providers
    assert "google" in providers
    assert "anthropic" in providers
    assert "deepseek" in providers
    assert "mistral" in providers

def test_router_fallback_default():
    models = get_routed_models("UNKNOWN_MODE")
    assert len(models) == 3
