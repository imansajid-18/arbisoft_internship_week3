import pytest
from django.contrib.auth import get_user_model
from crud_rest_api.serializers import NoteSerializer
from crud_rest_api.models import Note
from rest_framework import status
from django.urls import reverse


User = get_user_model()

# Unit Testing

@pytest.mark.django_db

def test_title_sanitization(test_user):
    data = {"title": "   My Clean Title   ", "description": "Valid description"}
    serializer = NoteSerializer(data=data)
    assert serializer.is_valid()
    serializer.save(user=test_user)  
    note = Note.objects.first()
    assert note.title == "My Clean Title"

@pytest.mark.django_db

def test_reject_short_titles(test_user):
    data = {"title": "  Hi  ", "description": "Valid description"}
    serializer = NoteSerializer(data=data)
    assert not serializer.is_valid()
    assert "title" in serializer.errors

@pytest.mark.django_db

def test_reject_entirely_numeric_titles(test_user):
    data = {"title": "12345.67", "description": "Valid description"}
    serializer = NoteSerializer(data=data)
    assert not serializer.is_valid()
    assert "title" in serializer.errors


@pytest.mark.django_db

def test_valid_note_creation(test_user):
    data = {"title": "Perfect Title", "description": "Valid description"}
    serializer = NoteSerializer(data=data)
    assert serializer.is_valid()
    serializer.save(user=test_user)
    assert Note.objects.count() == 1

# API Testing
@pytest.mark.django_db
def test_user_login(test_user,client):
    response = client.post(reverse('token_obtain_pair'), {'username': 'testuser', 'password': 'testpassword'})
    assert response.status_code == status.HTTP_200_OK

@pytest.mark.django_db
def test_user_login_failure(client):
    response = client.post(reverse('token_obtain_pair'), {'username': 'wronguser', 'password': 'wrongpassword'})
    assert response.status_code == status.HTTP_401_UNAUTHORIZED

@pytest.mark.django_db
def test_note_creation_after_authentication(authenticated_client):
    data = {"title": "Valid Title", "description": "Valid description"}
    response = authenticated_client.post(reverse('note-list'), data)
    assert response.status_code == status.HTTP_201_CREATED
    assert Note.objects.count() == 1

@pytest.mark.django_db
def test_admin_access_to_notes(client):
    admin_user = User.objects.create_superuser(username="admin", password="adminpassword")
    client.force_authenticate(user=admin_user)
    response = client.get(reverse('note-list'))
    assert response.status_code == status.HTTP_200_OK

@pytest.mark.django_db
def test_wrong_path(authenticated_client):
    response = authenticated_client.get("/api/wrong-path/")
    assert response.status_code == status.HTTP_404_NOT_FOUND

# Integration Testing
@pytest.mark.django_db
def test_happy_path_end_to_end(client):
    # Register
    register_response = client.post(
        reverse("register"),
        {
            "username": "john",
            "email": "john@test.com",
            "password": "password123",
        },
    )
    assert register_response.status_code == 201
    # Login
    login_response = client.post(
        reverse("token_obtain_pair"),
        {
            "username": "john",
            "password": "password123",
        },
    )
    assert login_response.status_code == 200
    token = login_response.data["access"]
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    # Create note
    create_response = client.post(
        reverse("note-list"),
        {
            "title": "My Note",
            "description": "This is my first note",
        },
    )
    assert create_response.status_code == 201
    note_id = create_response.data["id"]
    # Read note
    read_response = client.get(reverse("note-detail", args=[note_id]))
    assert read_response.status_code == 200
    # Update note
    update_response = client.patch(
        reverse("note-detail", args=[note_id]),
        {"title": "Updated Note"},
    )
    assert update_response.status_code == 200
    # Delete note
    delete_response = client.delete(reverse("note-detail", args=[note_id]))
    assert delete_response.status_code == 204
    # Verify deletion
    verify_response = client.get(reverse("note-detail", args=[note_id]))
    assert verify_response.status_code == 404
    