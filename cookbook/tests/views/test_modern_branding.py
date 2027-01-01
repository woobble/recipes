import pytest
from django.urls import reverse


@pytest.mark.django_db
def test_web_manifest_uses_fork_defaults_without_changing_install_identity(client):
    response = client.get(reverse('web_manifest'))

    assert response.status_code == 200
    manifest = response.json()
    assert manifest['name'] == 'Tandoor'
    assert manifest['short_name'] == 'Tandoor'
    assert manifest['start_url'] == './'
    assert manifest['scope'] == '.'
    assert any(icon.get('purpose') == 'maskable' for icon in manifest['icons'])
    assert any(icon['src'].endswith('/assets/modern-ui/tandoor-icon-512.png') for icon in manifest['icons'])
