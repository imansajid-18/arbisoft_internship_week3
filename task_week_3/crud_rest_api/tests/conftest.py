import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

@pytest.fixture
def test_user():
    User = get_user_model()
    return User.objects.create_user(
        username="testuser",
        email="testuser@example.com",
        password="testpassword",
    )

@pytest.fixture
def client():
    return APIClient()

@pytest.fixture
def authenticated_client(test_user, client):
    client.force_authenticate(user=test_user)
    return client
